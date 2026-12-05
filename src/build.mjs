// Tek dosyalık interview-preparation.html üretir ve soru verisini doğrular.
// Kullanım: node nuri/src/build.mjs
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const dataDir = join(here, 'data');
const files = readdirSync(dataDir).filter((f) => f.endsWith('.js')).sort();
const sources = files.map((f) => ({ f, code: readFileSync(join(dataDir, f), 'utf8') }));

// Veriyi Node'da çalıştırıp doğrula
const ctx = { QB: { be: { cats: [], qs: [] }, fe: { cats: [], qs: [] } } };
vm.createContext(ctx);
for (const { f, code } of sources) vm.runInContext(code, ctx, { filename: f });

const errors = [];
for (const mode of ['be', 'fe']) {
  const { cats, qs } = ctx.QB[mode];
  const catIds = new Set(cats.map((c) => c.id));
  const ids = new Set();
  for (const q of qs) {
    if (ids.has(q.id)) errors.push(`${mode}: duplicate id ${q.id}`);
    ids.add(q.id);
    if (!catIds.has(q.c)) errors.push(`${mode}: ${q.id} unknown category ${q.c}`);
    if (!['P0', 'P1', 'P2'].includes(q.p)) errors.push(`${mode}: ${q.id} bad priority`);
    if (!q.q || !q.a) errors.push(`${mode}: ${q.id} missing q/a`);
    if (q.s !== 0 && q.s !== 1) errors.push(`${mode}: ${q.id} missing s flag`);
  }
  for (const q of qs) for (const r of q.rel || []) if (!ids.has(r)) errors.push(`${mode}: ${q.id} -> unknown rel ${r}`);
  for (const c of cats) if (!qs.some((q) => q.c === c.id)) errors.push(`${mode}: empty category ${c.id}`);
  const by = (k) => qs.reduce((m, q) => ((m[q[k]] = (m[q[k]] || 0) + 1), m), {});
  console.log(`${mode}: ${qs.length} soru, öncelik`, by('p'), 'kaynak/eklenen', by('s'));
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }

const tpl = readFileSync(join(here, 'template.html'), 'utf8');
const dataScripts = sources.map(({ f, code }) => `<script>/* ${f} */\n${code.replace(/<\/script/gi, '<\\/script')}\n</script>`).join('\n');
const out = tpl.replace('<!--DATA-->', () => dataScripts);
const target = join(here, '..', 'interview-preparation.html');
writeFileSync(target, out);
console.log('yazıldı:', target, (out.length / 1024).toFixed(0) + ' KB');
