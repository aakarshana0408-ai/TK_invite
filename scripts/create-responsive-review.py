"""Build a review gallery from the current responsive browser captures."""
from pathlib import Path
from PIL import Image, ImageDraw
import shutil

ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/'design/responsive-website'
(OUT/'screens').mkdir(parents=True,exist_ok=True)
SIZES=[(360,640),(375,667),(390,844),(393,852),(412,915),(430,932)]
PAGES=['welcome','invitation','wedding','receptions','save-the-date','venue','with-love']
sheet=Image.new('RGB',(7*190,6*475),'#fff5e4')
draw=ImageDraw.Draw(sheet)
html=['<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Responsive wedding invitation review</title><style>body{background:#fff5e4;color:#263b23;font:18px Georgia;margin:24px}section{display:flex;gap:12px;overflow:auto;margin-bottom:32px}figure{margin:0;flex:none}img{width:180px;height:auto;display:block}h1,h2{font-weight:400}a{color:#771b20}</style><h1>Responsive wedding invitation</h1><p>Live HTML layouts and individually animated original illustrations. Still captures use reduced motion. Browser checks cover desktop Chromium, Android Chromium and iPhone WebKit, including animation, rapid navigation, enlarged text and interactive components.</p><p><a href="1440-welcome.png">Desktop opening</a> &middot; <a href="1440-invitation.png">Desktop families</a> &middot; <a href="../architecture-audit/production-assets.jpg">Source artwork and composite review</a></p>']
for row,(w,h) in enumerate(SIZES):
 html.append(f'<h2>{w} &times; {h}</h2><section>')
 for col,page in enumerate(PAGES):
  source=OUT/f'{w}-{page}.png'
  target=OUT/'screens'/source.name
  shutil.copyfile(source,target)
  thumb=Image.open(source).convert('RGB');thumb.thumbnail((180,435))
  sheet.paste(thumb,(col*190+5,row*475+28))
  draw.text((col*190+5,row*475+5),f'{w}x{h} {page}',fill='#263b23')
  html.append(f'<figure><a href="screens/{target.name}"><img src="screens/{target.name}" alt="{page} at {w} by {h}"></a><figcaption>{page}</figcaption></figure>')
 html.append('</section>')
html.append('</html>')
sheet.save(OUT/'all-screens.jpg',quality=94)
(OUT/'review.html').write_text('\n'.join(html),encoding='utf8')
print('Created responsive review gallery with 42 mobile screens.')
