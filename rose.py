import re
from pathlib import Path

s = Path("original_rose.html").read_text(encoding="utf-8-sig")
missing = []

def sub(pattern, new):
    global s
    s, count = re.subn(pattern, lambda m: new, s)
    if not count:
        missing.append(pattern)

for name in "Bengali Marathi Kannada Telugu Odia Assamese Malayalam Tamil Gujarati Urdu Nepali".split():
    sub(r'\[\s*"%s",\s*"[^"]*",?\s*\],?' % name, "")

extra = '''
["Sindhi", "مان توسان پيار ڪريان ٿو"]);
const HARYANVI = "";
if (HARYANVI) languages.push(["Haryanvi", HARYANVI]);
const N = languages.length;
const EN = languages.findIndex((l) => l[0] === "English");
const HI = (9428 * 37) % N;'''

array = re.search(r'const languages\s*=\s*\[.*?\n\s*\];', s, re.S)
if array:
    s = s[:array.end()] + "\nlanguages.push(" + extra.lstrip() + s[array.end():]
else:
    missing.append("languages list")

sub(r'mod\(index\s*\*\s*37\.\s*,\s*143\.\)', 'mod(index*37.,${N}.)')
sub(r'if\s*\(id\s*==\s*59\.\)\s*id\s*=\s*132\.;\s*else\s+if\s*\(id\s*==\s*132\.\)\s*id\s*=\s*59\.;',
    'if(id==${HI}.)id=${EN}.;else if(id==${EN}.)id=${HI}.;')
sub(r'id\s*==\s*132\.\s*&&', 'id==${EN}.&&')
sub(r'id\s*===\s*59\)\s*id\s*=\s*132;', 'id === HI) id = EN;')
sub(r'id\s*===\s*132\)\s*id\s*=\s*59;', 'id === EN) id = HI;')
sub(r'%\s*143;', '% N;')
sub(r'!==\s*143\b', '!== N')
sub(r'"in 143 languages\."', '`in ${N} languages.`')
s = s.replace("143 languages", "many languages")
s = s.replace("</style>", "img{visibility:hidden}\n</style>", 1)

if missing:
    print("Not found:", *missing, sep="\n")
else:
    Path("rose.html").write_text(s, encoding="utf-8")
    print("Done")