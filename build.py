"""将当前源码和场景图片打包成可离线运行的单个网页。"""
from pathlib import Path
from base64 import b64encode
import re

root = Path(__file__).resolve().parent
html = (root / "index.html").read_text(encoding="utf-8")
css = (root / "style.css").read_text(encoding="utf-8")
js = (root / "game.js").read_text(encoding="utf-8")
for image in (root / "assets").glob("*.webp"):
    encoded = b64encode(image.read_bytes()).decode("ascii")
    js = js.replace("assets/" + image.name, "data:image/webp;base64," + encoded)
html = re.sub(r'<link[^>]*href="style.css"[^>]*>', lambda _: "<style>" + css + "</style>", html)
html = html.replace('<script src="game.js"></script>', "<script>" + js + "</script>")
output = root / "Winter-Ball-Stories.html"
output.write_text(html, encoding="utf-8")
print(output)
