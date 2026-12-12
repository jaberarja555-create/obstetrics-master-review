#!/usr/bin/env python3
"""Move the Permanent Exam key into Supabase without anyone seeing it (28 Nov 2026).

The repository is public, so the key (32 bytes, AES-256-GCM, see ishrah/exam/BUILD.md) can never be committed. Instead:
  * The deploy workflow derives a private X25519 key from the ISHRAH_DB_URL secret (HMAC-SHA256 with a fixed label). Only a run that
    holds that secret can know it. `pub` prints its PUBLIC half (safe to show).
  * Whoever built js/data.enc wraps the exam key with that public key (`wrap`, ephemeral X25519 + HKDF-SHA256 + AES-256-GCM) and
    commits ishrah/exam/build/key.wrap.json. The file is useless without the secret.
  * The workflow runs `store`: unwraps it and writes exam_cfg (id 1). It prints only "stored" and a short fingerprint, never the key.

  python3 tools/ishrah/exam_key_transport.py pub            (workflow: env DB)
  python3 tools/ishrah/exam_key_transport.py wrap <pub> <keyfile>   (builder: writes ishrah/exam/build/key.wrap.json)
  python3 tools/ishrah/exam_key_transport.py store          (workflow: env DB; uses psql)
  python3 tools/ishrah/exam_key_transport.py sample         (workflow: env DB; writes the 50-question free preview before the deploy)
  python3 tools/ishrah/exam_key_transport.py store-books    (workflow: env DB + BOOKS_DB; the same key into the books' obs_book_keys 'pex')
"""
import base64, hashlib, hmac, json, os, subprocess, sys
from cryptography.hazmat.primitives.asymmetric.x25519 import X25519PrivateKey, X25519PublicKey
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives import hashes, serialization

HERE = os.path.dirname(os.path.abspath(__file__))
WRAP = os.path.join(HERE, '..', '..', 'ishrah', 'exam', 'build', 'key.wrap.json')
LABEL = b'smra-permanent-exam-key-transport-v1'
RAW = serialization.Encoding.Raw, serialization.PublicFormat.Raw

def db():
    v = os.environ.get('DB', '')
    v = ''.join(ch for ch in v if ch not in '\r\n\t `"\'<>')
    if not v: sys.exit('DB secret missing')
    return v

def priv():
    return X25519PrivateKey.from_private_bytes(hmac.new(db().encode(), LABEL, hashlib.sha256).digest())

def kek(shared, eph_pub, pub):
    return HKDF(algorithm=hashes.SHA256(), length=32, salt=eph_pub + pub, info=LABEL).derive(shared)

def fingerprint(k):
    return hashlib.sha256(k).hexdigest()[:12]

def unwrap():
    w = json.load(open(WRAP)); p = priv(); pub = p.public_key().public_bytes(*RAW)
    if base64.b64decode(w['pub']) != pub: sys.exit('key.wrap.json was made for another transport key')
    eph_pub = base64.b64decode(w['eph'])
    return AESGCM(kek(p.exchange(X25519PublicKey.from_public_bytes(eph_pub)), eph_pub, pub)).decrypt(base64.b64decode(w['iv']), base64.b64decode(w['ct']), LABEL)

def put(url, sql, k):
    r = subprocess.run(['psql', url, '-v', 'ON_ERROR_STOP=1', '-q', '-v', 'k=' + k], input=sql, text=True, capture_output=True)
    if r.returncode: sys.exit('store failed: ' + (r.stderr or '').replace(k, '***')[:300])

cmd = sys.argv[1] if len(sys.argv) > 1 else ''
if cmd == 'pub':
    print('exam key transport public key: ' + base64.b64encode(priv().public_key().public_bytes(*RAW)).decode())
elif cmd == 'wrap':
    pub = base64.b64decode(sys.argv[2]); key = base64.b64decode(open(sys.argv[3]).read().strip())
    assert len(pub) == 32 and len(key) == 32
    eph = X25519PrivateKey.generate(); eph_pub = eph.public_key().public_bytes(*RAW)
    shared = eph.exchange(X25519PublicKey.from_public_bytes(pub))
    iv = os.urandom(12); ct = AESGCM(kek(shared, eph_pub, pub)).encrypt(iv, key, LABEL)
    json.dump({'v': 1, 'pub': base64.b64encode(pub).decode(), 'eph': base64.b64encode(eph_pub).decode(),
               'iv': base64.b64encode(iv).decode(), 'ct': base64.b64encode(ct).decode(), 'fp': fingerprint(key)}, open(WRAP, 'w'), indent=1)
    print('wrote', WRAP, 'key fingerprint', fingerprint(key))
elif cmd == 'store':
    if not os.path.exists(WRAP): print('no key.wrap.json: nothing to store'); sys.exit(0)
    key = unwrap(); k = base64.b64encode(key).decode()
    put(db(), "insert into public.exam_cfg (id, k) values (1, :'k') on conflict (id) do update set k = excluded.k where public.exam_cfg.k is distinct from excluded.k;", k)
    print('permanent exam key stored (fingerprint ' + fingerprint(key) + ')')
elif cmd == 'store-books':
    # owner, 12 Dec 2026: the exam is sold like the Master Review books, through their shared subscription system (book 'pex'); a device
    # approved there receives this same key from obs_check. env DB = SMRA database (derives the transport key), BOOKS_DB = books' database.
    bk = ''.join(ch for ch in os.environ.get('BOOKS_DB', '') if ch not in '\r\n\t `"\'<>')
    if not bk: print('BOOKS_DB missing: the exam key was not copied to the books\' system'); sys.exit(0)
    if not os.path.exists(WRAP): print('no key.wrap.json: nothing to store'); sys.exit(0)
    try:
        key = unwrap(); k = base64.b64encode(key).decode()
        put(bk, "insert into obs_book_keys (book, k) values ('pex', :'k') on conflict (book) do update set k = excluded.k where obs_book_keys.k is distinct from excluded.k;", k)
        print('permanent exam key stored in the books\' system (fingerprint ' + fingerprint(key) + ')')
    except BaseException as e:
        print('the exam key was not copied to the books\' system: %s' % (e if isinstance(e, SystemExit) else type(e).__name__))
elif cmd == 'sample':
    # owner, 12 Dec 2026: "the free app must have 50 questions for free". The plain bank never enters the repository, so the deploy
    # decrypts js/data.enc here (in the runner only) and writes the public preview js/data.sample.js: 50 real questions spread over the
    # subjects and papers, plus the list of subjects and papers (titles and counts, no questions) so the preview shows the whole bank,
    # locked. Any failure leaves the committed preview as it is.
    import gzip, re, zlib
    try:
        if not os.path.exists(WRAP): raise RuntimeError('no key.wrap.json')
        key = unwrap(); X = os.path.join(HERE, '..', '..', 'ishrah', 'exam')
        raw = open(os.path.join(X, 'js', 'data.enc'), 'rb').read()
        pt = AESGCM(key).decrypt(raw[:12], raw[12:], None)
        if pt[:2] == b'\x1f\x8b': pt = gzip.decompress(pt)
        data = json.loads(pt.decode('utf-8'))
        qs = [q for q in data.get('questions', []) if q.get('q') and q.get('o') and not q.get('b') and q.get('a') is not None]
        N = 50; subs = data.get('subjects') or []
        by = {}
        for q in qs: by.setdefault(q.get('s'), []).append(q)
        tot = sum(len(v) for v in by.values()) or 1
        want = {k: max(5, round(N * len(v) / tot)) for k, v in by.items()}
        while sum(want.values()) > N:
            k = max(want, key=lambda k: want[k]); want[k] -= 1
        while sum(want.values()) < N:
            k = max(by, key=lambda k: len(by[k]) / max(1, want[k])); want[k] += 1
        pick = []
        for k, v in by.items():
            good = [q for q in v if (q.get('e') or '').strip()] or v
            n = min(want[k], len(good)); step = max(1, len(good) // max(1, n))
            pick += good[::step][:n]
        # owner, 12 Dec 2026: "also some free exam in the exams area": whole papers free too. Of each group the first paper of at most
        # 120 questions (else the smallest), at most 2 papers; their questions join the preview.
        exl = data.get('exams', []); grp = data.get('groups') or []; free = []
        for gname in grp:
            xs = [x for x in exl if x.get('group') == gname and x.get('n')]
            if not xs or len(free) >= 2: continue
            fit = [x for x in xs if x['n'] <= 120]
            free.append((fit[0] if fit else min(xs, key=lambda x: x['n']))['id'])
        have = {q.get('g') for q in pick}
        for q in qs:
            if q.get('g') not in have and any(i in free for i in (q.get('x') or [])): pick.append(q); have.add(q.get('g'))
        pick.sort(key=lambda q: q.get('g', 0))
        exams = [{kk: x[kk] for kk in ('id', 'title', 'group', 'n') if kk in x} for x in exl]
        sample = {'sample': True, 'total': data.get('total') or len(data.get('questions', [])), 'questions': pick, 'subjects': subs,
                  'exams': exams, 'groups': grp, 'free': free}
        print('free papers: ' + ', '.join('%s (%d questions)' % (x.get('title'), x.get('n', 0)) for x in exl if x.get('id') in free))
        body = 'window.EXAM_SAMPLE=' + json.dumps(sample, ensure_ascii=False, separators=(',', ':')) + ';'
        open(os.path.join(X, 'js', 'data.sample.js'), 'w', encoding='utf-8').write(body)
        h = hashlib.sha256(body.encode()).hexdigest()[:10]; ix = os.path.join(X, 'index.html'); t = open(ix, encoding='utf-8').read()
        open(ix, 'w', encoding='utf-8').write(re.sub(r'js/data\.sample\.js\?v=[^"]*', 'js/data.sample.js?v=' + h, t))
        print('free preview written: %d questions (50 spread + the free papers), %d papers listed' % (len(pick), len(exams)))
    except BaseException as e:
        print('free preview not rewritten (%s); the committed one is used' % (e if isinstance(e, SystemExit) else type(e).__name__))
else:
    sys.exit(__doc__)
