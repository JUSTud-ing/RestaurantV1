import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = readFileSync(path.join(root, 'dist/app.js'), 'utf8');
class Element {
  constructor(dataset = {}) {
    this.dataset = dataset; this.attrs = {}; this.events = {}; this.style = {setProperty(k,v) { this[k] = v; }};
    this.classes = new Set(); this.classList = {add: n => this.classes.add(n), toggle: (n,v) => v ? this.classes.add(n) : this.classes.delete(n)};
    this.offsetWidth = 1120; this.textContent = ''; this.hidden = false; this.children = [];
  }
  addEventListener(name, fn) { this.events[name] = fn; }
  setAttribute(name, value) { this.attrs[name] = value; }
  getAttribute(name) { return this.attrs[name]; }
  querySelectorAll() { return []; }
  replaceChildren(...children) { this.children = children; }
  append(...children) { this.children.push(...children); }
  setPointerCapture() { this.captured = true; }
  hasPointerCapture() { return this.captured; }
  releasePointerCapture() { this.captured = false; }
  focus() { this.focused = true; }
  scrollIntoView() { this.scrolled = true; }
  showModal() { this.open = true; }
  close() { this.open = false; }
}
const singles = new Map();
const one = selector => { if (!singles.has(selector)) singles.set(selector, new Element()); return singles.get(selector); };
const groups = new Map([
  ['[data-select-dish]', [0,1,2].map(i => new Element({selectDish:String(i)}))],
  ['.table-dish', [0,1,2].map(i => new Element({dish:String(i)}))],
  ['[data-category]', ['all','tandoor','comfort','naan'].map(category => new Element({category}))],
  ['[data-menu-category]', ['tandoor','comfort','naan'].map(menuCategory => new Element({menuCategory}))],
  ['[data-show-dish]', [0,1,2].map(i => new Element({showDish:String(i)}))],
  ['[data-dialog-category]', ['tandoor','curries','naan','sweet'].map(dialogCategory => new Element({dialogCategory}))],
  ['[data-open-menu]', [new Element()]],
  ['dialog', [one('#menu-dialog'), one('#concept-dialog')]],
]);
const document = {querySelector:one, querySelectorAll: s => groups.get(s) ?? [], createElement: () => new Element(), addEventListener() {}, documentElement: new Element()};
const windowEvents = {};
vm.runInNewContext(source, {document, window:{addEventListener(type, fn) { windowEvents[type] = fn; }}, matchMedia: () => ({matches:false}), console});
const click = el => el.events.click({});
const title = () => one('#dish-title').textContent;
assert.equal(title(), 'Paneer Tikka');
click(one('#next-dish')); assert.equal(title(), 'Dal Makhani');
click(one('#next-dish')); assert.equal(title(), 'Garlic Butter Naan');
click(one('#next-dish')); assert.equal(title(), 'Paneer Tikka');
click(one('#previous-dish')); assert.equal(title(), 'Garlic Butter Naan');
assert.equal(groups.get('[data-select-dish]')[2].getAttribute('aria-pressed'), 'true');
click(groups.get('[data-select-dish]')[0]); assert.equal(title(), 'Paneer Tikka');
assert.equal(groups.get('.table-dish')[1].getAttribute('aria-hidden'), 'true');
const scene = one('.table-scene');
scene.events.keydown({key:'End',preventDefault(){}}); assert.equal(title(), 'Garlic Butter Naan');
scene.events.keydown({key:'ArrowRight',preventDefault(){}}); assert.equal(title(), 'Paneer Tikka');
scene.events.pointerdown({isPrimary:true,button:0,clientX:300,clientY:200,pointerId:1});
scene.events.pointermove({clientX:200,clientY:202});
scene.events.pointerup({pointerId:1}); assert.equal(title(), 'Dal Makhani');
scene.events.pointerdown({isPrimary:true,button:0,clientX:300,clientY:200,pointerId:2});
scene.events.pointermove({clientX:302,clientY:260});
scene.events.pointercancel({pointerId:2}); assert.equal(title(), 'Dal Makhani');
assert.equal(scene.captured, false, 'Vertical scrolling must release pointer capture');
scene.events.pointerdown({isPrimary:true,button:0,pointerType:'touch',clientX:300,clientY:200,pointerId:3});
scene.events.pointermove({clientX:260,clientY:201,pointerId:3});
scene.events.pointerup({pointerId:3}); assert.equal(title(), 'Garlic Butter Naan', 'A deliberate short touch swipe should advance');
scene.events.pointerdown({isPrimary:true,button:0,pointerType:'touch',clientX:300,clientY:200,pointerId:4});
scene.events.pointermove({clientX:285,clientY:201,pointerId:4});
scene.events.pointerup({pointerId:4}); assert.equal(title(), 'Garlic Butter Naan', 'A small accidental motion should not change dishes');
scene.events.pointerdown({isPrimary:true,button:0,pointerType:'touch',clientX:300,clientY:200,pointerId:5});
scene.events.pointermove({clientX:210,clientY:201,pointerId:5});
scene.events.pointercancel({pointerId:5}); assert.equal(title(), 'Garlic Butter Naan', 'Cancelled gestures should snap back');
click(groups.get('[data-category]')[2]);
assert.deepEqual(groups.get('[data-menu-category]').map(e => e.hidden), [true,false,true]);
assert.equal(one('#featured-dishes').classes.has('is-filtered'), true);
click(groups.get('[data-category]')[0]); assert.ok(groups.get('[data-menu-category]').every(e => !e.hidden));
assert.equal(one('#featured-dishes').classes.has('is-filtered'), false);
click(groups.get('[data-open-menu]')[0]); assert.equal(one('#menu-dialog').open, true);
assert.equal(one('#dialog-menu-items').children.length, 4);
click(groups.get('[data-dialog-category]')[3]); assert.equal(one('#dialog-menu-items').children.length, 2);
click(one('.mobile-menu-toggle')); assert.equal(one('.mobile-menu-toggle').getAttribute('aria-expanded'), 'true');
click(one('.mobile-menu-toggle')); assert.equal(one('#mobile-nav').hidden, true);
click(groups.get('[data-show-dish]')[2]); assert.equal(title(), 'Garlic Butter Naan'); assert.equal(scene.focused, true);
const html = readFileSync(path.join(root, 'dist/index.html'), 'utf8');
assert.match(html, /href="mobile\.css" media="\(max-width: 800px\)"/, 'Mobile composition must not apply to desktop');
const mobileCss = readFileSync(path.join(root, 'dist/mobile.css'), 'utf8');
const [,plateVw,plateMax] = mobileCss.match(/--plate-size:\s*min\(([\d.]+)vw,\s*([\d.]+)px\)/);
const [,tableMin,tableVw,tableMax] = mobileCss.match(/--diameter:\s*clamp\(([\d.]+)px,\s*([\d.]+)vw,\s*([\d.]+)px\)/);
for (const width of [320,360,375,390,414,430,560,768,800]) {
  const table = one('.glass-table');
  table.offsetWidth = Math.max(Number(tableMin), Math.min(width * Number(tableVw) / 100, Number(tableMax)));
  windowEvents.resize();
  const focusX = parseFloat(table.style['--focus-x']);
  const focusY = parseFloat(table.style['--focus-y']);
  const selectedPlate = groups.get('.table-dish')[0];
  assert.equal(parseFloat(selectedPlate.style.left), focusX, `Plate centre must track the table at ${width}px`);
  assert.equal(parseFloat(selectedPlate.style.top), focusY);
  const plateSize = Math.min(width * Number(plateVw) / 100, Number(plateMax));
  assert.ok((width - plateSize) / 2 >= 12, `Full plate needs a visible margin at ${width}px`);
}
const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
for (const [,anchor] of html.matchAll(/href="#([^"\s]+)"/g)) assert.ok(ids.has(anchor), `Missing anchor: ${anchor}`);
for (const [,asset] of html.matchAll(/(?:src|href)="([^"#:]+\.(?:png|svg|css|js))"/g)) assert.ok(existsSync(path.join(root,'dist',asset)), `Missing asset: ${asset}`);
console.log('PASS: carousel wrapping, selection, keyboard, touch swipe thresholds, cancelled gestures, vertical scrolling, filters, dialogs, mobile navigation, 320–800px plate geometry, desktop stylesheet boundary, anchors and local assets.');
console.log('Source/DOM-fixture checks only. Real-browser layout and console checks are separate.');
