export function createDistributionPlan(rows) {
  const sources = new Map(rows.map(row => [row.id, row])), lines = [];
  const remaining = id => (sources.get(id)?.quantity || 0)
    - lines.filter(line => line.id === id).reduce((sum,line) => sum + line.quantity,0);
  return {
    remaining,
    lines: () => lines.map(line => ({...line})),
    assign(id,receiverId,quantity) {
      if (!sources.has(id) || !receiverId || !Number.isSafeInteger(quantity) || quantity <= 0 || quantity > remaining(id)) {
        throw Error('Bitte eine verfügbare Menge und eine Figur wählen.');
      }
      const receivers = sources.get(id).receivers;
      if (receivers && !receivers.includes(receiverId)) {
        throw Error('Diese Figur steht zu weit weg oder der Zugriff ist versperrt. Geh zum Fund und lade die Beute neu.');
      }
      const line = lines.find(line => line.id === id && line.receiverId === receiverId);
      if (line) line.quantity += quantity;
      else lines.push({id,receiverId,quantity});
    },
    remove(index) { if (lines[index]) lines.splice(index,1); },
    reset() { lines.length = 0; }
  };
}