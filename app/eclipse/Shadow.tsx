export default function Shadow() {
  return (
    <figure>
      <svg
        viewBox="0 0 430 240"
        role="img"
        className="w-full"
        aria-label="Looking down on a counterclockwise orbit. Sunlight travels left. The shadow chord from upper entry P to lower exit Q points down; the tilted sail accelerates up and left."
      >
        <rect x="8" y="56" width="160" height="128" fill="#d7dfe9" />
        <circle cx="168" cy="120" r="64" fill="#acbdcd" />
        <text x="168" y="125" fill="currentColor" textAnchor="middle">
          Earth
        </text>
        <g fill="none" strokeWidth="2">
          <path stroke="#738699" d="M8 56H168M8 184H168" />
          <path
            stroke="var(--blue)"
            d="M91.16 56A100 100 0 1 1 91.16 184M170 14l-10 6 10 6"
          />
          <path
            stroke="#a24421"
            d="M91.16 56A100 100 0 0 0 91.16 184"
            strokeDasharray="5 4"
          />
          <path stroke="currentColor" d="M91 56V184m-5-12 5 11 5-11" />
          <path stroke="#738699" d="M411 120H291m10-5-10 5 10 5" />
          <path stroke="currentColor" strokeWidth="4" d="M251.4 96.5l33.2 47" />
          <path
            stroke="var(--blue)"
            strokeWidth="3"
            d="M268 120l-68-48m12 1-12-1 5 11"
          />
        </g>
        <g fill="currentColor">
          <circle cx="91.16" cy="56" r="4" />
          <circle cx="91.16" cy="184" r="4" />
          <text x="76" y="45">
            P
          </text>
          <text x="76" y="206">
            Q
          </text>
          <text x="301" y="109">
            Sunlight
          </text>
          <text x="296" y="151">
            Sail at noon
          </text>
          <text x="208" y="64" fill="var(--blue)">
            Push
          </text>
        </g>
      </svg>
      <figcaption>
        View along the orbit normal toward Earth. The dashed arc is dark. The
        straight arrow is a displacement, not the path taken. The orbit is
        enlarged relative to Earth so the arrows are visible.
      </figcaption>
    </figure>
  );
}
