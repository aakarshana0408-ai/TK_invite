"""Page 5 source extraction. No generated/repainted artwork; foreground RGB is unchanged."""
from pathlib import Path
import json
import cv2
import numpy as np
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/'public/assets/save-date';COMPONENT=ROOT/'src/components/save-date'
original=np.array(Image.open(ROOT/'design/save-date/reference.png').convert('RGB'))
H,W=original.shape[:2];catalog={}
r,g,b=np.moveaxis(original.astype(float),2,0)

def polygon(points,soft=0):
    a=np.zeros((H,W),np.uint8);cv2.fillPoly(a,[np.array(points,np.int32)],255)
    return cv2.GaussianBlur(a,(0,0),soft).astype(float)/255 if soft else a.astype(float)/255

def ellipse(x,y,rx,ry):
    a=np.zeros((H,W),np.uint8);cv2.ellipse(a,(x,y),(rx,ry),0,0,360,255,-1)
    return a.astype(float)/255

def export(name,box,alpha=None):
    x,y,w,h=box;rgb=original[y:y+h,x:x+w].copy()
    if alpha is None:alpha=np.ones((h,w))
    elif alpha.shape==(H,W):alpha=alpha[y:y+h,x:x+w]
    Image.fromarray(np.dstack([rgb,np.uint8(np.clip(alpha,0,1)*255)])).save(OUT/(name+'.webp'),lossless=True,method=6)
    catalog[name]={'file':name+'.webp','width':w,'height':h,'sourceBox':list(box)}

# Dark original calligraphy, with transparent padding to retain every swash.
ink=np.clip((205-g)/40,0,1)*np.clip((215-r)/35,0,1)
heading=ink.copy()
heading[:693,:475]=0
heading[:693,770:]=0
export('save-the-date',(215,652,645,143),heading)
export('and',(475,860,110,70),ink)
# Exact gold lotus and its original rules.
gold=np.clip((r-g-20)/25,0,1)*np.clip((g-b-35)/30,0,1)*np.clip((215-g)/35,0,1)
export('lotus-divider',(330,1090,400,60),gold)
# Gold selection excludes the source's maroon sample values and italic labels.
frame=gold.copy()
frame[1208:1340,210:855]=0 # interior sample lettering and separators; use live columns
export('countdown-frame',(120,1153,828,254),frame)

# The source garlands are individually owned. Flower contours come from their
# yellow pigment; the original white bead highlights are protected explicitly.
yellow=np.clip((r-b-85)/25,0,1)*np.clip((g-b-65)/25,0,1)
garlands=[]
for side,cx,flowers,endbox in [
 ('left',105,[(105,101,47,49),(111,235,47,48),(107,368,47,49),(105,500,48,47),(104,635,47,48),(105,771,48,50)],(0,916,199,113)),
 ('right',955,[(955,106,49,49),(954,239,48,49),(953,370,48,49),(953,505,49,49),(955,638,49,49),(956,774,49,50)],(852,919,206,113))]:
    allowed=np.zeros((H,W))
    for x,y,rx,ry in flowers:allowed=np.maximum(allowed,ellipse(x,y,rx,ry))
    ex,ey,ew,eh=endbox;allowed[ey:ey+eh,ex:ex+ew]=1
    mask=yellow*allowed
    # Fill tiny pigment holes within blossoms, without filling the surrounding paper.
    mask=cv2.morphologyEx(np.uint8(mask*255),cv2.MORPH_CLOSE,np.ones((3,3),np.uint8)).astype(float)/255
    # Bead chains have white translucent centres; retain the original shaded outlines.
    last=0
    for x,y,rx,ry in flowers+[(cx,875,0,0)]:
        for cy in range(max(0,last-6),y-ry+8,24):
            bead=ellipse(cx+(1 if cy%2 else -1),cy,12,15)
            mask=np.maximum(mask,bead)
        last=y+ry-5
    # Forked original white chains leading to the final flower clusters.
    for direction in [-1,1]:
        for i,cy in enumerate(range(853,951,19)):
            bx=int(cx+direction*(cy-849)*.35)
            mask=np.maximum(mask,ellipse(bx,cy,11,14))
    # Tiny dark outlines at yellow petal edges belong to the original flowers.
    expanded=cv2.dilate(np.uint8(mask>.6),np.ones((3,3),np.uint8))
    mask=np.maximum(mask,expanded*.9)
    garlands.append(mask)
    export('garland-'+side,(0 if side=='left' else 852,0,205 if side=='left' else 206,1034),mask)

# Preserve the garments, their knot, feet and petals as ONE cohesive scene.
# Pale fabric is protected by source-shaped silhouettes, not colour keyed away.
scene=polygon([(0,0),(409,0),(400,52),(422,103),(447,0),(470,0),(495,117),(523,187),(558,257),(576,143),(599,160),(609,205),(589,249),(633,213),(691,139),(725,0),(1058,0),(1058,605),(1000,611),(940,630),(891,637),(847,646),(797,644),(738,637),(677,629),(637,616),(618,599),(617,586),(645,591),(672,595),(720,572),(741,496),(736,402),(749,298),(759,199),(718,252),(647,295),(599,307),(610,384),(572,375),(549,343),(550,316),(532,304),(547,287),(501,258),(472,230),(449,188),(433,154),(424,230),(435,273),(432,327),(390,382),(410,405),(435,435),(438,454),(411,478),(385,509),(348,554),(322,589),(282,610),(228,627),(187,622),(155,611),(143,595),(148,574),(170,577),(200,559),(233,526),(250,500),(207,491),(174,498),(137,497),(93,477),(67,448),(39,410),(13,369),(0,341)],.7)
# Preserve isolated red petals and their small cast shadows, excluding lettering.
petals=np.clip((r-g-55)/30,0,1)*np.clip((190-g)/35,0,1)
petalregion=polygon([(130,520),(445,384),(697,287),(749,433),(895,660),(899,762),(870,776),(792,702),(720,660),(134,669)])
petals*=petalregion
# Exclude heading strokes at y>=660; retain the three original margin petals separately.
petals[660:]=0
for x,y,rx,ry in [(198,755,20,17),(886,743,21,17),(817,675,23,17)]:
    local=ellipse(x,y,rx,ry)*np.clip((r-g-55)/30,0,1)*np.clip((190-g)/35,0,1)
    petals=np.maximum(petals,local)
# Scene shadow paper feathering is confined around the feet, never an image box.
shadow=np.maximum(ellipse(271,615,151,24),ellipse(767,636,170,23))
shadow=cv2.GaussianBlur(shadow,(0,0),6)*.7
scene=np.maximum.reduce([scene,petals,shadow])
# Independent garlands own overlapping source pixels; avoid doubled/ghosted chains.
for mask in garlands:scene*=1-mask
export('wedding-scene',(0,0,W,783),scene)

# Corner flowers/buds/foliage: colour matte, including pink highlights.
colour=np.maximum.reduce([np.clip((225-r)/30,0,1),np.clip((200-g)/35,0,1),np.clip((r-g-42)/30,0,1),np.clip((g-r-7)/20,0,1)])
for side,box in [('left',(0,1074,286,413)),('right',(772,1074,286,413))]:
    x,y,w,h=box;mask=colour.copy()
    # Select only original floral silhouettes: not the gold countdown frame/date.
    if side=='left':
        region=polygon([(0,1074),(50,1074),(77,1110),(72,1151),(113,1166),(112,1200),(80,1229),(68,1253),(99,1278),(96,1320),(54,1305),(38,1346),(97,1340),(157,1377),(183,1419),(229,1433),(286,1487),(0,1487)],1)
    else:
        region=polygon([(1058,1074),(1004,1074),(988,1112),(992,1146),(946,1165),(939,1191),(966,1224),(994,1247),(968,1261),(960,1295),(970,1324),(1003,1310),(1022,1342),(969,1349),(917,1367),(880,1421),(832,1441),(772,1487),(1058,1487)],1)
    mask*=region
    # Keep pale watercolour petal interiors fully opaque inside their painted
    # outlines; colour keying alone would wash out the original blush tones.
    contours,_=cv2.findContours(np.uint8(mask>.15),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
    solid=np.zeros((H,W),np.uint8)
    cv2.drawContours(solid,contours,-1,1,cv2.FILLED)
    mask=np.maximum(mask,cv2.erode(solid,np.ones((3,3),np.uint8)))
    export('lotus-'+side,box,mask)

# Source paper made seamless by reflection, retaining its fine watercolour grain.
patch=original[424:520,486:598]
tile=np.concatenate([patch,patch[:,::-1]],axis=1)
tile=np.concatenate([tile,tile[::-1]],axis=0)
Image.fromarray(tile).save(OUT/'paper.webp',lossless=True,method=6)
catalog['paper']={'file':'paper.webp','width':tile.shape[1],'height':tile.shape[0]}
(COMPONENT/'assets.json').write_text(json.dumps(catalog,indent=2)+'\n',encoding='utf-8')
review=Image.new('RGB',(1200,1500),'#fff3e2');draw=ImageDraw.Draw(review)
for i,(name,asset) in enumerate(catalog.items()):
    x=i%3*400;y=i//3*500
    art=Image.open(OUT/asset['file']).convert('RGBA');art.thumbnail((390,460))
    review.paste(art,(x+(400-art.width)//2,y+28),art);draw.text((x+10,y+7),name,fill='#800b12')
review.save(ROOT/'design/save-date/extracted-assets.jpg',quality=96)
print(f'{len(catalog)} source assets prepared.')
