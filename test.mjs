import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdirSync,symlinkSync,readFileSync,writeFileSync,mkdtempSync,rmSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {runInNewContext} from 'node:vm';

const read = path => readFileSync(path,'utf8');
function check(dir) {
  const html = read(join(dir,'index.html'));
  const scripts = [...html.matchAll(/<script defer src="([^"]+)"/g)].map(m => m[1]);
  assert.equal(scripts.pop(),'app.js');
  const code = scripts.filter(s => s !== 'transition.js').map(s => read(join(dir,s))).join('\n');
  runInNewContext(code + `
    for (const report of validateReports(REPORTS).values()) {
      let count = 0;
      for (const media of report.media)
        for (const path of [media.file,media.poster]) if (path) asset(path);
      for (const panel of report.panels) for (const choice of panel.refs)
        for (const tier of Object.keys(depthRank)) for (const reading of [false,true]) {
          const {html} = buildPanel(report,panel,choice,tier,{reading});
          assert.ok(html && !html.includes('undefined') && !html.includes('<script>'),panel.id);
          count++;
        }
      if (report.id === 'parcel-exercise') {
        assert.equal(report.panels.length,13);
        assert.equal(report.panelIndex.get('outlook-review').docked,true);
        for (const panel of report.panels) {
          const item = report.items[panel.kind].get(panel.refs[0]);
          const seen = new Set();
          for (let rank=0;rank<=panel.maxDepth;rank++) {
            const tier = Object.keys(depthRank)[rank];
            const {html} = buildPanel(report,panel,item.id,tier,{reading:true,cite:ids => ids.map(id => '[' + id + ']').join('')});
            assert.ok(html.includes('[ledger]'),panel.kind + ' citations ' + rank);
            const text = html.replace(/<[^>]+>/g,' ').replace(/All (available|verified).*$/,'').trim();
            assert.ok(!seen.has(text), panel.kind + ' unchanged rank ' + rank);
            seen.add(text);
            for (const note of item.notes || []) assert.equal(html.includes(escape(note.text)),note.at<=rank);
            if (panel.kind === 'architecture' || panel.kind === 'flow') {
              assert.equal((html.match(/data-node-id=/g)||[]).length,rank < 2 ? 0 : rank+1);
              assert.equal((html.match(/data-edge-id=/g)||[]).length,rank < 2 ? 0 : rank);
            }
          }
        }
      }
      if (report.id === 'limited') {
        const panel = report.panels[0];
        assert.equal(panel.maxDepth,2);
        const render = tier => buildPanel(report,panel,panel.id,tier).html;
        assert.equal(render('m'),render('xxl'));
        assert.match(render('xxl'),/All verified detail shown/);
        assert.match(render('xxl'),/only one observation/);
      }
      console.log(report.id, count, 'panel renders');
    }`, {URL,console,assert,asset:path => assert.ok(existsSync(join(dir,path)),path)});
}
check('dist');
const temp = mkdtempSync(join(tmpdir(),'aperture-'));
try {
  const data = JSON.parse(read('examples/moon.json'));
  const input = join(temp,'input.json');
  const run = (value,dir,...flags) => {
    writeFileSync(input,JSON.stringify(value));
    return spawnSync(process.execPath,['render.mjs',input,join(temp,dir),...flags],{encoding:'utf8'});
  };
  const result = run(data,'site');
  assert.equal(result.status,0,result.stderr);
  check(join(temp,'site'));
  assert.equal(run(data,'site').status,1);
  for (const mutate of [
    d => d.sources[0].url = 'javascript:alert(1)',
    d => d.candidates[0].sources = ['missing'],
    d => d.charts[0].points[0].value = -1,
    d => d.candidates[0].intent = 'dependencies',
    d => d.asOf = '2026-02-30'
  ]) {
    const copy = structuredClone(data);
    mutate(copy);
    assert.equal(run(copy,'bad').status,1);
    assert.ok(!existsSync(join(temp,'bad')));
  }
  const example = JSON.parse(read('examples/parcel.json'));
  const site = run(example,'parcel');
  assert.equal(site.status,0,site.stderr);
  check(join(temp,'parcel'));
  const local = structuredClone(example);
  const image = local.media[0];
  delete image.source;
  Object.assign(image,{kind:'image',poster:'media/missing.png',changes:'Original'});
  mkdirSync(join(temp,'media'));
  writeFileSync(join(temp,'media','fake.png'),'not an image');
  if (process.platform !== 'win32') symlinkSync(input,join(temp,'media','link.png'));
  for (const poster of ['media/missing.png','media/link.png','media/fake.png','media/../input.json','/tmp/asset.jpg',
    'https://example.org/image.png','media/a.svg','media/sub/file.png','media/%2e%2e.png']) {
    image.poster = poster;
    assert.equal(run(local,'unsafe','--local-media').status,1,poster);
    assert.ok(!existsSync(join(temp,'unsafe')));
  }
  image.poster = 'media/fake.png';
  assert.match(run(local,'unsafe').stderr,/opting in/);
  const structured = structuredClone(example);
  const text = structured.candidates[0];
  text.notes = text.notes.filter(n => !n.id.startsWith('check-'));
  text.data.blocks.push(...[4,5].map(at => ({id:'value-'+at,at,type:'paragraph',sources:['ledger'],
    text:at===4 ? 'North: 5/10' : 'South: 3/10'})));
  const short = run(structured,'short');
  assert.equal(short.status,0,short.stderr);
  const limited = structuredClone(data);
  limited.id = 'limited';
  const shallow = limited.candidates[0];
  shallow.maxDepth = 2;
  shallow.limitedReason = 'The record contains only one observation.';
  shallow.notes = [];
  shallow.data.blocks.pop();
  const limitedRun = run(limited,'limited');
  assert.equal(limitedRun.status,0,limitedRun.stderr);
  check(join(temp,'limited'));
  const invalid = (base,mutate) => {
    const copy = structuredClone(base);
    mutate(copy);
    const result = run(copy,'bad');
    assert.equal(result.status,1,String(mutate));
    assert.ok(!existsSync(join(temp,'bad')));
  };
  invalid(limited,d => delete d.candidates[0].limitedReason);
  invalid(limited,d => d.synthesis = [{text:'Hidden',needs:{geometry:3},sources:['nasa']}]);
  for (const mutate of [
    d => d.candidates[0].data.blocks.pop(),
    d => d.candidates[0].notes.pop(),
    d => {
      const item = d.candidates[0];
      item.notes = item.notes.filter(n => n.id !== 'check-5');
      item.notes.find(n => n.at === 5).text = 'Review pending.';
    },
    d => {
      const notes = d.candidates[0].notes;
      notes.at(-1).text = notes.at(-2).text + ' Extra detail.';
    },
    d => d.candidates[0].keySources = [],
    d => d.candidates[0].summarySources = ['missing'],
    d => d.charts[0].primarySources = [],
    d => delete d.candidates[0].notes[0].id,
    d => d.candidates[0].notes[0].text = 'placeholder 4',
    d => d.candidates[0].notes[0].id = d.candidates[0].data.blocks[0].id,
    d => d.candidates[1].data.nodes[5].at = 4,
    d => d.candidates[0].notes[1].id = 'note-4',
    d => d.candidates[0].notes[1].text = '  ' + d.candidates[0].notes[0].text.toUpperCase() + '!!',
    d => d.candidates[0].notes[1].text = 'Filler '.repeat(20),
    d => d.charts[0].notes[1].text = d.candidates[0].notes[1].text,
    d => d.charts[0].notes[2].sources = [],
    d => d.facts[0].notes[0].sources = ['missing'],
    d => d.facts[0].notes.splice(1,1),
    d => d.candidates[1].data.edges[2].to = 'n5',
    d => d.candidates[2].data.nodes[3].at = 4,
    d => d.candidates[3].data.symbols[1].at = 2,
    d => d.candidates[4].data.blocks[1].language = 'text',
    d => d.candidates[5].data.entries[2].at = 2,
    d => d.candidates[6].data.entries[2].at = 2,
    d => d.candidates[7].data.columns[1].at = 2,
    d => d.outlooks[0].sections[0].sources = [],
    d => d.outlooks[0].notes.pop(),
    d => d.mediaGroups = [{id:'demo',title:'Media',refs:['demo','demo']}],
    d => d.mediaGroups = [{id:'demo',title:'Media',refs:['demo','missing']}],
    d => d.media[0].file = 'media/movie.mp4',
    d => d.media[0].notes[1].sources = [],
    d => d.layout.scope.docked = 'yes',
    d => d.layout.unknown = {},
    d => d.synthesis[0].needs = {missing:2},
    d => d.sources[0].url = 'https://name:password@example.org/'
  ]) invalid(example,mutate);
  for (const url of ['javascript:alert(1)','https://player.vimeo.com/video/42?autoplay=1',
    'https://www.youtube-nocookie.com.evil.example/embed/___________','https://user@player.vimeo.com/video/42',
    'https://example.org/media.mp4','https://player.vimeo.com/video/42#fragment','http://player.vimeo.com/video/42'])
    invalid(example,d => d.media[0].source = url);
  delete data.charts;
  delete data.facts;
  data.id = 'new-topic';
  data.candidates[0].data.blocks[0].text = '<script>alert(1)</script>';
  assert.equal(run(data,'text').status,0);
  check(join(temp,'text'));
} finally {
  rmSync(temp,{recursive:true,force:true});
}
