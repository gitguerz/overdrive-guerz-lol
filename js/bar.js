// Overdrive Fitness: load the bar. Each button adds a pair of plates. Hit 225 and it goes up.
const $ = s => document.querySelector(s);                              // short way to grab one element
const plates = $('#plates'), total = $('#total'), hint = $('#hint'), bar = $('#bar'), auto = $('#auto'); // the parts we change
const btns = [...document.querySelectorAll('[data-lb]')];              // +45s, +25s, +10s
const calm = matchMedia('(prefers-reduced-motion: reduce)');           // did the visitor ask for less motion?
const size = { 45: [26, 190], 25: [20, 140], 10: [14, 92] };           // plate width and height, in drawing units
const room = 160;                                                      // space on each sleeve, from collar to bar end
let side = [], hit = false;                                            // plates on one side (the other side matches), goal reached?
const NS = 'http://www.w3.org/2000/svg';                               // needed to make SVG shapes
const used = () => side.reduce((w, lb) => w + size[lb][0] + 2, 0);     // sleeve space taken so far
const weight = () => 45 + 2 * side.reduce((a, b) => a + b, 0);         // bar plus both sides

function draw() {                                                      // redraw plates and words
  plates.replaceChildren();                                            // clear the old plates
  let x = 0;                                                           // distance out from the collar
  for (const lb of side) {                                             // each plate, inside out
    const [w, h] = size[lb];                                           // its size
    for (const at of [422 + x, 178 - x - w]) {                         // right sleeve, then mirrored on the left
      const r = document.createElementNS(NS, 'rect');                  // one plate
      Object.entries({ x: at, y: 112 - h / 2, width: w, height: h, rx: 4, class: 'p' + lb }).forEach(([k, v]) => r.setAttribute(k, v)); // place it
      plates.append(r);                                                // add it
    }
    x += w + 2;                                                        // next plate goes further out
  }
  const lb = weight();                                                 // the new total
  total.textContent = lb;                                              // show it
  btns.forEach(b => (b.disabled = used() + size[b.dataset.lb][0] + 2 > room)); // grey out plates that won't fit
  const was = hit; hit = lb >= 225;                                    // did we cross the line?
  bar.classList.toggle('lifted', hit);                                 // up or down
  if (hit && !was) hint.textContent = `${lb} lb. Two plates and up it goes. Start with the Kickstart.`; // the payoff
  else if (lb > 225) hint.textContent = `${lb} lb. Now you're showing off.`; // keep loading
  else if (!hit) hint.textContent = lb === 45 ? 'Load the bar. Hit 225.' : `${lb} lb. ${225 - lb} to go.`; // count down to 225
  auto.textContent = hit ? 'Strip and start over' : 'Load it for me'; // the helper flips
  bar.setAttribute('aria-label', `A barbell loaded to ${lb} pounds.`); // what the picture shows now
}
btns.forEach(b => b.addEventListener('click', () => { side.push(+b.dataset.lb); draw(); })); // add a pair
$('#strip').addEventListener('click', () => { side = []; draw(); });  // everything off
auto.addEventListener('click', async () => {                           // the helper button
  if (hit) { side = []; return draw(); }                               // start over
  side = side.filter(lb => lb === 45);                                 // keep any 45s already on
  while (weight() < 225) { side.push(45); draw(); await new Promise(r => setTimeout(r, calm.matches ? 0 : 450)); } // a 45 at a time until 225
});
draw();                                                                // start with the empty bar
