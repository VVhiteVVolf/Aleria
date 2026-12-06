function withSubordinations(source, entries) {
  const next = { ...source };
  if (Object.keys(entries).length) next.houseSubordinations = entries;
  else delete next.houseSubordinations;
  return next;
}

function indexSubordinations(draft) {
  const planned = new Map();
  for (const [scopeId, source] of Object.entries(draft)) {
    for (const [houseId, liegeId] of Object.entries(source.houseSubordinations ?? {})) {
      if (planned.has(houseId)) throw new Error('Ein Haus ist im Entwurf mehreren Herrschaften untergeordnet.');
      planned.set(houseId, { scopeId, liegeId });
    }
  }
  return planned;
}

export function createHouseSubordinationPlan(scopes, houses) {
  const catalog = new Map(houses.map(house => [house.id, house]));
  const lieges = new Map(scopes.map(scope => [scope.id, catalog.get(scope.houseId)]));
  const liegeFor = scopeId => lieges.get(scopeId);
  const sourceLiege = houseId => catalog.get(houseId)?.liegeId ?? null;
  const effectiveLiege = (houseId, planned) => planned.get(houseId)?.liegeId ?? sourceLiege(houseId);

  function validate(draft) {
    const planned = indexSubordinations(draft);
    for (const houseId of planned.keys()) {
      const visited = new Set([houseId]);
      for (let ancestor = effectiveLiege(houseId, planned); ancestor; ancestor = effectiveLiege(ancestor, planned)) {
        if (visited.has(ancestor)) throw new Error('Durch diese Unterordnung entstünde ein Kreis zwischen den Häusern.');
        visited.add(ancestor);
      }
    }
    return draft;
  }

  function read(scopeId, entries) {
    if (entries === undefined) return {};
    if (!entries || typeof entries !== 'object' || Array.isArray(entries)) throw new Error('Ungültige Hausunterordnungen im Entwurf.');
    return Object.fromEntries(Object.entries(entries).flatMap(([houseId, liegeId]) => {
      if (!catalog.has(houseId) || !liegeId || liegeId !== liegeFor(scopeId)?.id || houseId === liegeId) {
        throw new Error('Eine Hausunterordnung im Entwurf gehört zu keinem passenden Haus dieser Herrschaft.');
      }
      return sourceLiege(houseId) === liegeId ? [] : [[houseId, liegeId]];
    }));
  }

  function describe(houseId, liegeId) {
    const house = catalog.get(houseId);
    if (!house) return undefined;
    const previousLiegeId = sourceLiege(houseId);
    return {
      houseId, houseName: house.name,
      previousLiegeId, previousLiegeName: catalog.get(previousLiegeId)?.name ?? null,
      liegeId, liegeName: catalog.get(liegeId)?.name ?? null,
    };
  }

  function changes(draft, coverage) {
    return [...indexSubordinations(draft)].flatMap(([houseId, { scopeId, liegeId }]) =>
      coverage && coverage.get(scopeId) !== null ? [] : [describe(houseId, liegeId)]);
  }

  function change(draft, scopeId, houseId, remove = false) {
    const liegeId = liegeFor(scopeId)?.id;
    const previous = indexSubordinations(draft).get(houseId);
    if (remove && previous?.scopeId !== scopeId) return draft;
    if (!liegeId || !catalog.has(houseId)) throw new Error('Wähle ein Haus oder eine Familie aus dem Register.');
    if (houseId === liegeId) throw new Error('Ein Haus kann sich selbst nicht untergeordnet werden.');
    if (!remove && (previous?.liegeId ?? sourceLiege(houseId)) === liegeId) return draft;

    const next = { ...draft };
    if (previous) {
      const entries = { ...next[previous.scopeId].houseSubordinations };
      delete entries[houseId];
      next[previous.scopeId] = withSubordinations(next[previous.scopeId], entries);
    }
    if (!remove && sourceLiege(houseId) !== liegeId) {
      const source = next[scopeId];
      next[scopeId] = withSubordinations(source, { ...source.houseSubordinations, [houseId]: liegeId });
    }
    return validate(next);
  }

  return {
    liegeFor, changes, change, validate,
    describe(draft, houseId) { return describe(houseId, effectiveLiege(houseId, indexSubordinations(draft))); },
    restore(draft, inputs) {
      return validate(Object.fromEntries(Object.entries(draft).map(([id, source]) =>
        [id, withSubordinations(source, read(id, inputs[id]?.houseSubordinations))])));
    },
  };
}
