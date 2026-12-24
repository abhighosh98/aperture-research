import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createContext, runInContext} from 'node:vm';

const base = resolve(import.meta.dirname, 'dist');
const catalog = base;
const context = createContext({URL, console});
for (const [directory, name] of [[base,'reports.js'], [base,'evidence.js'], ...[
  'catalog.js','outlook-components.js','jepa.js','component-render.js'
].map(name => [catalog, name])]) {
  runInContext(readFileSync(resolve(directory, name), 'utf8'), context, {filename:name});
}

const result = runInContext(`(() => {
  const require = (condition, label) => { if (!condition) throw Error(label); };
  let passed = 0;
  const check = (condition, label) => { require(condition, label); passed++; };
  const rejects = (fn, label) => {
    try { fn(); } catch (error) { check(error.message.includes('Invalid catalog field'), label + ': ' + error.message); return; }
    throw Error('Accepted invalid evidence: ' + label);
  };
  const jepa = REPORTS.find(report => report.id === 'jepa');
  const component = id => jepa.components.find(item => item.id === id);
  const find = kind => jepa.components.find(item => item.kind === kind);
  const clone = value => JSON.parse(JSON.stringify(value));
  const ids = new Map(jepa.sources.map(source => [source.id, source]));
  const mutate = (kind, change, label) => {
    const copy = clone(find(kind));
    change(copy);
    rejects(() => ApertureCatalog.validateComponent(copy, ids), label);
  };
  const counts = {};
  for (const report of REPORTS) {
    const byId = new Map(report.panels.map(panel => [panel.id, panel]));
    ApertureCatalog.validatePlan(report, byId, new Set(report.sources.map(source => source.id)));
    check(report.componentPlan.decisions.length === report.panels.length, report.id + ' complete manifest');
    counts[report.id] = report.panels.length;
  }
  check(REPORTS[0].components.map(x => x.kind).join(',') === 'flow', 'AI selected actual workflow');
  check(REPORTS[1].components.map(x => x.kind).join(',') === 'matrix', 'Gen Z selected cohort comparison');
  for (const kind of ['architecture','flow']) {
    const full = find(kind);
    const core = ApertureCatalog.visible(full,2);
    const deep = ApertureCatalog.visible(full,4);
    const max = ApertureCatalog.visible(full,5);
    check(ApertureCatalog.visible(full,1).data.nodes.length === 0, kind + ' compact text');
    check(core.data.nodes.length >= 3 && core.data.nodes.length <= 5, kind + ' core count');
    check(deep.data.nodes.length > core.data.nodes.length && deep.data.edges.length > core.data.edges.length, kind + ' deep graph');
    check(max.data.nodes.length > deep.data.nodes.length && max.data.edges.length > deep.data.edges.length, kind + ' full graph');
    check(core.data.nodes.every(coreNode => max.data.nodes.some(node => node.id === coreNode.id && node.col === coreNode.col && node.row === coreNode.row)), kind + ' stable graph geometry');
    check(!ApertureComponents.render(full,1,() => '').includes('<svg'), kind + ' readable compact view');
    check(ApertureComponents.render(full,5,() => '',true).includes('catalog-connections" open'), kind + ' compiled text equivalent');
  }
  check(ApertureComponents.render(component('objectives'),1,() => '').includes('<math'), 'compact key formula');
  check(ApertureComponents.render(component('objectives'),5,() => '').includes('catalog-math-fallback'), 'full plain-text equation');
  check(ApertureCatalog.visible(component('variants'),5).data.columns.length > ApertureCatalog.visible(component('variants'),2).data.columns.length, 'more comparison columns');
  check(ApertureCatalog.visible(component('milestones'),5).data.entries.length > ApertureCatalog.visible(component('milestones'),2).data.entries.length, 'more milestones');
  check(ApertureCatalog.visible(component('implementation'),5).data.blocks.length > ApertureCatalog.visible(component('implementation'),2).data.blocks.length, 'more implementation evidence');

  mutate('architecture', item => { item.kind = 'mermaid'; }, 'unknown type');
  mutate('architecture', item => { item.onclick = 'alert(1)'; }, 'unknown field');
  mutate('architecture', item => { item.data.nodes[0].id = item.data.nodes[1].id; }, 'duplicate id');
  mutate('architecture', item => { item.data.nodes[0].sources = ['unregistered']; }, 'unknown citation');
  mutate('architecture', item => { item.data.nodes[0].sources = ['roll']; }, 'undeclared component citation');
  mutate('architecture', item => { item.data.nodes[0].group = 'missing'; }, 'unknown group');
  mutate('architecture', item => { item.data.nodes[0].row = 1; }, 'group crossing lanes');
  mutate('architecture', item => { item.data.edges[0].to = 'dangling'; }, 'dangling edge');
  mutate('architecture', item => { item.data.edges.at(-1).at = 2; }, 'edge before endpoint');
  mutate('architecture', item => { item.data.nodes.push(...Array.from({length:24}, () => clone(item.data.nodes[0]))); }, 'overlong graph');
  mutate('code', item => { item.data.blocks[0].links[0].url = 'javascript:alert(1)'; }, 'unsafe link');
  mutate('code', item => { item.data.blocks[0].links[0].url = 'https://example.com@other.example/path'; }, 'URL credentials');
  mutate('code', item => { item.data.blocks[0].links[0].url = 'https://other.example/unknown'; }, 'unregistered HTTPS link');
  mutate('code', item => { item.data.blocks[0].text = 'A'.repeat(4201); }, 'overlong text');
  mutate('code', item => { Object.defineProperty(item.data.blocks[0], '__proto__', {value:{}, enumerable:true}); }, 'prototype field');
  mutate('math', item => { item.data.equations[0].expression = {type:'mhtml', value:'<script>alert(1)</script>'}; }, 'unknown MathML token');
  mutate('math', item => { let tree = {type:'number',value:'1'}; for (let i = 0; i < 13; i++) tree = {type:'sqrt',children:[tree]}; item.data.equations[0].expression = tree; }, 'overdeep equation');
  mutate('timeline', item => { item.data.entries[1].date = '2023-02-30'; }, 'impossible calendar date');
  mutate('timeline', item => { item.data.entries[1].date = '2021-01-01'; }, 'out-of-order chronology');
  mutate('timeline', item => { item.data.entries[1].status = 'certainty'; }, 'unknown milestone status');
  mutate('matrix', item => { item.data.rows[0].cells.target = 42; }, 'numeric cell without unit');
  mutate('matrix', item => { item.data.rows[0].cells.target = Infinity; }, 'nonfinite numeric cell');
  const inert = clone(find('code'));
  inert.data.blocks[0].text = '<img src="https://other.example/evil" onerror="alert(1)"> ![alt](https://other.example/evil) <svg onload="alert(1)">';
  ApertureCatalog.validateComponent(inert, ids);
  check(!ApertureComponents.render(inert,2,() => '').match(/<(img|svg)/), 'HTML and Markdown image syntax stay text');
  const inertEquation = clone(find('math'));
  inertEquation.data.equations[0].expression = {type:'label',value:'\\href{javascript:alert(1)}{x}'};
  ApertureCatalog.validateComponent(inertEquation, ids);
  check(!ApertureComponents.render(inertEquation,2,() => '').includes('<a href='), 'TeX syntax stays inert MathML text');

  // A report fragment outside the three production topics, and an explicit override.
  const source = {id:'fixture-source'};
  const fixtureNote = {at:3,title:'Context',text:'Measure after removing the cover.',sources:[source.id]};
  const fixture = {id:'weather-shield',intent:'verification',title:'Replacing a weather shield',key:'Unfasten and inspect',
    summary:'A field inspection covers two observed checkpoints.',sources:[source.id],notes:[fixtureNote],data:{entries:[
      {id:'inspect',at:2,label:'Inspect seating',detail:'Check that the shield sits flush.',sources:[source.id]},
      {id:'measure',at:2,label:'Measure gap',detail:'Measure at the marked points.',sources:[source.id]}
    ]}};
  check(ApertureCatalog.plan([fixture],[source]).decisions[0].kind === 'checklist', 'unrelated verification fixture selects checklist');
  const textFixture = {...fixture,intent:'explanation',data:{blocks:[{at:2,type:'paragraph',text:'A recorded inspection.',sources:[source.id]}]}};
  check(ApertureCatalog.plan([textFixture],[source]).decisions[0].kind === 'text', 'prose selects structured text without a gratuitous graph');
  const overridden = {...textFixture,intent:'verification',override:{kind:'text',reason:'Only one inspection observation is available.'}};
  check(ApertureCatalog.plan([overridden],[source]).decisions[0].method === 'researcher', 'attributed researcher override');
  rejects(() => ApertureCatalog.plan([{...textFixture,intent:'dependencies'}],[source]), 'fake flow from ordinary text');
  return JSON.stringify({passed, counts});
})()`, context, {filename:'catalog-test'});

const verified = JSON.parse(result);
assert.equal(Object.keys(verified.counts).length, 3);
console.log(`${verified.passed} catalog assertions passed. Panel counts: ${JSON.stringify(verified.counts)}`);
