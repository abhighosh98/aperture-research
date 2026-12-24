import {readdirSync,readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
for (const dir of ['.','dist']) {
  for (const name of readdirSync(dir).filter(n => /\.m?js$/.test(n))) {
    const file = dir + '/' + name;
    execFileSync(process.execPath,['--check',file]);
    if (/^(<<<<<<< |=======|>>>>>>> )/m.test(readFileSync(file,'utf8'))) throw Error(file);
  }
}
