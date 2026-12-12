/* Encrypt the exam bank for the paid subscription (owner, 28 Nov 2026).
   The full question bank never enters the public repo as plain text: pipeline.py writes build/data.json (git-ignored);
   this script encrypts it with AES-256-GCM into ../js/data.enc (committed), using the key in build/exam.key (git-ignored,
   kept by the owner and stored in Supabase exam_cfg). A subscriber's app gets the key from the platform and decrypts in the
   browser with WebCrypto. It also writes ../js/data.sample.js (committed): a small free preview shown before subscribing.
   File layout of data.enc:  iv(12 bytes) || ciphertext || gcm-tag(16 bytes).
   Run:  node build/encrypt.js      (after python3 build/pipeline.py). */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const HERE = __dirname;
const keyFile = path.join(HERE, 'exam.key');
if (!fs.existsSync(keyFile)) { console.error('missing build/exam.key — generate one: python3 -c "import os,base64;print(base64.b64encode(os.urandom(32)).decode())" > build/exam.key'); process.exit(1); }
const key = Buffer.from(fs.readFileSync(keyFile, 'utf8').trim(), 'base64');
if (key.length !== 32) { console.error('exam.key must be 32 bytes base64'); process.exit(1); }
const plain = fs.readFileSync(path.join(HERE, 'data.json'));           // the EXAM JSON (no "window.EXAM=" wrapper)

const iv = crypto.randomBytes(12);
const cph = crypto.createCipheriv('aes-256-gcm', key, iv);
const ct = Buffer.concat([cph.update(plain), cph.final()]);
const tag = cph.getAuthTag();
const out = Buffer.concat([iv, ct, tag]);
fs.writeFileSync(path.join(HERE, '..', 'js', 'data.enc'), out);
console.log('wrote js/data.enc', out.length, 'bytes (plain', plain.length + ')');

/* free preview (owner, 12 Dec 2026: 50 free questions): real questions spread over the subjects (each subject at least 5, with an
   explanation when possible), plus the list of subjects and papers (titles and counts only) so the locked app shows the whole bank.
   The deploy makes the same file from data.enc (tools/ishrah/exam_key_transport.py sample), so both stay alike. */
const data = JSON.parse(plain.toString('utf8'));
const qs = (data.questions || []).filter(q => q && q.q && q.o && !q.b && q.a != null);
const N = 50, by = {};
qs.forEach(q => (by[q.s] = by[q.s] || []).push(q));
const tot = qs.length || 1, want = {};
Object.keys(by).forEach(k => { want[k] = Math.max(5, Math.round(N * by[k].length / tot)); });
const sum = () => Object.values(want).reduce((a, b) => a + b, 0);
while (sum() > N) { const k = Object.keys(want).sort((a, b) => want[b] - want[a])[0]; want[k]--; }
while (sum() < N) { const k = Object.keys(by).sort((a, b) => by[b].length / want[b] - by[a].length / want[a])[0]; want[k]++; }
let pick = [];
Object.keys(by).forEach(k => { const v = by[k], good = v.filter(q => (q.e || '').trim()).length ? v.filter(q => (q.e || '').trim()) : v;
  const n = Math.min(want[k], good.length), step = Math.max(1, Math.floor(good.length / Math.max(1, n)));
  pick = pick.concat(good.filter((q, i) => i % step === 0).slice(0, n)); });
/* whole free papers (owner, 12 Dec 2026): of each group the first paper of at most 120 questions (else the smallest), at most 2 */
const free = [];
(data.groups || []).forEach(g => { const xs = (data.exams || []).filter(x => x.group === g && x.n); if (!xs.length || free.length >= 2) return;
  const fit = xs.filter(x => x.n <= 120); free.push((fit[0] || xs.slice().sort((a, b) => a.n - b.n)[0]).id); });
const have = new Set(pick.map(q => q.g));
qs.forEach(q => { if (!have.has(q.g) && (q.x || []).some(i => free.includes(i))) { pick.push(q); have.add(q.g); } });
pick.sort((a, b) => (a.g || 0) - (b.g || 0));
const exams = (data.exams || []).map(x => ({ id: x.id, title: x.title, group: x.group, n: x.n }));
const sample = { sample: true, total: data.total || (data.questions || []).length, questions: pick, subjects: data.subjects || [], exams, groups: data.groups || [], free };
fs.writeFileSync(path.join(HERE, '..', 'js', 'data.sample.js'), 'window.EXAM_SAMPLE=' + JSON.stringify(sample) + ';');
console.log('wrote js/data.sample.js', pick.length, 'preview questions');
