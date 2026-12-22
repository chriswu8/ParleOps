const box = document.querySelector('#notice');
let timer;

export function showNotice(message) {
  box.textContent = message;
  box.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => {
    box.hidden = true;
  }, 6000);
}
