export function peopleGroups(pins, assignments, { filter = 'all' } = {}) {
  const byPin = new Map(pins.map(pin => [pin.id, pin]));
  return assignments.flatMap(({ pinId, members }) => {
    const pin = byPin.get(pinId);
    if (!pin || pin.secret || (filter !== 'all' && pin.cat !== filter) || !members?.length) return [];
    return [{ pin, members }];
  });
}
