// Where the learner was inside each step, so a lesson opens at the same place again.
// Kept apart from progress.js, because a second tab saving a spot must not undo finished steps.
const KEY = 'parleops.spots';
const ANCHORS = '.line, .word, .more-words, .point, .drill, .deck';
const NEAR_TOP = 40;

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
}

const spots = read();
const spotId = (unitId, sectionId) => `${unitId}/${sectionId}`;

export const getSpot = (unitId, sectionId) => spots[spotId(unitId, sectionId)];

// Without a spot, the step opens at the top.
export function saveSpot(unitId, sectionId, spot) {
  if (spot) spots[spotId(unitId, sectionId)] = spot;
  else delete spots[spotId(unitId, sectionId)];
  try {
    localStorage.setItem(KEY, JSON.stringify(spots));
  } catch {
    // Private windows can refuse storage. Spots still work until reload.
  }
}

export const isItem = (node) => Boolean(node.closest(ANCHORS));

// A group under "More words" is closed when the page opens, so the group stands for its words.
const anchorsIn = (view) =>
  [...view.querySelectorAll(ANCHORS)].filter((node) => !node.parentElement.closest('.more-words'));

// The first item still on screen, how far down it is, and the chosen line of a dialogue.
// Items keep their order when a page is built again, and heights do not.
export function findSpot(view, scrolled) {
  const line = Math.max(0, [...view.querySelectorAll('.line')].findIndex((row) => row.classList.contains('is-chosen')));
  if (scrolled < NEAR_TOP && line === 0) return null;
  const boxes = anchorsIn(view).map((node) => node.getBoundingClientRect());
  if (boxes.length === 0) return null;
  const visible = boxes.findIndex(({ bottom }) => bottom > 0);
  const index = visible === -1 ? boxes.length - 1 : visible;
  return { index, top: Math.round(boxes[index].top), line };
}

// How far to scroll from the top of the page to be back at the spot.
export function scrollToSpot(view, spot) {
  const anchor = spot && anchorsIn(view)[spot.index];
  return anchor ? Math.max(0, anchor.getBoundingClientRect().top - spot.top) : 0;
}
