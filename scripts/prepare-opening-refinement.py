"""Prepare complementary monogram layers and a unified floor; retain scene geometry."""
from pathlib import Path
import ast
import json
import cv2
import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public/assets/opening-v3'
OUT.mkdir(parents=True, exist_ok=True)
manifest_path = ROOT / 'src/components/opening/assets.json'
catalog = json.loads(manifest_path.read_text())

def save(name, image, source):
    path = OUT / (name + '.webp')
    image.save(path, lossless=True, method=6)
    catalog[name] = dict(file=path.name, src='/assets/opening-v3/'+path.name,
                         width=image.width, height=image.height,
                         bytes=path.stat().st_size, source=source)

def polygon(size, points, pad=0):
    mask = np.zeros(size, np.uint8)
    cv2.fillPoly(mask, [np.array(points, np.int32)], 255)
    if pad:
        mask = cv2.dilate(mask, np.ones((2*pad+1, 2*pad+1), np.uint8))
    return mask > 0

source = 'design/opening-refined-monogram/reference.png'
monogram = np.array(Image.open(ROOT / source).convert('RGBA'))
h, w = monogram.shape[:2]
_, labels, stats, _ = cv2.connectedComponentsWithStats(np.uint8(monogram[:,:,3] > 128), 8)
t_label = next(i for i,(x,y,cw,ch,area) in enumerate(stats)
               if 330 < x < 345 and 330 < y < 345 and area > 20000)
t_mask = cv2.dilate(np.uint8(labels == t_label), np.ones((13,13), np.uint8)) > 0
k_mask = polygon((h,w), [(482,777),(532,777),(566,812),(589,785),(633,663),
 (650,575),(610,566),(571,595),(572,623),(601,632),(603,658),(576,669),
 (548,650),(532,626),(528,592),(548,550),(586,527),(632,512),(698,511),
 (735,500),(755,505),(751,532),(732,554),(705,622),(688,662),(746,606),
 (810,549),(813,537),(786,540),(785,514),(803,500),(852,505),(876,492),
 (898,499),(905,520),(896,539),(867,541),(839,557),(713,673),(755,752),
 (795,821),(834,870),(868,890),(887,883),(884,868),(902,848),(927,854),
 (937,877),(931,906),(906,926),(866,935),(824,926),(788,906),(745,866),
 (698,797),(674,744),(651,702),(633,754),(626,784),(631,813),(665,814),
 (665,844),(638,854),(596,851),(566,859),(528,855),(500,840),(486,816)], 3)
feather_mask = polygon((h,w), [(832,889),(871,830),(891,765),(873,719),
 (867,674),(893,647),(891,599),(919,563),(906,511),(922,469),(914,447),
 (940,427),(971,438),(996,407),(1020,394),(1045,368),(1083,359),
 (1118,336),(1157,316),(1180,305),(1190,339),(1206,367),(1197,399),
 (1215,432),(1213,476),(1227,516),(1221,555),(1230,592),(1219,629),
 (1227,659),(1204,690),(1220,706),(1192,726),(1200,747),(1163,766),
 (1173,781),(1140,794),(1149,813),(1110,821),(1118,843),(1082,840),
 (1089,867),(1051,853),(1050,871),(1017,859),(1015,876),(982,865),
 (965,853),(945,850),(912,865),(867,895)], 4)
owner = np.zeros((h,w), np.uint8)
owner[feather_mask] = 3
owner[k_mask] = 2
# Catch the K's fine maroon terminals without assigning them to the wreath.
r,g,b = monogram[:,:,:3].astype(float).transpose(2,0,1)
yy,xx = np.indices((h,w))
ink = (r > g*1.8) & (r > b*1.4) & (monogram[:,:,3] > 64)
ink &= (xx > 450) & (xx < 950) & (yy > 480) & (yy < 950)
owner[cv2.dilate(ink.astype(np.uint8),np.ones((7,7),np.uint8)) > 0] = 2
# A short golden feather stem touches the K's lower terminal; it reveals with
# the feather, while the maroon stroke retains its original painted contour.
owner[(owner == 2) & (g > r*.45) & (b < g*.85)] = 3
# The thin circle passes behind the feather; retain its lower arc on the wreath.
arc = np.zeros((h,w),np.uint8)
cv2.polylines(arc,[np.array([(1118,750),(1106,781),(1090,818),(1068,859),(1040,897)],np.int32)],False,255,14)
owner[arc > 0] = 0
owner[(xx < 1060) & (yy < 394) & (owner == 3)] = 0
owner[t_mask] = 1
# Preserve the original layout box: pad the artwork, never resize page elements.
canvas_height = round(w*301/297)
top = (canvas_height-h)//2
layers = []
for index,name in enumerate(['wreath','letter-t','letter-k','feather']):
    rgba = monogram.copy()
    rgba[:,:,3] = np.where(owner == index,rgba[:,:,3],0)
    canvas = Image.new('RGBA',(w,canvas_height))
    canvas.paste(Image.fromarray(rgba),(0,top))
    save(name,canvas,source)
    layers.append(canvas)

# Clear embedded paper at floor level while protecting every painted subject.
scene = np.array(Image.open(ROOT/'public/assets/opening-v2/surroundings.webp').convert('RGBA'))
tree = ast.parse((ROOT/'scripts/opening_scene_art.py').read_text())
subjects = next(ast.literal_eval(n.value) for n in ast.walk(tree)
                if isinstance(n,ast.Assign) and any(isinstance(t,ast.Name) and t.id=='subjects' for t in n.targets))
protect = np.zeros(scene.shape[:2],bool)
for outline in subjects[:2]+subjects[5:]:
    protect |= polygon(scene.shape[:2],[(x,y-905) for x,y in outline],3)
yy = np.indices(scene.shape[:2])[0]
fade = np.clip((605-yy)/35,0,1)
fade[protect] = 1
scene[:,:,3] = np.uint8(np.rint(scene[:,:,3]*fade))
save('surroundings',Image.fromarray(scene),'public/assets/opening-v2/surroundings.webp')

source = 'design/opening-ground/reference.png'
wash = Image.open(ROOT/source).convert('RGBA').crop((0,381,2172,724))
wash = wash.resize((935,133),Image.Resampling.LANCZOS)
ground = Image.new('RGBA',(935,680))
ground.alpha_composite(wash,(0,547))
# Derive a shallow contact shadow from the unchanged couple's lower silhouette.
couple = Image.open(ROOT/'public/assets/opening-v2/wedding-couple.webp').convert('RGBA')
couple_height = 680*.622
scale = couple_height/couple.height
couple_left = (935-couple.width*scale)/2
couple_top = 680*(1-.031)-couple_height
shadows = Image.new('RGBA',ground.size)
for box in [(120,1395,337,1483),(670,1426,756,1469)]:
    x0,y0,x1,y1 = box
    silhouette = couple.getchannel('A').crop(box)
    # Project the sole horizontally onto the shared floor, with soft falloff.
    coverage = np.asarray(silhouette).max(axis=0)
    shadow_width = max(1,round((x1-x0)*scale))
    projection = Image.fromarray(np.tile(coverage,(9,1))).resize((shadow_width,5))
    for blur,opacity in [(4,.22),(1.2,.28)]:
        alpha = Image.new('L',ground.size)
        contact = projection.point(lambda value:round(value*opacity))
        x = round(couple_left+x0*scale)
        y = round(couple_top+y1*scale)-2
        alpha.paste(contact,(x,y))
        alpha = alpha.filter(ImageFilter.GaussianBlur(blur))
        shade = Image.new('RGBA',ground.size,(121,76,31,0))
        shade.putalpha(alpha)
        shadows = Image.alpha_composite(shadows,shade)
ground = Image.alpha_composite(ground,shadows)
save('ground',ground,source)
manifest_path.write_text(json.dumps(catalog,indent=2)+'\n')

# Review assets on the actual ivory rather than a misleading transparency grid.
review = ROOT/'design/opening-refinement'
review.mkdir(parents=True,exist_ok=True)
sheet = Image.new('RGBA',(w*4,canvas_height),'#fff2df')
for i,layer in enumerate(layers):
    sheet.alpha_composite(layer,(i*w,0))
sheet.resize((1200,round(canvas_height*1200/(w*4)))).convert('RGB').save(review/'monogram-layers.jpg')
preview = Image.new('RGBA',(935,680),'#fff2df')
preview.alpha_composite(ground)
preview.alpha_composite(Image.fromarray(scene))
resized_couple = couple.resize((round(couple.width*scale),round(couple_height)),Image.Resampling.LANCZOS)
preview.alpha_composite(resized_couple,(round(couple_left),round(couple_top)))
preview.convert('RGB').save(review/'scene-preview.jpg')
print('Prepared opening-v3 assets without changing the couple or layout.')
