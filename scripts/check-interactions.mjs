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
vm.runInNewContext(source, {document, window:{addEventListener() {}}, matchMedia: () => ({matches:false}), console});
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
const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
for (const [,anchor] of html.matchAll(/href="#([^"\s]+)"/g)) assert.ok(ids.has(anchor), `Missing anchor: ${anchor}`);
for (const [,asset] of html.matchAll(/(?:src|href)="([^"#:]+\.(?:png|svg|css|js))"/g)) assert.ok(existsSync(path.join(root,'dist',asset)), `Missing asset: ${asset}`);
console.log('PASS: circular next/previous wrapping, selection state, keyboard, horizontal drag, vertical-scroll preservation, menu filters, dialog categories, mobile navigation, featured-dish return, anchors and local assets.');
console.log('Browser layout, touch-device rendering and console checks remain unverified: browser access was declined.');
