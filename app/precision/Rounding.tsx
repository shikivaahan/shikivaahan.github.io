export function Rounding({ request, stored }: { request: number; stored: number }) {
  const low = Math.floor(request);
  const x = 18 + 564 * (request - low);
  const end = stored === low ? 18 : 582;
  const head = Math.sign(end - x) * Math.min(12, Math.abs(end - x));
  return (
    <div aria-live="polite" className="mt-3">
      <div className="flex flex-wrap justify-between gap-x-3">
        <b style={{ color: "#a24421" }}>Requested {request.toFixed(5)}</b>
        <b style={{ color: "var(--blue)" }}>Stored loss {stored}</b>
      </div>
      <svg viewBox="0 0 600 80" role="img" aria-label={`Loss per step in spacings. ${request.toFixed(5)} rounds ${stored === low ? 'down' : 'up'} to ${stored}.`}>
        <path d="M18 58H582M18 45V71M582 45V71" stroke="var(--muted)" strokeWidth="2" />
        <path d="M300 4V75" stroke="var(--muted)" strokeDasharray="4 5" strokeWidth="2" />
        <path d={`M${x} 22H${end}m${-head} ${-Math.abs(head)*0.6}L${end} 22l${-head} ${Math.abs(head)*0.6}`} fill="none" stroke="var(--blue)" strokeWidth="3.5" />
        <circle cx={end} cy="58" r="10" fill="var(--blue)" />
        <path d={`M${x} 10V58`} stroke="#a24421" strokeWidth="4" />
        <circle cx={x} cy="58" r="5" fill="#a24421" />
      </svg>
      <div className="grid grid-cols-3"><span>{low}</span><span className="text-center">{low + 0.5}</span><span className="text-right">{low + 1}</span></div>
      <p className="text-center">Loss per step in spacings of the stored speed</p>
    </div>
  );
}
