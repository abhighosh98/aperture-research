import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdtempSync,rmSync,existsSync} from 'node:fs';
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
      console.log(report.id, count, 'panel renders');
    }`, {URL,console,assert,asset:path => assert.ok(existsSync(join(dir,path)),path)});
}
check('dist');
const temp = mkdtempSync(join(tmpdir(),'aperture-'));
try {
  const data = JSON.parse(read('examples/moon.json'));
  const input = join(temp,'input.json');
  const run = (value,dir) => {
    writeFileSync(input,JSON.stringify(value));
    return spawnSync(process.execPath,['render.mjs',input,join(temp,dir)],{encoding:'utf8'});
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
  delete data.charts;
  delete data.facts;
  data.id = 'new-topic';
  data.candidates[0].data.blocks[0].text = '<script>alert(1)</script>';
  assert.equal(run(data,'text').status,0);
  check(join(temp,'text'));
} finally {
  rmSync(temp,{recursive:true,force:true});
}
