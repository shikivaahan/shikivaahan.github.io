const candidates = [
  ["Arnold", "Doctor", "Nurse"],
  ["Arnold", "Nurse", "Doctor"],
];

export function permitted(arnold: number, doctor: number, immediate: boolean) {
  return immediate ? doctor === arnold + 1 : doctor > arnold;
}

export function streets(immediate: boolean) {
  return candidates.map(occupants => {
    const arnold = occupants.indexOf("Arnold");
    const doctor = occupants.indexOf("Doctor");
    const allowed = occupants.map((_, i) => permitted(arnold, i, immediate));
    return { occupants, allowed, gap: doctor - arnold, accepted: allowed[doctor] };
  });
}
