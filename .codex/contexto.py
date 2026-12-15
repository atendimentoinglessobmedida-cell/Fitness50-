"""Recupera trechos locais por relevância lexical. Execute na raiz do Git."""
import math
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

def words(text):
    text = re.sub(r"([a-z])([A-Z])", r"\1 \2", text)
    return re.findall("[a-z0-9_]{2,}", unicodedata.normalize("NFKD", text.lower()).encode("ascii", "ignore").decode())

def search(query):
    terms = set(words(query))
    if not terms:
        return []
    hits = []
    files = subprocess.check_output(["git", "ls-files", "-z"]).decode().split("\0")
    for name in files:
        path = Path(name)
        if path.suffix.lower() not in {".md",".ts",".tsx",".js",".jsx",".mjs",".html",".css",".sql",".vue"}:
            continue
        if any(p.startswith(".") or p in {"dist","build","vendor","node_modules","coverage"} for p in path.parts):
            continue
        if re.search(r"secret|credential|private.key|\.min\.|backup|dump", name, re.I):
            continue
        if path.is_symlink() or not path.is_file() or path.stat().st_size > 4000000:
            continue
        lines = path.read_text(errors="replace").splitlines()
        for i in range(0,len(lines),14):
            block = "\n".join(lines[i:i+14])
            tokens = words(block)
            match = terms.intersection(tokens)
            if not match:
                continue
            score = 10*len(match)+len(terms.intersection(words(name)))+sum(math.log1p(tokens.count(t)) for t in match)
            safe = re.sub(r"(?im)^.*(?:password|senha|secret|api[_-]?key|bearer |access_token|private key|eyJ[\w-]+\.).*$","[omitido]",block)
            hits.append((score,name,i+1,safe[:850]))
    return [f"{name}:{line}\n{snippet}" for _,name,line,snippet in sorted(hits,reverse=True)[:4]]

if __name__ == "__main__":
    print(("\n\n".join(search(" ".join(sys.argv[1:]))) or "Sem correspondência. Tente o identificador no código.")[:3600])
