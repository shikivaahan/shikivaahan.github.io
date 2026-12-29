export const notes = [
  {
    slug: "stability",
    field: "Control theory",
    title: "Stable, yet 37 times farther away",
    summary:
      "A system drifts away from equilibrium while its stability certificate falls at every step.",
    related: "heat",
  },
  {
    slug: "eclipse",
    field: "Orbital mechanics",
    title: "Can a shadow lift an orbit?",
    summary:
      "A chord across Earth’s shadow tells us when a fixed solar sail can gain energy.",
    related: "flight",
  },
  {
    slug: "heat",
    field: "Numerical methods",
    title: "Why roundoff draws stripes",
    summary:
      "A finer grid makes the heat equation look more accurate, right up until it overflows.",
    related: "stability",
  },
  {
    slug: "gauge",
    field: "Measurement",
    title: "A millimetre of doubt",
    summary:
      "Two pressure taps, a pencilled angle mark and a reading whose sign I couldn’t trust.",
    related: "flight",
  },
  {
    slug: "flight",
    field: "Flight testing",
    title: "The contour map I threw away",
    summary:
      "Six simulated climbs and the missing variable that made a smooth surface misleading.",
    related: "gauge",
  },
] as const;
export const site = "https://shikivaahan.github.io";
