from pathlib import Path

p = Path("build.py")
t = p.read_text(encoding="utf8")
t = t.replace(r"\n  \[", r"\n\s*\[")
t = t.replace("def sub(a,b):", r"""s=re.sub(r'\n\s*\];\s*\n\s*</script>','\n];\n</script>',s,count=1)
s=re.sub(r'[ \t]*</style>','  </style>',s)
def sub(a,b):""", 1)
p.write_text(t, encoding="utf8")
print("Fixed")