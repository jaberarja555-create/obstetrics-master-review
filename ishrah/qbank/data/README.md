# Question files

Questions come only from the owner's own resources. Nothing here is written by Claude.

- `<exam>-<part>.json` (for example `usmle-step1.json`) is loaded by `/qbank/?x=usmle&p=step1`.
- Files in this folder are ignored by git. Paid banks will be encrypted (as in `exam/`) before launch.
- To check a file without publishing it, use QBank → More → Settings → «Load a question file».
- To make a file from a spreadsheet: `python3 tools/qbank/convert.py questions.xlsx usmle step1` (columns below).

One question:

```json
{"id": "s1-0001", "sys": "cvs", "disc": "path",
 "stem": "A 54-year-old man …", "ask": "Which of the following is the most likely diagnosis?",
 "ch": ["…", "…", "…", "…", "…"], "a": 2,
 "exp": "<p>Explanation …</p>", "why": ["why A is wrong", "…", "", "…", "…"],
 "obj": "Educational objective …", "topic": "…", "src": "where the question came from", "img": ""}
```

`a` is the right choice (0 = A; a letter such as "C" also works). System and subject codes are in `js/intl-exams.js`.
