const cache = new Map();

async function fetchJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Could not load ${path} (${response.status})`);
  return response.json();
}

function load(path) {
  if (!cache.has(path)) {
    const request = fetchJson(path);
    request.catch(() => cache.delete(path));
    cache.set(path, request);
  }
  return cache.get(path);
}

export const loadUnits = () => load('data/units.json');
export const loadSection = (unitId, section) => load(`data/${unitId}/${section}.json`);
