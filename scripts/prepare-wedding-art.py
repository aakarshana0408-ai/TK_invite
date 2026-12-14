"""Extract Page 3 artwork from its approved reference; no generated pixels."""
from pathlib import Path
import json
import cv2
import numpy as np
from PIL import Image, ImageDraw

ROOT=Path(__file__).resolve().parent.parent
SOURCE=ROOT/'design/wedding/reference.png'
OUT=ROOT/'public/assets/wedding';OUT.mkdir(parents=True,exist_ok=True)
COMPONENT=ROOT/'src/components/wedding';COMPONENT.mkdir(parents=True,exist_ok=True)
original=np.array(Image.open(SOURCE).convert('RGB'))
catalog={}

def polygon(size,points,soft=5):
    matte=np.zeros(size[:2],np.uint8)
    cv2.fillPoly(matte,[np.array(points,np.int32)],255)
    return cv2.GaussianBlur(matte,(0,0),soft).astype(float)/255 if soft else matte.astype(float)/255

def export(name,box,alpha=None):
    x,y,w,h=box;rgb=original[y:y+h,x:x+w].copy()
    if alpha is None:alpha=np.ones((h,w))
    image=Image.fromarray(np.dstack([rgb,np.uint8(np.clip(alpha,0,1)*255)]))
    filename=name+'.webp';image.save(OUT/filename,lossless=True,method=6)
    catalog[name]={'file':filename,'width':w,'height':h,'sourceBox':list(box)}

def gold(box):
    x,y,w,h=box;rgb=original[y:y+h,x:x+w].astype(float);r,g,b=rgb[:,:,0],rgb[:,:,1],rgb[:,:,2]
    return np.clip((175-g)/35,0,1)*np.clip((g-b-25)/35,0,1)*np.clip((r-g-15)/30,0,1)

def maroon(box):
    x,y,w,h=box;rgb=original[y:y+h,x:x+w].astype(float);r,g,b=rgb[:,:,0],rgb[:,:,1],rgb[:,:,2]
    return np.clip((r-g-25)/35,0,1)*np.clip((150-g)/35,0,1)*np.clip((r-b-20)/30,0,1)

def decorative_ink(box):
    """Keep coloured leaves, brass and lotus; discard surrounding cream paper.

    Pale jasmine is protected by local source-shaped mattes below instead of
    being keyed out with the similarly light paper.
    """
    x,y,w,h=box;rgb=original[y:y+h,x:x+w].astype(float);r,g,b=rgb[:,:,0],rgb[:,:,1],rgb[:,:,2]
    strength=np.maximum.reduce([(232-r)/20,(190-g)/25,(125-b)/25,(g-r+2)/20,(r-g-35)/20])
    return np.clip(strength,0,1)

# Original signature lettering, including every swash and descending stroke.
box=(214,404,608,210);alpha=maroon(box)
alpha[180:,260:340]=0  # The separate source word "of" starts below this heading.
export('our-wedding',box,alpha)

# Complete foliage / jasmine / chain / lamp groups retain their overlaps.
box=(20,5,295,329)
alpha=polygon((329,295),[(35,0),(248,0),(293,32),(293,109),(247,134),(192,146),(191,215),(182,272),(177,320),(90,328),(8,328),(0,262),(9,150),(12,65)],4)
flowers=polygon((329,295),[(57,0),(100,0),(107,55),(99,105),(94,151),(88,197),(80,225),(63,249),(45,281),(15,281),(17,232),(34,174),(42,111),(48,51)],3)
small_flowers=polygon((329,295),[(127,56),(152,64),(165,98),(157,145),(137,152),(126,127),(132,92)],3)
alpha*=np.maximum(decorative_ink(box),np.maximum(flowers,small_flowers))
alpha[:65,:52]=0  # The border ornament is rendered separately.
export('canopy-left',box,alpha)
box=(709,5,295,329)
alpha=np.fliplr(alpha);export('canopy-right',box,alpha)

# Temple and Ganesha share the same source coordinates, so their layers align.
temple_box=(234,18,552,268);tx,ty,tw,th=temple_box
yy,xx=np.mgrid[0:th,0:tw]
alpha=polygon((th,tw),[(276,0),(300,25),(415,34),(430,87),(445,107),(462,146),(500,177),(510,211),(552,267),(0,267),(42,211),(52,177),(90,146),(107,107),(122,87),(137,34),(252,25)],4)
alpha*=np.clip((th-yy)/30,0,1)
ganesha_box=(386,140,250,117);gx,gy,gw,gh=ganesha_box
ganesha_alpha=gold(ganesha_box)
alpha[gy-ty:gy-ty+gh,gx-tx:gx-tx+gw]*=1-ganesha_alpha
export('temple',temple_box,alpha)
export('ganesha',ganesha_box,ganesha_alpha)

# The portraits already have a soft painted fade. Feather their empty-paper
# perimeter without changing the original facial features or jewellery.
box=(10,360,215,560);h,w=560,215
alpha=polygon((h,w),[(20,28),(80,0),(146,9),(185,63),(193,135),(193,225),(210,261),(214,361),(190,448),(143,523),(94,552),(13,522),(0,431),(0,82)],9)
yy,xx=np.mgrid[0:h,0:w]
alpha*=np.clip((h-yy)/80,0,1)
ink=maroon(box);alpha*=1-ink
export('shiva',box,alpha)
box=(785,395,229,540);h,w=540,229
alpha=polygon((h,w),[(109,0),(179,12),(221,50),(229,146),(229,401),(208,480),(125,529),(65,517),(12,441),(0,316),(23,219),(30,132),(62,34)],10)
yy,xx=np.mgrid[0:h,0:w];alpha*=np.clip((h-yy)/85,0,1)
ink=maroon(box);ink[:,40:]=0;alpha*=1-ink
export('parvati',box,alpha)

# Unbroken lower corner compositions: leaves, lamps, flowers and petals.
box=(10,1058,355,456);h,w=456,355
alpha=polygon((h,w),[(0,0),(91,0),(115,49),(127,113),(155,122),(166,191),(193,238),(234,291),(285,340),(340,375),(354,430),(354,455),(0,455)],6)
flowers=polygon((h,w),[(0,302),(44,306),(77,330),(116,312),(159,325),(204,347),(255,382),(289,406),(289,450),(0,450)],4)
envelope=alpha.copy()
alpha*=np.maximum(decorative_ink(box),flowers)
alpha[416:,:60]=0
export('garden-left',box,alpha)
box=(648,1058,366,456)
right_alpha=cv2.resize(np.fliplr(envelope),(366,456))
flowers=cv2.resize(np.fliplr(flowers),(366,456))
right_alpha*=np.maximum(decorative_ink(box),flowers)
right_alpha[416:,306:]=0
export('garden-right',box,right_alpha)

for name,box in {
 'divider-lotus':(352,876,320,61),
 'divider-small':(375,1185,276,33),
 'date-flower':(237,977,33,35),
 'botanical-left':(333,1074,80,37),
 'botanical-right':(615,1074,80,37),
 'ampersand-left':(337,753,137,15),
 'ampersand-right':(550,753,138,15),
 'corner-top-left':(10,10,63,59),
 'corner-top-right':(951,10,63,59),
 'corner-bottom-left':(10,1477,53,47),
 'corner-bottom-right':(961,1477,53,47),
}.items():
    alpha=gold(box)
    if name.startswith('corner'):alpha=np.maximum(alpha,maroon(box))
    if name.startswith('corner-bottom'):
        shape=polygon((47,53),[(0,0),(25,0),(35,19),(52,25),(52,46),(0,46)],0)
        alpha*=np.fliplr(shape) if name.endswith('right') else shape
    export(name,box,alpha)
box=(332,1245,36,46);export('location-pin',box,maroon(box))
export('paper',(420,355,100,40))

(COMPONENT/'assets.json').write_text(json.dumps(catalog,indent=2)+'\n',encoding='utf-8')
review=Image.new('RGB',(1000,1500),'#fff4dc');draw=ImageDraw.Draw(review)
for i,(name,record) in enumerate(catalog.items()):
    x=(i%4)*250;y=(i//4)*250
    image=Image.open(OUT/record['file']).convert('RGBA');image.thumbnail((235,215))
    review.paste(image,(x+(240-image.width)//2,y+26),image)
    draw.text((x+8,y+7),name,fill='#800d19')
review.save(ROOT/'design/wedding/extracted-assets.jpg',quality=95)
print(f'Extracted {len(catalog)} original Page 3 assets, {sum(p.stat().st_size for p in OUT.glob("*.webp"))/1024:.0f} KiB.')
