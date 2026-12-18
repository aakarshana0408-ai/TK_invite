"""Split the approved TK artwork and replace only the old central scene subjects."""
from pathlib import Path
import ast
import json
import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public/assets/opening-v2'
OUT.mkdir(parents=True, exist_ok=True)
catalog = {}

def save(name, image, source):
    path = OUT / (name + '.webp')
    image.save(path, lossless=True, method=6)
    catalog[name] = dict(file=path.name, width=image.width, height=image.height,
                         bytes=path.stat().st_size, source=source)

def polygon(size, points, pad=0):
    mask = np.zeros(size, np.uint8)
    cv2.fillPoly(mask, [np.array(points, np.int32)], 255)
    if pad:
        mask = cv2.dilate(mask, np.ones((2*pad+1, 2*pad+1), np.uint8))
    return mask > 0

source = 'design/opening-tk/reference.png'
monogram = np.array(Image.open(ROOT / source).convert('RGBA'))
h, w = monogram.shape[:2]
# T is a separate connected painted component, including its metallic outline.
_, labels, stats, _ = cv2.connectedComponentsWithStats(np.uint8(monogram[:, :, 3] > 128), 8)
t_label = next(i for i, (x, y, cw, ch, area) in enumerate(stats)
               if 280 < x < 300 and 270 < y < 290 and 500 < cw < 510 and area > 60000)
t_mask = cv2.dilate(np.uint8(labels == t_label), np.ones((17, 17), np.uint8)) > 0
# Precise complementary masks keep original source pixels at every junction.
k_mask = polygon((h, w), [(381,817),(395,796),(440,777),(515,767),(586,780),
 (615,728),(641,664),(656,615),(653,577),(617,598),(602,628),(613,653),
 (609,677),(584,686),(561,676),(541,653),(534,617),(550,582),(590,546),
 (643,523),(695,507),(780,500),(797,510),(788,531),(766,542),(742,583),
 (718,649),(715,674),(817,574),(845,540),(834,533),(840,511),(890,503),
 (927,500),(937,515),(915,532),(892,544),(862,571),(808,625),(754,674),
 (737,697),(791,772),(843,844),(896,881),(929,893),(956,891),(965,872),
 (968,853),(988,848),(1007,859),(1014,885),(1004,912),(983,933),(952,944),
 (909,946),(860,926),(809,894),(753,862),(706,831),(657,813),(616,844),
 (582,869),(532,893),(480,916),(438,918),(409,912),(390,895),(380,872)], 5)
feather_mask = polygon((h, w), [(945,463),(970,409),(1000,369),(1038,329),
 (1090,302),(1140,286),(1180,270),(1218,262),(1231,273),(1237,295),
 (1247,311),(1244,336),(1254,354),(1250,380),(1265,410),(1260,440),
 (1275,471),(1267,506),(1268,534),(1253,571),(1234,608),(1218,641),
 (1192,676),(1160,714),(1129,746),(1100,780),(1069,803),(1025,824),
 (978,844),(932,859),(904,864),(859,858),(845,847),(857,803),(880,746),
 (881,700),(900,642),(922,598),(936,540)], 10)
owner = np.zeros((h, w), np.uint8)
owner[feather_mask] = 3
owner[k_mask] = 2
owner[t_mask] = 1
# Fine golden K flourishes sit outside the broad stroke envelope. They are
# isolated painted components inside the ring, not botanical decoration.
_, remnants, boxes, _ = cv2.connectedComponentsWithStats(
    np.uint8((owner == 0) & (monogram[:, :, 3] > 128)), 8)
for label, (x, y, cw, ch, area) in enumerate(boxes[1:], 1):
    if area > 30 and x > 350 and y > 450 and y + ch < 1000:
        edge = cv2.dilate(np.uint8(remnants == label), np.ones((17,17), np.uint8)) > 0
        owner[edge & (owner == 0)] = 2
# The original monogram's box is 297:301. Pad rather than change page geometry.
canvas_height = round(w * 301 / 297)
top = (canvas_height - h) // 2
for index, name in enumerate(['wreath', 'letter-t', 'letter-k', 'feather']):
    rgba = monogram.copy()
    rgba[:, :, 3] = np.where(owner == index, rgba[:, :, 3], 0)
    canvas = Image.new('RGBA', (w, canvas_height))
    canvas.paste(Image.fromarray(rgba), (0, top))
    save(name, canvas, source)

source = 'design/opening-couple/reference.png'
couple = Image.open(ROOT / source).convert('RGBA')
box = couple.getchannel('A').point(lambda v: 255 if v > 15 else 0).getbbox()
save('wedding-couple', couple.crop(box), source)

# Keep the temple, peacock, elephant, flowers and all foliage source-identical.
scene = np.array(Image.open(ROOT / 'public/assets/invitation/opening-scene.webp').convert('RGBA'))
tree = ast.parse((ROOT / 'scripts/opening_scene_art.py').read_text())
subjects = next(ast.literal_eval(n.value) for n in ast.walk(tree)
                if isinstance(n, ast.Assign) and any(isinstance(t, ast.Name) and t.id == 'subjects' for t in n.targets))
remove = polygon(scene.shape[:2], [(295,230),(650,230),(650,680),(295,680)])
protect = np.zeros_like(remove)
for outline in subjects[:2] + subjects[5:]:
    protect |= polygon(scene.shape[:2], [(x,y-905) for x,y in outline], 3)
# Dissolve surrounding empty floor as well, avoiding a cut-out silhouette in
# its embedded cream paper. All surrounding illustrated subjects are protected.
expanded = cv2.dilate(np.uint8(remove), np.ones((61,61), np.uint8))
soft = cv2.GaussianBlur(expanded.astype(float), (0,0), 12)
clear = np.maximum(remove.astype(float), soft)
clear[protect] = 0
scene[:,:,3] = np.uint8(np.rint(scene[:,:,3] * (1-clear)))
save('surroundings', Image.fromarray(scene), 'public/assets/invitation/opening-scene.webp')

(ROOT / 'src/components/opening/assets.json').write_text(json.dumps(catalog, indent=2)+'\n')
print(json.dumps(catalog, indent=2))
