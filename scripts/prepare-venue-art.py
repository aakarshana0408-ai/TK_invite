"""Extract Page 6 source artwork; preserve foreground RGB and source alignment."""
from pathlib import Path
import json
import cv2
import numpy as np
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/'public/assets/venue';COMPONENT=ROOT/'src/components/venue'
original=np.array(Image.open(ROOT/'design/venue/reference.png').convert('RGB'))
H,W=original.shape[:2];r,g,b=np.moveaxis(original.astype(float),2,0);catalog={}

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

ink=np.clip((195-g)/40,0,1)*np.clip((r-g-20)/25,0,1)
gold=np.clip((r-g-16)/23,0,1)*np.clip((g-b-37)/28,0,1)*np.clip((222-g)/40,0,1)
export('venue-heading',(288,225,334,133),ink)
for name,box in {
 'lotus-top':(251,133,400,82),'divider-heading':(235,370,432,47),
 'divider-address':(147,804,608,55),'divider-instruction':(298,1354,306,47),
 'flourish-left':(220,1298,80,33),'flourish-right':(597,1298,74,33),
}.items():export(name,box,gold)
# Architecture retains its pale gold wash and fine, symmetrical details.
architecture=np.maximum(gold,np.clip((r-g-8)/20,0,1)*np.clip((g-b-24)/24,0,1)*np.clip((249-g)/35,0,1))
architecture=np.maximum(architecture,polygon([(331,510),(371,510),(371,478),(451,452),(532,478),(532,510),(577,510),(577,555),(331,555)],.5))
export('architecture',(261,437,380,140),architecture)

colour=np.maximum.reduce([np.clip((231-r)/35,0,1),np.clip((206-g)/40,0,1),np.clip((r-g-37)/27,0,1),np.clip((g-r-7)/20,0,1)])

def fill_pale(mask):
 # Painted outlines enclose the source's pale pink/cream petals. Keep these
 # interiors opaque rather than washing out their original watercolour colour.
 contours,_=cv2.findContours(np.uint8(mask>.12),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
 solid=np.zeros((H,W),np.uint8);cv2.drawContours(solid,contours,-1,1,cv2.FILLED)
 return np.maximum(mask,cv2.erode(solid,np.ones((3,3),np.uint8)))

# Original hanging flowers, including white petals against cream paper.
for side,box,centres in [
 ('left',(10,0,88,307),[(34,17),(35,57),(34,95),(34,127),(33,164),(34,195),(76,18),(77,61),(77,104),(77,145),(76,188),(77,232)]),
 ('right',(765,0,126,249),[(785,16),(786,55),(786,97),(786,136),(826,15),(825,47),(824,79),(824,114),(820,148),(817,180),(873,17),(873,59),(872,102),(872,141),(840,168),(840,183)])]:
 mask=colour.copy()
 allowed=np.zeros((H,W));x,y,w,h=box;allowed[y:y+h,x:x+w]=1
 mask*=allowed
 for cx,cy in centres:
  # An eight-petal source-shaped matte protects the bright jasmine highlights.
  petals=np.zeros((H,W))
  for angle in np.arange(0,np.pi*2,np.pi/4):
   petals=np.maximum(petals,ellipse(int(cx+7*np.cos(angle)),int(cy+7*np.sin(angle)),5,6))
  petals=np.maximum(petals,ellipse(cx,cy,7,7))
  mask=np.maximum(mask,petals*allowed)
 mask=fill_pale(mask)*allowed
 export('garland-'+side,box,mask)

# Upper lotus arrangements leave the screen naturally; no cut stem ends.
upper_masks={}
for side,box,points in [
 ('left',(0,325,121,395),[(0,325),(51,325),(55,360),(31,387),(30,392),(81,391),(112,411),(120,449),(111,481),(71,493),(54,525),(77,535),(100,554),(102,587),(70,605),(28,594),(0,632),(0,660),(15,641),(17,622),(49,621),(58,645),(54,676),(20,694),(0,720)]),
 ('right',(789,336,113,431),[(902,336),(863,336),(854,358),(865,388),(884,403),(902,431),(902,468),(873,451),(842,455),(832,469),(811,470),(807,489),(791,511),(794,536),(821,552),(859,555),(877,572),(848,570),(817,590),(806,610),(802,642),(844,638),(875,620),(902,657),(902,681),(878,650),(856,643),(842,662),(842,687),(855,709),(887,717),(902,767)])]:
 region=np.zeros((H,W));x,y,w,h=box;region[y:y+h,x:x+w]=1
 mask=fill_pale(colour*region)*region
 upper_masks[side]=mask.copy()
 # One source leaf can breathe subtly without moving or detaching the flowers.
 leafbox=(0,526,103,90) if side=='left' else (801,568,101,79)
 leafregion=polygon([(0,530),(39,526),(76,539),(102,566),(94,589),(58,594),(22,580),(0,582)],.5) if side=='left' else polygon([(902,568),(868,569),(831,581),(815,599),(801,626),(822,641),(851,633),(884,612),(902,617)],.5)
 leaf=mask*leafregion
 export('leaf-'+side,leafbox,leaf)
 mask*=1-leafregion
 export('lotus-upper-'+side,box,mask)

# One cohesive lower composition preserves connected stems and the original
# common ground: lotuses, instruments, two lamps, fruits, pedestal and kalash.
lowerregion=polygon([(0,860),(113,860),(123,912),(115,969),(63,986),(32,1040),(109,1021),(122,1049),(104,1080),(73,1106),(49,1167),(82,1171),(120,1182),(153,1220),(167,1278),(128,1308),(78,1330),(146,1329),(151,1361),(118,1391),(118,1400),(206,1390),(686,1390),(736,1403),(760,1380),(743,1351),(747,1330),(784,1357),(795,1368),(776,1313),(748,1304),(739,1276),(745,1244),(774,1214),(785,1200),(825,1200),(851,1226),(866,1227),(853,1164),(812,1103),(800,1070),(803,1032),(821,1026),(854,1040),(863,1081),(874,1085),(850,1003),(805,973),(790,943),(796,905),(827,873),(865,860),(902,860),(902,1600),(0,1600)],1)
# Only side botanicals are selected above the ceremonial objects. No source QR,
# name, instruction lettering or central divider is included in this layer.
yy,xx=np.mgrid[:H,:W]
allowed=np.where(yy<1390,((xx<173)|(xx>738)).astype(float),1.0)
base=fill_pale(colour*lowerregion*allowed)*lowerregion*allowed
# Pale drum skin, central stone pedestal and coconut/kalash are source shaped.
for shape in [
 [(94,1511),(116,1494),(169,1485),(202,1501),(207,1525),(198,1551),(180,1571),(166,1585),(151,1590),(135,1582),(122,1568),(105,1574),(94,1559)],
 [(386,1560),(400,1540),(401,1526),(415,1520),(418,1496),(433,1485),(436,1462),(455,1457),(478,1475),(484,1494),(491,1522),(503,1540),(516,1560),(523,1587),(383,1587)],
 [(700,1534),(714,1529),(726,1500),(740,1486),(749,1503),(769,1513),(781,1535),(777,1562),(777,1588),(712,1588),(710,1570)],
]:base=np.maximum(base,polygon(shape,.6))
# Isolate the *actual painted flames* for opacity-only flicker, never moving lamps.
flames=np.zeros((H,W))
for x,y in [(224,1433),(277,1434),(627,1435),(678,1435)]:flames=np.maximum(flames,ellipse(x,y,4,12))
flames*=base
export('lamp-flames',(214,1417,474,34),flames)
base*=1-np.clip(flames,0,1)
base[1390:1450,300:600]=0 # no fragments from the central instruction divider
# Softly blend the illustrated floor into the same warm paper, not a rectangle.
floor=np.clip((yy-1566)/34,0,1)*np.clip(np.minimum(xx,W-1-xx)/34,0,1)
base=np.maximum(base,floor)
export('ceremony',(0,860,W,740),base)

# Mirrored source paper has matching tile edges and retains its fine grain.
patch=original[28:124,302:430];tile=np.concatenate([patch,patch[:,::-1]],axis=1);tile=np.concatenate([tile,tile[::-1]],axis=0)
Image.fromarray(tile).save(OUT/'paper.webp',lossless=True,method=6)
catalog['paper']={'file':'paper.webp','width':tile.shape[1],'height':tile.shape[0]}
(COMPONENT/'assets.json').write_text(json.dumps(catalog,indent=2)+'\n',encoding='utf-8')
review=Image.new('RGB',(1200,2000),'#fff6e6');draw=ImageDraw.Draw(review)
for i,(name,asset) in enumerate(catalog.items()):
 x=i%4*300;y=i//4*400
 art=Image.open(OUT/asset['file']).convert('RGBA');art.thumbnail((290,365));review.paste(art,(x+(300-art.width)//2,y+28),art);draw.text((x+8,y+7),name,fill='#800c12')
review.save(ROOT/'design/venue/extracted-assets.jpg',quality=96)
print(f'{len(catalog)} source assets prepared.')
