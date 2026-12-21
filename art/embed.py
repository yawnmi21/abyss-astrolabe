# 把 art/ 底下的 SVG 內嵌進 index.html（/*ART-BEGIN*/ 與 /*ART-END*/ 之間），讓遊戲維持單檔可用
# 用法：python art/embed.py
import json, pathlib, re
root = pathlib.Path(__file__).resolve().parent
man = json.loads((root / 'manifest.json').read_text(encoding='utf-8'))
art = {g: {i: re.sub(r'\s+', ' ', (root / g / f'{i}.svg').read_text(encoding='utf-8')).strip() for i in ids} for g, ids in man.items()}
block = '/*ART-BEGIN*/const ART=' + json.dumps(art, ensure_ascii=False) + ';/*ART-END*/'
html = root.parent / 'index.html'
s = html.read_text(encoding='utf-8')
s, n = re.subn(r'/\*ART-BEGIN\*/.*?/\*ART-END\*/', lambda m: block, s, flags=re.S)
assert n == 1, 'index.html 缺少 ART 標記'
html.write_text(s, encoding='utf-8')
print('embedded', sum(len(v) for v in art.values()), 'icons,', len(block) // 1024, 'KB')
