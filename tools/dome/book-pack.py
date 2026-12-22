# 魔法の本の30コマ（<作業フォルダ>/<es|en>/000.png〜029.png、800×640）を、アプリ用の1枚（5×6・1コマ 520×400）と、閉じた本の小さい絵（-s）にまとめる
#   python book-pack.py <作業フォルダ> vocab/img/book es en
import os, sys
from PIL import Image
SRC, OUT, KEYS = sys.argv[1], sys.argv[2], sys.argv[3:]
os.makedirs(OUT, exist_ok=True)
BOX = (88, 80, 712, 560)
for k in KEYS:
    im = [Image.open(f'{SRC}/{k}/{i:03d}.png').convert('RGBA') for i in range(30)]
    for i, a in enumerate(im):
        b = a.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
        if not b: print('空のコマ', k, i)
        elif b[0] < BOX[0] or b[1] < BOX[1] or b[2] > BOX[2] or b[3] > BOX[3]: print('はみ出し', k, i, b)
    im = [a.crop(BOX).resize((520, 400), Image.LANCZOS) for a in im]
    S = Image.new('RGBA', (2600, 2400))
    for i, a in enumerate(im): S.paste(a, (i % 5 * 520, i // 5 * 400))
    S.save(f'{OUT}/{k}.webp', quality=76, method=6)
    print(k, os.path.getsize(f'{OUT}/{k}.webp') // 1024, 'KB')
