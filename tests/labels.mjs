import test from 'node:test';
import assert from 'node:assert/strict';
import { annotate } from '../app/labels/model.ts';

const marked = result => result.tokens.filter(t => t.marked).map(t => t.text).join('').trim();

test('the same log produces three distinct but defensible labels', () => {
  const sentence = annotate('09:30', 'sentence');
  assert.equal(marked(sentence), 'Pump A started at 09:00 and pump B started at 09:00.');
  const claim = annotate('09:30', 'claim');
  assert.equal(marked(claim), 'pump B started at 09:00');
  assert.deepEqual(claim.tokens.filter(t => t.text.trim() === 'at').map(t => t.marked), [false, true]);
  assert.equal(marked(annotate('09:30', 'edit')), '00');
});

test('absence is neither confirmation nor contradiction', () => {
  for (const rule of ['sentence','claim','edit']) {
    const missing = annotate('', rule), matching = annotate('09:00', rule);
    assert.equal(marked(missing), '');
    assert.equal(marked(matching), '');
    assert.equal(missing.verdict, 'unsupported');
    assert.equal(matching.verdict, 'supported');
  }
});
