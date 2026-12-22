# 書き出した60コマ（<作業フォルダ>/<名前>/000.png〜059.png）を、アプリ用の1枚（10×6・1コマ 360×412）と、小さい絵（-s）にまとめる
#   python pack.py <作業フォルダ> <出力フォルダ> [名前 …]
import os, sys, math
from PIL import Image, ImageDraw, ImageFilter
SRC, OUT, KEYS = sys.argv[1], sys.argv[2], sys.argv[3:] or 'orange house street tower mill aqueduct sea church'.split()
R, CY, BOX = .347, .464, (60, 44, 420, 456)
def shine(n):   # ガラスのつや（回っても動かないので、あとから重ねる）
    k = 4; S = n * k; a = Image.new('L', (S, S)); d = ImageDraw.Draw(a); cx, cy, r = .5 * S, CY * S, R * S
    def arc(rr, a0, a1, w):
        for i in range(61):
            t = math.radians(a0 + (a1 - a0) * i / 60); q = w * S * (math.sin(math.pi * i / 60) ** .6 + .05) / 2
            x, y = cx + math.cos(t) * rr * r, cy + math.sin(t) * rr * r; d.ellipse([x - q, y - q, x + q, y + q], fill=190)
    arc(.85, 198, 246, .026); arc(.85, 254, 260, .022); arc(.88, 28, 52, .013)
    a = a.resize((n, n), Image.LANCZOS).filter(ImageFilter.GaussianBlur(n / 400)); w = Image.new('RGBA', (n, n), (255, 255, 255, 0)); w.putalpha(a); return w
sh = shine(480)
for k in KEYS:
    im = [Image.alpha_composite(Image.open(f'{SRC}/{k}/{i:03d}.png').convert('RGBA'), sh).crop(BOX) for i in range(60)]
    S = Image.new('RGBA', (3600, 2472))
    for i, a in enumerate(im): S.paste(a, (i % 10 * 360, i // 10 * 412))
    S.save(f'{OUT}/{k}.webp', quality=76, method=6); im[0].resize((180, 206), Image.LANCZOS).save(f'{OUT}/{k}-s.webp', quality=84, method=6)
    print(k, os.path.getsize(f'{OUT}/{k}.webp') // 1024, 'KB', os.path.getsize(f'{OUT}/{k}-s.webp') // 1024, 'KB')
