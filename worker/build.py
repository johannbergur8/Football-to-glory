"""Bundle public game files with the shop handler."""
import json
from pathlib import Path

project = Path(__file__).resolve().parents[1]
public = project / "dist"
mime = {".html": "text/html", ".css": "text/css", ".js": "text/javascript"}
assets = {}
for path in sorted(public.iterdir()):
    if path.is_file() and path.suffix in mime:
        assets["/" + path.name] = [mime[path.suffix], path.read_text(encoding="utf-8")]

handler = (project / "worker/shop.mjs").read_text(encoding="utf-8")
output = project / "server/index.js"
output.parent.mkdir(exist_ok=True)
output.write_text("const assets=" + json.dumps(assets, ensure_ascii=False) + ";\n" + handler,
                  encoding="utf-8")
