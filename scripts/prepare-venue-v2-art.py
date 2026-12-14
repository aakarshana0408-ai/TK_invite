"""Extract the superseding Page 6 reference; retain original foreground RGB."""
from pathlib import Path
import json
import cv2
import numpy as np
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parent.parent;OUT=ROOT/'public/assets/venue-v2';COMPONENT=ROOT/'src/components/venue'
original=np.array(Image.open(ROOT/'design/venue-v2/reference.png').convert('RGB'));H,W=original.shape[:2];r,g,b=np.moveaxis(original.astype(float),2,0);catalog={}

def polygon(points,soft=0):
 a=np.zeros((H,W),np.uint8);cv2.fillPoly(a,[np.array(points,np.int32)],255)
 return cv2.GaussianBlur(a,(0,0),soft).astype(float)/255 if soft else a.astype(float)/255

def export(name,box,alpha=None,rgb=None):
 x,y,w,h=box
 if rgb is None:rgb=original[y:y+h,x:x+w].copy()
 if alpha is None:alpha=np.ones((h,w))
 elif alpha.shape==(H,W):alpha=alpha[y:y+h,x:x+w]
 Image.fromarray(np.dstack([rgb,np.uint8(np.clip(alpha,0,1)*255)])).save(OUT/(name+'.webp'),lossless=True,method=6)
 catalog[name]={'file':name+'.webp','width':w,'height':h,'sourceBox':list(box)}

def fill_pale(mask):
 contours,_=cv2.findContours(np.uint8(mask>.14),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE);solid=np.zeros((H,W),np.uint8);cv2.drawContours(solid,contours,-1,1,cv2.FILLED)
 return np.maximum(mask,cv2.erode(solid,np.ones((3,3),np.uint8)))

gold=np.clip((r-g-18)/20,0,1)*np.clip((g-b-30)/25,0,1)*np.clip((231-g)/35,0,1)
maroon=np.clip((r-g-35)/25,0,1)*np.clip((190-g)/40,0,1)*np.clip((b-g+12)/20,0,1)
heading=maroon.copy();heading[320:,480:560]=0
export('venue-heading',(323,169,405,163),heading)
for name,box in {'lotus-top':(469,47,104,61),'divider-heading':(310,321,422,67),'divider-address':(260,717,519,62),'divider-bottom':(332,1267,374,61),'qr-ornament-left':(272,849,35,211),'qr-ornament-right':(733,849,36,211)}.items():
 matte=gold.copy()
 if name=='lotus-top':
  x,y,w,h=box;part=matte[y:y+h,x:x+w];expanded=cv2.dilate(np.uint8(part>.15),np.ones((3,3),np.uint8));count,labels,stats,_=cv2.connectedComponentsWithStats(expanded,8);largest=1+np.argmax(stats[1:,cv2.CC_STAT_AREA]);matte[y:y+h,x:x+w]*=labels==largest
 export(name,box,matte)
# Preserve the light cream architectural facade and golden staircase in place.
architecture=np.maximum(gold,np.clip((g-b-20)/25,0,1)*np.clip((r-g-7)/20,0,1)*np.clip((250-g)/40,0,1))
architecture=np.maximum(architecture,polygon([(391,507),(423,507),(424,478),(480,468),(480,448),(520,431),(562,450),(561,468),(615,478),(616,507),(647,508),(643,532),(393,532)],.5))
export('architecture',(348,418,342,124),architecture)

# Soft source-shaped matte envelopes retain the complete white flowers, pale
# petals and fine stems; their cream edges dissolve into the same source paper.
corner=[(0,0),(357,0),(356,19),(334,25),(347,46),(351,76),(342,89),(315,84),(302,70),(282,70),(277,98),(256,103),(230,79),(219,68),(217,91),(198,106),(217,124),(202,132),(182,115),(181,145),(171,176),(155,180),(141,157),(136,142),(122,168),(110,198),(88,209),(72,196),(58,208),(34,202),(24,174),(0,164)]
chain_long=[(37,123),(88,123),(83,188),(82,230),(78,282),(82,327),(77,372),(78,425),(80,462),(70,494),(62,507),(49,500),(41,480),(40,454),(45,416),(42,373),(43,326),(42,286),(43,239),(42,193)]
chain_short=[(81,93),(124,91),(123,148),(123,198),(122,243),(121,293),(120,333),(116,365),(106,380),(96,378),(84,361),(83,336),(88,300),(83,265),(86,224),(82,182)]
flower_masks=[]
for side,box in [('left',(0,0,361,510)),('right',(679,0,361,526))]:
 shapes=[corner,chain_long,chain_short]
 if side=='right':shapes=[[(W-x,min(H-1,y+(17 if y>380 else 0)))for x,y in pts]for pts in shapes]
 matte=np.maximum.reduce([polygon(pts,1.2)for pts in shapes]);flower_masks.append(matte)
 export('flowers-'+side,box,matte)

arch_region=polygon([(0,0),(1040,0),(1040,400),(1003,312),(924,251),(876,224),(826,215),(816,182),(782,143),(731,122),(679,119),(665,96),(624,68),(574,47),(538,29),(520,9),(502,29),(462,49),(411,70),(379,96),(360,118),(316,115),(265,129),(231,158),(215,189),(209,216),(173,216),(134,225),(100,243),(64,274),(29,318),(0,400)])
arch=gold.copy()
arch[47:108,469:573]=0
arch[321:400,310:732]=0
for matte in flower_masks:arch*=1-matte
export('arch',(0,0,W,400),arch)
# Straight source border rules repeat vertically without stretching the arch.
export('border-left',(0,404,17,80),gold)
export('border-right',(1023,404,17,80),gold)
# The outer gold frame is original art. Its sample QR is omitted completely.
export('qr-frame',(346,797,349,328),gold)
# The two-line caption is HTML, inside the exact source button outline and wash.
buttonbox=(265,1137,511,117);x,y,w,h=buttonbox
button=original[y:y+h,x:x+w].copy();erase=np.uint8(maroon[y:y+h,x:x+w]>.05)*255;erase=cv2.dilate(erase,np.ones((5,5),np.uint8));button=cv2.inpaint(button,erase,5,cv2.INPAINT_TELEA)
buttonalpha=polygon([(270,1193),(274,1177),(283,1165),(294,1160),(297,1151),(307,1143),(321,1141),(724,1141),(738,1147),(746,1157),(747,1160),(761,1171),(770,1187),(771,1202),(766,1217),(756,1228),(747,1233),(744,1240),(734,1247),(311,1249),(299,1243),(294,1233),(283,1226),(274,1212)],.6)
buttonalpha=np.maximum(buttonalpha,gold)
export('location-button',buttonbox,buttonalpha,rgb=button)
export('location-pin',(329,1159,48,65),maroon)

colour=np.maximum.reduce([np.clip((231-r)/30,0,1),np.clip((205-g)/35,0,1),np.clip((r-g-35)/25,0,1),np.clip((g-r-3)/20,0,1)])
for side,box,points in [
 ('left',(0,1085,366,427),[(0,1085),(122,1085),(131,1103),(127,1145),(104,1171),(93,1185),(117,1202),(134,1227),(128,1260),(97,1276),(72,1269),(63,1280),(104,1273),(125,1294),(153,1275),(179,1283),(190,1302),(221,1294),(235,1315),(242,1337),(284,1339),(293,1361),(274,1393),(248,1426),(261,1444),(256,1467),(286,1463),(290,1426),(322,1404),(349,1393),(354,1422),(347,1454),(322,1473),(354,1483),(366,1512),(0,1512)]),
 ('right',(618,1113,422,399),[(1040,1113),(953,1113),(946,1134),(946,1168),(966,1196),(976,1204),(948,1213),(909,1214),(878,1231),(862,1256),(861,1289),(897,1287),(917,1278),(940,1301),(963,1307),(982,1300),(984,1318),(966,1317),(946,1301),(924,1314),(912,1304),(893,1327),(876,1307),(858,1324),(850,1351),(820,1333),(802,1348),(797,1370),(774,1361),(766,1376),(781,1401),(793,1436),(776,1460),(749,1470),(741,1437),(738,1398),(714,1374),(688,1360),(685,1389),(692,1416),(710,1440),(730,1458),(733,1474),(691,1452),(655,1452),(625,1471),(618,1512),(1040,1512)])]:
 region=polygon(points,.8);mask=fill_pale(colour*region)*region
 # Preserve pale pink interiors inside original painted contours.
 if side=='left':
  mask=np.maximum(mask,polygon([(19,1382),(41,1363),(42,1301),(65,1305),(87,1282),(111,1301),(127,1294),(150,1276),(174,1285),(189,1305),(220,1295),(232,1318),(242,1342),(276,1344),(264,1368),(242,1392),(220,1410),(249,1441),(222,1448),(181,1429),(154,1442),(124,1443),(92,1420),(55,1428),(21,1411)],.5))
 else:
  mask=np.maximum(mask,polygon([(782,1370),(814,1374),(823,1341),(849,1350),(860,1328),(877,1310),(893,1329),(914,1307),(926,1329),(947,1309),(965,1322),(976,1360),(1006,1350),(1014,1370),(992,1397),(983,1431),(1005,1460),(973,1465),(942,1450),(917,1488),(892,1495),(864,1466),(839,1469),(811,1442),(791,1413)],.5))
 if side=='right':
  stem=np.zeros((H,W),np.uint8);cv2.polylines(stem,[np.array([(735,1426),(746,1450),(754,1474),(762,1500),(767,1512)],np.int32)],False,255,7,cv2.LINE_AA);mask=np.maximum(mask,stem/255)
 export('lotus-'+side,box,mask)
# Seamless mirrored source paper; the fine ivory grain stays bright and neutral.
patch=original[601:697,33:161];tile=np.concatenate([patch,patch[:,::-1]],axis=1);tile=np.concatenate([tile,tile[::-1]],axis=0)
Image.fromarray(tile).save(OUT/'paper.webp',lossless=True,method=6);catalog['paper']={'file':'paper.webp','width':tile.shape[1],'height':tile.shape[0]}
(COMPONENT/'assets.json').write_text(json.dumps(catalog,indent=2)+'\n',encoding='utf-8')
review=Image.new('RGB',(1200,2000),'#fff5e4');d=ImageDraw.Draw(review)
for i,(name,asset)in enumerate(catalog.items()):
 x=i%4*300;y=i//4*400;art=Image.open(OUT/asset['file']).convert('RGBA');art.thumbnail((290,365));review.paste(art,(x+(300-art.width)//2,y+28),art);d.text((x+8,y+7),name,fill='#800c12')
review.save(ROOT/'design/venue-v2/extracted-assets.jpg',quality=96);print(f'{len(catalog)} replacement assets prepared.')
