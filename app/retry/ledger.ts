export type Decision = 'stop' | 'A' | 'B';
export type Failure = 'request' | 'reply' | 'debit' | 'marker' | 'expiry';
export const amount = 40;

// A receipt is the ordinal of a completed transfer. A marker alone has no receipt.
type Entry = number | 'reserved';

export function execute(failure: Failure, decision: Decision) {
  const records = new Map<string, Entry>();
  let transferred = 0;

  function post() {
    transferred += amount;
    return transferred / amount;
  }

  function processPayment(id: string) {
    const entry = records.get(id);
    if (entry === 'reserved') return 'Blocked by marker';
    if (entry !== undefined) return `Replay receipt ${entry}`;
    const receipt = post();
    records.set(id, receipt);
    return `New receipt ${receipt}`;
  }

  switch (failure) {
    case 'request': break;
    case 'debit': post(); break;
    case 'marker': records.set('A', 'reserved'); break;
    case 'reply': processPayment('A'); break;
    case 'expiry': processPayment('A'); records.delete('A'); break;
  }

  const before = { transferred, record: records.get('A') };
  const outcome = decision === 'stop' ? 'No further request' : processPayment(decision);
  return { before, outcome, transferred };
}
