"""把英雄立繪變成遊戲用的檔案：全身 art/full/<id>.webp、圓形大頭照 art/heads/<id>.webp
用法：python tools/hero_art.py <id> <原圖> <左> <上> <邊長> <框色>（左、上、邊長是大頭照在原圖的位置）"""
import sys
from PIL import Image, ImageDraw
hid, src, x, y, w, col = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:6]), sys.argv[6]
im = Image.open(src).convert('RGB')
assert im.width * 3 == im.height * 2, f'要直式 2:3，現在是 {im.size}'
im.resize((800, 1200), Image.LANCZOS).save(f'art/full/{hid}.webp', quality=84, method=6)
n = 768
h = im.crop((x, y, x + w, y + w)).resize((n, n), Image.LANCZOS)
m = Image.new('L', (n, n)); ImageDraw.Draw(m).ellipse((4, 4, n - 4, n - 4), fill=255)
h.putalpha(m); ImageDraw.Draw(h).ellipse((3, 3, n - 3, n - 3), outline=col, width=34)
h.resize((192, 192), Image.LANCZOS).save(f'art/heads/{hid}.webp', quality=88, method=6)
