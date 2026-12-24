import {execFileSync} from 'node:child_process';
import {lstatSync, copyFileSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import catalog from './dist/catalog.js';
import {runInNewContext} from 'node:vm';

const assets = join(import.meta.dirname, 'dist');
const read = file => readFileSync(join(assets, file), 'utf8');
const args = process.argv.slice(2);
const localMedia = args.at(-1) === '--local-media';
if (localMedia) args.pop();
const [input, output] = args;
if (!input || args.length > 2) throw Error('Usage: node render.mjs evidence.json [new-directory] [--local-media]');
const data = JSON.parse(readFileSync(input, 'utf8'), (key, value) => {
  if (['__proto__','prototype','constructor'].includes(key)) throw Error('Reserved key');
  return value;
});
const {id,label,title,dek,asOf,sources,candidates,charts = [],facts = [],media = [],mediaGroups = [],outlooks = [],layout = {},synthesis} = data;
if (Object.keys(data).some(k => !'id label title dek asOf sources candidates charts facts media mediaGroups outlooks layout synthesis'.split(' ').includes(k)))
  throw Error('Unknown report field');
if (new Date(asOf).toISOString().slice(0,10) !== asOf) throw Error('Invalid date');
for (const source of sources) {
  const url = new URL(source.url);
  if (url.username || url.password || url.protocol !== 'https:' || url.href !== source.url)
    throw Error('Use canonical HTTPS URLs without credentials');
}
const {version, components, decisions} = catalog.plan(candidates, sources);
if (!layout || Array.isArray(layout) || typeof layout !== 'object') throw Error('Invalid layout');
const panels = [];
function place(id, title, kind, refs) {
  const i = panels.length;
  const options = Object.hasOwn(layout,id) ? layout[id] : {};
  if (!options || typeof options !== 'object' || Array.isArray(options) ||
      Object.keys(options).some(k => !['rect','mobileHeight','docked'].includes(k))) throw Error('Invalid layout for ' + id);
  panels.push({id,title,kind,refs,rect:[16 + 568*(i%2),16 + 364*Math.floor(i/2),552,348],
    mobileHeight:390,docked:false,...options});
}
for (const component of components) place(component.id,component.title,component.kind,[component.id]);
for (const chart of charts) place('plot-' + chart.id,chart.title,'chart',[chart.id]);
if (facts.length) place('findings','Key findings','facts',facts.map(f => f.id));
const grouped = new Set();
for (const group of mediaGroups) {
  if (!Array.isArray(group.refs) || group.refs.length < 2 || Object.keys(group).some(k => !['id','title','refs'].includes(k)) ||
      typeof group.id !== 'string' || !/^[a-z][a-z0-9-]*$/.test(group.id)) throw Error('Invalid media group');
  for (const ref of group.refs) {
    if (grouped.has(ref) || !media.some(m => m.id === ref)) throw Error('Invalid or repeated media group reference');
    grouped.add(ref);
  }
  place('media-' + group.id,group.title,'media',group.refs);
}
for (const item of media) if (!grouped.has(item.id)) place('media-' + item.id,item.title,'media',[item.id]);
for (const item of outlooks) place('outlook-' + item.id,item.title,'outlook',[item.id]);
place('references','Sources','sources',sources.map(s => s.id));
for (const id of Object.keys(layout)) if (!panels.some(p => p.id === id)) throw Error('Unknown layout panel ' + id);
const extent = axis => Math.max(...panels.map(p => p.rect[axis]+p.rect[axis+2]+16));
const readingOrder = panels.map(p => p.id);
const depthItems = items => Object.fromEntries(items.map(item => [item.id,item.notes]));
const report = {
  id,label,title,dek,asOf,asOfLabel:asOf,sources,components,charts,facts,media,outlooks,generated:true,
  sourceTypes:Object.fromEntries(sources.map(s => [s.id,s.type])),
  panels,readingOrder,replay:readingOrder,componentPlan:{version,decisions},
  canvas:{width:Math.max(1152,extent(0)),height:Math.max(560,extent(1))},
  depth:{chart:depthItems(charts),facts:depthItems(facts),
    media:depthItems(media),outlook:depthItems(outlooks),sources:[]},
  synthesis:synthesis === undefined ? components.map(c => ({text:c.summary,sources:c.summarySources ?? c.sources,needs:{[c.id]:1}})) : synthesis
};
for (const panel of panels.slice(components.length)) decisions.push(catalog.legacyDecision(report,panel));
const payload = 'const REPORTS = JSON.parse(' + JSON.stringify(JSON.stringify([report])) + ');';
runInNewContext([read('catalog.js'),read('schema.js'),payload,'validateReports(REPORTS);'].join('\n'), {URL});
// Schema validation above confines names to media/<slug>.<extension>.
// Only explicitly approved files adjacent to the input may be packaged.
const packaged = new Map();
let bytes = 0;
for (const item of media) for (const name of [item.poster,item.file]) {
  if (!name || packaged.has(name)) continue;
  if (!localMedia) throw Error('Review rights and files before opting in with --local-media');
  const folder = dirname(input);
  const path = join(folder,name);
  if (!lstatSync(join(folder,'media')).isDirectory()) throw Error('Expected a local media directory');
  const stat = lstatSync(path);
  if (!stat.isFile() || stat.nlink !== 1 ||
      (bytes += stat.size) > 100 * 1024 * 1024) throw Error('Unsafe or oversized media: ' + name);
  const buffer = readFileSync(path);
  const signature = buffer.subarray(0,12).toString('hex');
  const signatures = {png:/^89504e470d0a1a0a/,jpg:/^ffd8ff/,webp:/^52494646........57454250/,webm:/^1a45dfa3/};
  if (!signatures[name.split('.').at(-1)].test(signature)) throw Error('Incorrect asset type: ' + name);
  if (name.endsWith('.webm')) {
    // Pipe only the approved bytes to a fixed demuxer, with no file or network protocols.
    const result = execFileSync('ffprobe',['-v','error','-protocol_whitelist','pipe','-f','matroska',
      '-show_entries','stream=codec_type,codec_name','-of','json','pipe:0'],{input:buffer,timeout:10000});
    const {streams} = JSON.parse(result);
    if (streams?.length !== 1 || streams[0].codec_type !== 'video' || !['vp8','vp9','av1'].includes(streams[0].codec_name))
      throw Error('Supply one silent VP8, VP9 or AV1 video track: ' + name);
  }
  packaged.set(name,buffer);
}
console.log(decisions.map(d => d.id + ' → ' + d.kind).join('\n'));
if (output) {
  mkdirSync(output);
  if (packaged.size) mkdirSync(join(output,'media'));
  for (const [name,buffer] of packaged) writeFileSync(join(output,name),buffer);
  const html = read('index.html').replace(/^ *<script defer src="(?:evidence|outlook-components|jepa)\.js"><\/script>\r?\n/gm,'');
  for (const [, file] of html.matchAll(/(?:href|src)="([\w-]+\.(?:js|css))"/g)) {
    if (file !== 'reports.js') copyFileSync(join(assets,file), join(output,file));
  }
  writeFileSync(join(output,'reports.js'), payload);
  writeFileSync(join(output,'component-plan.json'), JSON.stringify(report.componentPlan,null,2));
  writeFileSync(join(output,'index.html'), html);
}
