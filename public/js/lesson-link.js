import { h } from './dom.js';

// lesson looks like unit-02/vocabulary/avoir-faim.
export function lessonLink(lesson) {
  const unit = Number(lesson.match(/^unit-(\d+)/)[1]);
  return h(
    'a',
    { class: 'tip-link', href: `#/${lesson}`, target: '_blank', rel: 'noopener' },
    `See the lesson in Unit ${unit} (new tab)`,
  );
}
