"""Extract only approved Page 4 pixels; preserve overlapping doorway artwork."""
from pathlib import Path
import json
import cv2
import numpy as np
from PIL import Image, ImageDraw

ROOT=Path(__file__).resolve().parent.parent
SOURCE=ROOT/'design/receptions/reference.png'
OUT=ROOT/'public/assets/receptions';OUT.mkdir(parents=True,exist_ok=True)
COMPONENT=ROOT/'src/components/receptions';COMPONENT.mkdir(parents=True,exist_ok=True)
original=np.array(Image.open(SOURCE).convert('RGB'))
catalog={}

def polygon(size,points,soft=0):
    matte=np.zeros(size,np.uint8)
    cv2.fillPoly(matte,[np.array(points,np.int32)],255)
    return cv2.GaussianBlur(matte,(0,0),soft).astype(float)/255 if soft else matte.astype(float)/255

def export(name,box,alpha=None):
    x,y,w,h=box;rgb=original[y:y+h,x:x+w].copy()
    if alpha is None:alpha=np.ones((h,w))
    Image.fromarray(np.dstack([rgb,np.uint8(np.clip(alpha,0,1)*255)])).save(OUT/(name+'.webp'),lossless=True,method=6)
    catalog[name]={'file':name+'.webp','width':w,'height':h,'sourceBox':list(box)}

def maroon(box):
    x,y,w,h=box;r,g,b=np.moveaxis(original[y:y+h,x:x+w].astype(float),2,0)
    return np.clip((r-g-35)/30,0,1)*np.clip((160-g)/40,0,1)

def gold(box,pale=False):
    x,y,w,h=box;r,g,b=np.moveaxis(original[y:y+h,x:x+w].astype(float),2,0)
    return np.clip((r-g-(8 if pale else 25))/25,0,1)*np.clip((g-b-30)/25,0,1)*np.clip(((240 if pale else 195)-g)/35,0,1)

def coloured(box):
    x,y,w,h=box;r,g,b=np.moveaxis(original[y:y+h,x:x+w].astype(float),2,0)
    return np.clip(np.maximum.reduce([(220-r)/30,(178-g)/30,(110-b)/30,(g-r)/20,(r-g-53)/25]),0,1)

box=(0,0,451,441)
alpha=gold(box,True)
# This region contains the lotus and the faded mandala, but no heading strokes.
alpha=np.maximum(alpha,coloured(box))*polygon((441,451),[(0,0),(451,0),(430,60),(362,123),(270,189),(222,323),(0,441)],2)
alpha*=1-maroon(box)
flowers=polygon((441,451),[(0,52),(12,39),(26,49),(30,70),(51,48),(65,56),(73,77),(94,85),(106,108),(99,133),(75,148),(48,145),(36,160),(58,172),(67,194),(46,212),(21,215),(14,240),(0,237)],1)
alpha=np.maximum(alpha,flowers)
export('mandala-lotus',box,alpha)
for name,box in {'parrot-top':(812,29,136,139),'parrot-lower':(27,935,122,122)}.items():
    matte=coloured(box)
    if name=='parrot-lower':matte*=polygon((122,122),[(0,0),(35,10),(66,29),(98,0),(110,9),(112,39),(122,49),(118,65),(100,67),(75,87),(49,107),(12,122),(0,117),(13,96),(26,83),(18,57),(0,21)])
    if name=='parrot-lower':lower_parrot_mask=matte.copy()
    export(name,box,matte)
for name,box in {
    'kolam-top':(884,119,140,313),'kolam-lower':(863,940,161,302),
    'heading-swash':(378,353,268,33),
    'calendar':(130,727,46,51),'clock':(129,811,47,46),'pin':(134,877,37,47),
}.items():export(name,box,maroon(box))
for name,box in {
    'lotus-top':(437,62,153,68),'divider-wide':(170,405,686,33),
    'divider-house':(375,533,268,37),'turban':(247,548,98,73),
    'bride-flower':(702,550,106,69),'divider-host':(158,687,266,25),
    'divider-vertical':(495,593,40,373),
}.items():export(name,box,gold(box))

# Keep the door, marigolds, jasmine, brass vase, foliage and flowers in their
# original coordinate system. Only empty paper is keyed out, never recoloured.
box=(0,1008,1024,528);h,w=528,1024
alpha=coloured(box)
door=polygon((h,w),[(325,5),(347,23),(654,23),(680,3),(702,22),(704,409),(751,440),(754,474),(270,474),(268,442),(311,417),(310,33)],2)
white_lotus=polygon((h,w),[(865,372),(877,346),(894,343),(899,311),(914,326),(931,309),(950,336),(967,299),(982,308),(986,340),(1008,353),(1024,347),(1024,528),(859,528),(834,473),(841,441),(827,422),(850,414)],2)
vase=polygon((h,w),[(17,365),(0,328),(21,324),(27,314),(50,327),(68,313),(86,328),(113,320),(127,334),(147,327),(176,349),(177,370),(146,405),(163,448),(171,498),(154,527),(31,527),(22,491),(29,450),(46,414)],2)
alpha=np.maximum.reduce([alpha,door,white_lotus,vase])
alpha[:49,27:149]*=1-lower_parrot_mask[73:122,:]
alpha[:260,835:]=0  # The right-edge kolam is rendered as a separate ornament.
# The illustrated floor spans the whole viewport: blend in its top boundary,
# then keep the complete kalash and colourful floor kolam at the bottom edge.
yy,xx=np.mgrid[:h,:w]
floor_alpha=np.clip((yy-430)/45,0,1)*np.clip(np.minimum(xx,w-1-xx)/65,0,1)
alpha=np.maximum(alpha,floor_alpha)

def separate(name,source_box,mask):
    x,y,cw,ch=source_box;rx=x-box[0];ry=y-box[1]
    part=alpha[ry:ry+ch,rx:rx+cw].copy()*mask
    export(name,source_box,part)
    alpha[ry:ry+ch,rx:rx+cw]*=1-mask

# Small, source-shaped independent layers allow restrained leaf and jasmine
# movement while the original doors and overlapping decorations stay together.
leaf_box=(0,1035,305,304)
leaf_mask=polygon((304,305),[(0,0),(219,0),(226,38),(192,93),(144,133),(217,140),(270,167),(305,213),(300,245),(236,239),(166,210),(127,201),(175,252),(197,292),(180,304),(130,285),(58,269),(0,304)])
separate('banana-left',leaf_box,leaf_mask)
for name,source_box,points in [
    ('jasmine-left',(314,1038,39,384),[(7,0),(31,0),(37,25),(28,78),(30,150),(26,229),(28,305),(36,355),(28,384),(5,384),(0,345),(6,267),(2,192),(4,102),(0,42)]),
    ('jasmine-right',(672,1038,40,384),[(7,0),(30,0),(38,40),(32,116),(35,193),(30,270),(39,343),(32,384),(7,384),(0,349),(6,280),(4,204),(8,129),(2,45)]),
]:separate(name,source_box,polygon((source_box[3],source_box[2]),points))
kolam_box=(380,1467,264,69)
kolam_mask=coloured(kolam_box)
# The kalash remains attached to the doorway; only the surrounding floor art
# reveals separately. Hard ownership avoids duplicate source pixels.
ellipse=np.zeros((69,264),np.uint8)
cv2.ellipse(ellipse,(132,61),(138,61),0,0,360,1,-1)
kolam_mask*=ellipse
kolam_mask[0:40,103:171]=0
kolam_mask=(kolam_mask>.8).astype(float)
separate('floor-kolam',kolam_box,kolam_mask)
export('doorway',box,alpha)
export('paper',(25,475,100,100))

(COMPONENT/'assets.json').write_text(json.dumps(catalog,indent=2)+'\n',encoding='utf-8')
review=Image.new('RGB',(1000,1750),'#fff0cd');draw=ImageDraw.Draw(review)
for i,(name,asset)in enumerate(catalog.items()):
    x=i%4*250;y=i//4*250
    art=Image.open(OUT/asset['file']).convert('RGBA');art.thumbnail((238,213))
    review.paste(art,(x+(240-art.width)//2,y+27),art);draw.text((x+8,y+6),name,fill='#800d19')
review.save(ROOT/'design/receptions/extracted-assets.jpg',quality=95)
print(f'Extracted {len(catalog)} source assets, {sum(p.stat().st_size for p in OUT.glob("*.webp"))/1024:.0f} KiB.')
