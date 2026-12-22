// A French sentence with its fixed expressions turned into buttons.
import { loadExpressions } from './data.js';
import { h } from './dom.js';
import { createMatcher } from './expression-matcher.js';
import { isTipOpen, toggleTip } from './expression-tip.js';

let split = (sentence) => [{ text: sentence }];

// Lessons still work without the expression list, so a failed load is only logged.
export async function prepareExpressions() {
  try {
    const data = await loadExpressions();
    split = createMatcher(data);
  } catch (error) {
    console.error(error);
  }
}

function expressionButton(text, expression) {
  let wasOpen = false;
  const button = h(
    'button',
    {
      type: 'button',
      class: 'expression',
      'aria-haspopup': 'dialog',
      title: 'What does this mean?',
      // A press outside the tip closes it, so note its state before the click arrives.
      onpointerdown: () => {
        wasOpen = isTipOpen(button);
      },
      onclick: () => {
        if (!wasOpen) toggleTip(button, expression);
        wasOpen = false;
      },
    },
    text,
  );
  return button;
}

export function frenchSentence(sentence) {
  return split(sentence).map(({ text, expression }) =>
    expression ? expressionButton(text, expression) : text,
  );
}
