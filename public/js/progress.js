// Which steps are finished and where the learner stopped, remembered in this browser.
const KEY = 'parleops.progress';

function read() {
  try {
    return { done: {}, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return { done: {} };
  }
}

export const progress = read();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // Private windows can refuse storage. Progress still works until reload.
  }
}

const doneIn = (state, unitId) => state.done[unitId] ?? [];

export const isDone = (unitId, sectionId, state = progress) =>
  doneIn(state, unitId).includes(sectionId);

export const isUnitDone = (unitId, sectionIds, state = progress) =>
  sectionIds.every((sectionId) => isDone(unitId, sectionId, state));

export const hasStarted = (state = progress) => Boolean(state.place);

export function savePlace(unitId, sectionId) {
  progress.place = { unitId, sectionId };
  save();
}

export function markDone(unitId, sectionId) {
  if (!isDone(unitId, sectionId)) {
    progress.done[unitId] = [...doneIn(progress, unitId), sectionId];
  }
  save();
}

// Where Continue goes: the step they stopped at, or the next one that is not finished.
export function nextStep(units, sectionIds, state = progress) {
  const ready = units.filter((unit) => unit.ready);
  const start = Math.max(0, ready.findIndex(({ id }) => id === state.place?.unitId));
  const { id } = ready[start];
  const { sectionId } = state.place ?? {};
  if (sectionIds.includes(sectionId) && !isDone(id, sectionId, state)) {
    return { unit: ready[start], sectionId };
  }
  for (const unit of [...ready.slice(start), ...ready.slice(0, start)]) {
    const open = sectionIds.find((section) => !isDone(unit.id, section, state));
    if (open) return { unit, sectionId: open };
  }
  return { unit: ready[start], sectionId: sectionIds[0] };
}
