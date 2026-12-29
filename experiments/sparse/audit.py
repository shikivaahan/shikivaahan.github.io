"""Recount published records, not new model calls. Python 3.10+, no dependencies."""
import json
from collections import Counter
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[2]
REV = 'dda964d1e73c5326e4e048df2b491364cd6b24b5'
BASE = f'https://raw.githubusercontent.com/shikivaahan/sparse-ir-lean/{REV}/eval/gates/'


def rows(path):
    with urlopen(BASE + path + '.jsonl', timeout=45) as response:
        return [json.loads(line) for line in response]


def indexed(records, field, value, count=200):
    selected = [r for r in records if r[field] == value]
    result = {r['id']: r for r in selected}
    assert len(result) == len(selected) == count
    return result


def audit():
    traces = rows('stage4_trace_parser/provider_validation')
    assert len(traces) == 20
    for t in traces:
        msg = json.loads(t['prompt_messages'][-1]['content'])
        ops = json.loads(t['raw_output'])['ops']
        assert t['parser_result']['kind'] == 'TRACE_PARSED'
        assert [op['op'] for op in ops] == ['assign_all', 'conclude']
        assert 'Copy the supplied solution' in t['prompt_messages'][0]['content']
        assert ops[0]['solution'] == msg['solution']
    step = rows('stage4_trace_parser/provider_stepwise/analyze_results')
    print('Parsed stepwise by prompt', Counter((r['scenario'], r['lean_trace_parsed']) for r in step))
    ladder, confidence, budget, cleanup = [rows('stage6_' + g + '/results') for g in
        ['capability_ladder', 'h3_confidence', 'budget_sweep', 'mode0_h5_cleanup']]
    histogram = {}
    for model in sorted({r['model'] for r in confidence}):
        a = indexed(ladder, 'model_id', model)
        b = indexed(confidence, 'model', model)
        assert a.keys() == b.keys()
        print(model, 'status changes', [(i, a[i]['lean_status'], b[i]['lean_status'])
              for i in a if a[i]['lean_status'] != b[i]['lean_status']])
        bins = Counter((r['confidence'], r['lean_status']) for r in b.values())
        print('Threshold zero', Counter(r['lean_status'] for r in b.values() if r['confidence'] is not None))
        print('Exactly zero', Counter(r['lean_status'] for r in b.values() if r['confidence'] == 0))
        print('Missing', Counter(r['lean_status'] for r in b.values() if r['confidence'] is None))
        print('Ladder failures', Counter((r['failure_category'],r['finish_reason'],r['provider_error']) for r in a.values() if not r['correct']))
        assert all(r['correct'] == (r['lean_status'] == 'solved') for r in b.values())
        print('Threshold 0.9', Counter(r['lean_status'] for r in b.values() if (r['confidence'] or 0) >= .9))
        histogram[model.split('/')[1]] = [[score, status, n] for (score, status), n in bins.items()]
    off = indexed(budget, 'budget', '0')
    on = indexed(budget, 'budget', 'full')
    assert off.keys() == on.keys()
    assert all(off[i]['houses'] == on[i]['houses'] for i in off)
    print('Matched OFF → ON', Counter((off[i]['correct'], on[i]['correct']) for i in off))
    print('Regressions', Counter((on[i]['failure_category'],on[i]['finish_reason']) for i in off if off[i]['correct'] and not on[i]['correct']))
    print('Six houses', Counter((off[i]['correct'], on[i]['correct']) for i in off if off[i]['houses'] == 6))
    small = indexed(budget, 'budget', '256')
    print('Over 256', sum(r['reasoning_tokens'] > 256 for r in small.values()))
    print('Max reported for 256',max(r['reasoning_tokens'] for r in small.values()))
    failed = [r for r in cleanup if r['arm']=='cheap_mode0' and r['lean_status']=='malformed']
    print('Malformed: zero tokens vs other',Counter(r['tokens_in']==r['tokens_out']==0 for r in failed))
    clean = indexed(cleanup, 'arm', 'cheap_mode0', 1000)
    print('Residuals', Counter((r['houses'], r['lean_status']) for r in clean.values()))
    (ROOT / 'app/sparse/counts.json').write_text(json.dumps(histogram, indent=2) + '\n', encoding='utf8', newline='\n')


if __name__ == '__main__':
    audit()
