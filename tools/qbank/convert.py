#!/usr/bin/env python3
"""Turn the owner's question spreadsheet (.xlsx or .csv) into a QBank file ishrah/qbank/data/<exam>-<part>.json.
Usage: python3 tools/qbank/convert.py questions.xlsx usmle step1
Columns (header row, any order; case does not matter):
  id · system · subject · stem · question · A · B · C · D · E (… J) · answer (letter) · explanation · objective · topic · source · image
  optional why_A … why_E (why each choice is right or wrong).
System and subject may be the code (cvs, path) or the full name from js/intl-exams.js. Rows with a problem are listed, not guessed."""
import csv, json, re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
src = (ROOT / 'ishrah/js/intl-exams.js').read_text()
def table(name):
    m = re.search(name + r'\s*=\s*\[(.*?)\];', src, re.S)
    return re.findall(r"\['([\w-]+)',\s*'([^']+)'\]", m.group(1))
SYS, DISC = table('USMLE_SYS'), table('USMLE_DISC')
def code(v, tab):
    v = (v or '').strip().lower()
    for c, n in tab:
        if v in (c, n.lower()) or (v and v in n.lower()): return c
    return None
def rows(path):
    if path.suffix.lower() == '.csv':
        with open(path, newline='', encoding='utf-8-sig') as f: yield from csv.DictReader(f)
    else:
        import openpyxl
        ws = openpyxl.load_workbook(path, read_only=True, data_only=True).active
        it = ws.iter_rows(values_only=True); head = [str(h or '').strip() for h in next(it)]
        for r in it: yield {head[i]: ('' if v is None else str(v)) for i, v in enumerate(r) if i < len(head)}
def main(path, exam, part):
    out, bad = [], []
    for n, r in enumerate(rows(pathlib.Path(path)), start=2):
        r = {k.strip().lower(): (v or '').strip() for k, v in r.items() if k}
        ch = [r[c] for c in 'abcdefghij' if r.get(c)]
        ans = r.get('answer', '').upper()[:1]
        s, d = code(r.get('system'), SYS), code(r.get('subject'), DISC)
        why = [r.get('why_' + c, '') for c in 'abcdefghij'[:len(ch)]]
        prob = [p for p, ok in (('stem', r.get('stem')), ('2+ choices', len(ch) >= 2), ('answer letter', ans and ord(ans) - 65 < len(ch)), ('system', s), ('subject', d)) if not ok]
        if prob: bad.append(f'row {n}: missing or unknown ' + ', '.join(prob)); continue
        q = {'id': r.get('id') or f'{exam}-{part}-{n - 1:05d}', 'sys': s, 'disc': d, 'stem': r['stem'], 'ask': r.get('question', ''),
             'ch': ch, 'a': ord(ans) - 65, 'exp': r.get('explanation', ''), 'obj': r.get('objective', ''), 'topic': r.get('topic', ''),
             'src': r.get('source', ''), 'img': r.get('image', '')}
        if any(why): q['why'] = why
        out.append(q)
    dst = ROOT / f'ishrah/qbank/data/{exam}-{part}.json'
    dst.write_text(json.dumps(out, ensure_ascii=False, indent=0))
    print(f'{len(out)} questions → {dst.relative_to(ROOT)}' + (f'; {len(bad)} rows refused:' if bad else ''))
    for b in bad: print('  ' + b)
if __name__ == '__main__':
    if len(sys.argv) != 4: sys.exit(__doc__)
    main(*sys.argv[1:])
