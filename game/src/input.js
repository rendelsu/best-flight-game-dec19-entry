export const keys = {};
export function bindInput(canvas, s, actions) {
  addEventListener('keydown', e => {
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault();
    if (!keys[e.code]) actions.key(e.code);
    keys[e.code] = true;
  });
  addEventListener('keyup', e => { keys[e.code] = false; });
  canvas.addEventListener('pointermove', e => {
    s.mouseX = (e.clientX / innerWidth - .5) * 2;
    s.mouseY = (e.clientY / innerHeight - .5) * 2;
    s.mouseOn = true;
  });
  canvas.addEventListener('pointerdown', e => actions.click(e.clientX, e.clientY));
  addEventListener('resize', () => actions.resize());
}
export const down = (...codes) => codes.some(c => keys[c]);
