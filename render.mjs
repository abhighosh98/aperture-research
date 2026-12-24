import {copyFileSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import catalog from './dist/catalog.js';
import {runInNewContext} from 'node:vm';

const assets = join(import.meta.dirname, 'dist');
const read = file => readFileSync(join(assets, file), 'utf8');
const [input, output] = process.argv.slice(2);
if (!input) throw Error('Usage: node render.mjs evidence.json [new-directory]');
const data = JSON.parse(readFileSync(input, 'utf8'), (key, value) => {
  if (['__proto__','prototype','constructor'].includes(key)) throw Error('Reserved key');
  return value;
});
const {id,label,title,dek,asOf,sources,candidates,charts = [],facts = []} = data;
if (Object.keys(data).some(k => !'id label title dek asOf sources candidates charts facts'.split(' ').includes(k)))
  throw Error('Unknown report field');
if (new Date(asOf).toISOString().slice(0,10) !== asOf) throw Error('Invalid date');
for (const source of sources) {
  const url = new URL(source.url);
  if (url.username || url.password || url.protocol !== 'https:' || url.href !== source.url)
    throw Error('Use canonical HTTPS URLs without credentials');
}
const {version, components, decisions} = catalog.plan(candidates, sources);
const panels = [];
function place(id, title, kind, refs) {
  const i = panels.length;
  panels.push({id,title,kind,refs,rect:[16 + 568*(i%2),16 + 364*Math.floor(i/2),552,348],
    mobileHeight:390,docked:false});
}
for (const component of components) place(component.id,component.title,component.kind,[component.id]);
for (const chart of charts) place('plot-' + chart.id,chart.title,'chart',[chart.id]);
if (facts.length) place('findings','Key findings','facts',facts.map(f => f.id));
place('references','Sources','sources',sources.map(s => s.id));
const readingOrder = panels.map(p => p.id);
const depthItems = items => Object.fromEntries(items.map(item => [item.id,item.notes]));
const report = {
  id,label,title,dek,asOf,asOfLabel:asOf,sources,components,charts,facts,media:[],outlooks:[],
  sourceTypes:Object.fromEntries(sources.map(s => [s.id,s.type])),
  panels,readingOrder,replay:readingOrder,componentPlan:{version,decisions},
  canvas:{width:1152,height:Math.max(560,16+364*Math.ceil(panels.length/2))},
  depth:{chart:depthItems(charts),facts:depthItems(facts),
    sources:sources.map(s => ({at:4,title:s.publisher,text:s.note,sources:[s.id]}))},
  synthesis:components.map(c => ({text:c.summary,sources:c.sources,needs:{[c.id]:1}}))
};
for (const panel of panels.slice(components.length)) decisions.push(catalog.legacyDecision(report,panel));
const payload = 'const REPORTS = JSON.parse(' + JSON.stringify(JSON.stringify([report])) + ');';
runInNewContext([read('catalog.js'),read('schema.js'),payload,'validateReports(REPORTS);'].join('\n'), {URL});
console.log(decisions.map(d => d.id + ' → ' + d.kind).join('\n'));
if (output) {
  mkdirSync(output);
  const html = read('index.html').replace(/^ *<script defer src="(?:evidence|outlook-components|jepa)\.js"><\/script>\r?\n/gm,'');
  for (const [, file] of html.matchAll(/(?:href|src)="([\w-]+\.(?:js|css))"/g)) {
    if (file !== 'reports.js') copyFileSync(join(assets,file), join(output,file));
  }
  writeFileSync(join(output,'reports.js'), payload);
  writeFileSync(join(output,'component-plan.json'), JSON.stringify(report.componentPlan,null,2));
  writeFileSync(join(output,'index.html'), html);
}
