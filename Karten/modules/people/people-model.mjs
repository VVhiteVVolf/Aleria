export function peopleGroups(pins, assignments, { filter = 'all' } = {}) {
  const byPin = new Map(pins.map(pin => [pin.id, pin]));
  return assignments.flatMap(({ pinId, home, members }) => {
    // Freie Wohnhäuser existieren nur auf der Personenebene. Ein Verweis auf
    // einen entfernten oder geheimen Ort darf niemals auf eine Adresse ausweichen.
    const pin = pinId ? byPin.get(pinId) : home;
    if (!pin || pin.secret || (filter !== 'all' && pin.cat !== filter) || !members?.length) return [];
    if (!pinId) {
      if (!pin.id || !pin.title || ![pin.x, pin.y].every(n => Number.isFinite(n) && n >= 0 && n <= 1)) return [];
      return [{ pin, members, canOpenPlace: false }];
    }
    return [{ pin, members }];
  });
}
