// Builds index.html from src.html + data/. Run: node build.js
const fs = require('fs'), path = require('path');
const dir = __dirname;
const levels = JSON.parse(fs.readFileSync(path.join(dir, 'data/levels.json'), 'utf8'));
const sims = require('./data/sims.js');
for (const lv of levels) {
  const s = sims[lv.id];
  if (!s) throw new Error('no sim for ' + lv.id);
  const n = s.years.length;
  for (const lever of s.levers) for (const o of lever.opts) {
    if (o[2].length !== s.ind.length) throw new Error(lv.id + ': effect count: ' + o[0]);
    for (const e of o[2]) if (Array.isArray(e) && e.length !== n - 1) throw new Error(lv.id + ': effect years: ' + o[0]);
  }
  for (const i of s.ind) if (i[2].length !== n) throw new Error(lv.id + ': series length: ' + i[0]);
  lv.hue = s.hue; lv.role = s.role; lv.when = s.when; lv.goal = s.goal; lv.echo = s.echo;
  lv.ch = lv.ch.filter(c => c.k !== 'sim').concat({ k: 'sim', q: s.goal, years: s.years, ind: s.ind, levers: s.levers, base: s.base || 'Real history', model: s.model || 0 });
}
const safe = o => JSON.stringify(o).replace(/</g, '\\u003c');
let html = fs.readFileSync(path.join(dir, 'src.html'), 'utf8');
for (const [mark, val] of [['/*LEVELS*/null', safe(levels)], ['/*MAP*/null', fs.readFileSync(path.join(dir, 'data/map.json'), 'utf8')]]) {
  if (!html.includes(mark)) throw new Error('missing ' + mark);
  html = html.replace(mark, () => val);
}
fs.writeFileSync(path.join(dir, 'index.html'), html);
console.log('built index.html', html.length, 'bytes');
