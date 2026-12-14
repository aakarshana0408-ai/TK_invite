"""Extract original Page 7 pixels and retouch only the emptied silk/footer backgrounds."""
from pathlib import Path
import json
import cv2
import numpy as np
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parent.parent;OUT=ROOT/'public/assets/closing';COMPONENT=ROOT/'src/components/closing'
original=np.array(Image.open(ROOT/'design/closing/reference.png').convert('RGB'));H,W=original.shape[:2];r,g,b=np.moveaxis(original.astype(float),2,0);catalog={}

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
 contours,_=cv2.findContours(np.uint8(mask>.16),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
 solid=np.zeros((H,W),np.uint8);cv2.drawContours(solid,contours,-1,1,cv2.FILLED)
 return np.maximum(mask,cv2.erode(solid,np.ones((3,3),np.uint8)))

gold=np.clip((r-g-18)/25,0,1)*np.clip((g-b-25)/25,0,1)*np.clip((231-g)/35,0,1)
maroon=np.clip((r-g-38)/30,0,1)*np.clip((160-g)/40,0,1)
for name,box in {'ganesha':(418,172,124,151),'divider-ganesha':(311,324,337,59),'ampersand':(483,502,73,77),'divider-names':(283,608,385,50),'divider-message':(321,905,310,42),'divider-thanks':(289,1102,371,61),'family-rule-left':(205,441,101,16),'family-rule-right':(651,441,100,16),'thanks-rule-left':(239,1214,109,24),'thanks-rule-right':(581,1214,108,24)}.items():export(name,box,gold)
export('thank-you',(350,1186,234,78),maroon)
# Source-shaped lotus and stem mattes; their pale interiors retain source RGB.
pink=np.clip((r-g-24)/35,0,1)*np.clip((b-g-10)/25,0,1)
green=np.clip((g-r+20)/30,0,1)*np.clip((r-b-30)/30,0,1)*np.clip((215-g)/40,0,1)
floral=np.maximum(pink,green)
leftregion=polygon([(0,15),(222,15),(260,76),(307,92),(310,249),(175,252),(162,354),(128,435),(71,512),(51,599),(57,735),(33,735),(23,595),(0,542),(0,15)],1)
left=fill_pale(floral*leftregion)*leftregion
left=np.maximum(left,polygon([(15,232),(53,211),(67,195),(50,172),(43,133),(41,73),(67,85),(76,54),(107,61),(116,40),(138,27),(154,34),(172,26),(191,41),(195,34),(208,79),(218,113),(245,102),(284,99),(262,133),(241,169),(214,196),(244,214),(299,212),(274,230),(234,239),(191,230),(155,206),(139,207),(121,226),(91,235),(54,237)],.7))
left=np.maximum(left,polygon([(0,287),(20,304),(43,347),(48,378),(84,347),(93,374),(88,411),(65,441),(30,460),(0,463)],.6))
stems=np.zeros((H,W),np.uint8)
for pts in [[(155,201),(159,253),(155,314),(143,370),(121,424),(91,475),(48,520),(0,550)],[(18,450),(37,526),(46,599),(50,656),(47,704),(45,729)]]:cv2.polylines(stems,[np.array(pts,np.int32)],False,255,5,cv2.LINE_AA)
left=np.maximum(left,stems/255)
export('lotus-left',(0,18,312,720),left)
rightregion=polygon([(941,1113),(834,1106),(801,1120),(769,1168),(760,1223),(719,1240),(688,1236),(646,1262),(616,1292),(606,1315),(560,1340),(557,1376),(586,1391),(575,1427),(598,1456),(710,1456),(726,1472),(941,1472)],1)
right=fill_pale(floral*rightregion)*rightregion
right=np.maximum(right,polygon([(562,1350),(609,1327),(594,1309),(614,1290),(651,1294),(655,1267),(677,1252),(703,1268),(715,1239),(735,1268),(756,1262),(774,1289),(800,1287),(800,1313),(831,1300),(827,1333),(813,1366),(837,1374),(811,1402),(771,1410),(759,1435),(722,1435),(689,1452),(657,1451),(628,1447),(584,1446),(596,1418),(615,1392),(584,1381)],.7))
right=np.maximum(right,polygon([(749,1228),(782,1211),(786,1177),(781,1150),(808,1159),(820,1127),(838,1146),(844,1124),(860,1142),(875,1124),(890,1146),(907,1128),(918,1149),(941,1135),(941,1299),(918,1290),(896,1303),(871,1288),(850,1301),(823,1282),(794,1278),(778,1254),(752,1255)],.7))
right[1468:]=0 # exclude the original footer's first maroon pixels
export('lotus-right',(552,1104,389,369),right)
# Each complete garland and attached lamp stays together. White flowers are
# protected by source contours rather than removed with the ivory silk.
lamps=[]
for name,box,points in [
 ('lamp-high',(697,0,121,315),[(741,0),(774,0),(772,197),(765,214),(769,231),(775,244),(776,261),(799,262),(801,229),(809,229),(812,272),(801,292),(775,307),(734,308),(711,288),(701,268),(703,229),(713,228),(716,263),(741,261),(743,241),(748,226),(746,217),(741,209)]),
 ('lamp-low',(805,0,126,479),[(846,0),(889,0),(887,364),(874,381),(875,405),(883,424),(911,425),(910,394),(922,393),(927,442),(912,459),(886,472),(847,474),(822,460),(809,441),(812,392),(826,391),(830,425),(853,424),(855,401),(861,383),(850,369)])]:
 region=polygon(points,.65)
 # These narrow silhouettes include all original pink and white blossoms.
 matte=region.copy();lamps.append((box,matte.copy()))
 yy,xx=np.mgrid[:H,:W];flame=np.zeros((H,W))
 for cx,cy in ([(709,251),(805,251)]if name=='lamp-high'else[(822,415),(916,414)]):
  cv2.ellipse(flame,(cx,cy),(4,18),0,0,360,1,-1)
 flame*=matte;export(name+'-flames',box,flame);matte*=1-flame
 export(name,box,matte)
# Retouch the background only: remove ink/decorations while preserving the
# source's silk grain, illumination and folds everywhere else.
mask=np.maximum.reduce([left,right,gold,maroon])
for box,matte in lamps:mask=np.maximum(mask,matte)
mask[1472:]=0
mask=np.uint8(mask[:1472]>.04)*255;mask=cv2.dilate(mask,np.ones((7,7),np.uint8))
silk=cv2.inpaint(original[:1472],mask,7,cv2.INPAINT_TELEA)
# Broader empty flower/garland areas need a soft fabric retouch rather than
# the sharp polygon fronts left by narrow-radius inpainting. Source folds
# and grain outside those emptied decorations remain untouched.
large=np.maximum(left,right)
for box,matte in lamps:large=np.maximum(large,matte)
large=np.uint8(large[:1472]>.02)*255
large=cv2.dilate(large,np.ones((29,29),np.uint8))
blend=cv2.GaussianBlur(large.astype(float)/255,(0,0),22)[...,None]
soft=cv2.GaussianBlur(silk,(0,0),23)
silk=np.uint8(silk*(1-blend)+soft*blend)
export('silk',(0,0,W,1460),rgb=silk[:1460])

# Keep the actual curved maroon footer and double gold outline. Empty its old
# labels and controls so the new controls are real accessible HTML.
footer=original[1470:].copy();fh,fw=footer.shape[:2];erase=np.zeros((fh,fw),np.uint8)
for x,y,w,h in [(105,1517,162,57),(300,1510,10,70),(367,1495,323,43),(367,1538,323,25),(310,1571,380,78),(744,1495,102,129)]:
 erase[max(0,y-1470):min(fh,y-1470+h),x:x+w]=255
footer=cv2.inpaint(footer,erase,8,cv2.INPAINT_TELEA)
fr,fg,fb=np.moveaxis(footer.astype(float),2,0)
footer_alpha=np.clip((fr-fg-50)/35,0,1)
# Fill the silhouette, retaining source border, maroon wash and gold corners.
contours,_=cv2.findContours(np.uint8(footer_alpha>.15),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE);solid=np.zeros((fh,fw),np.uint8);cv2.drawContours(solid,contours,-1,255,cv2.FILLED)
footer_alpha=np.maximum(footer_alpha,solid/255)
export('footer-top',(0,1470,W,43),footer_alpha[:43],footer[:43])
export('footer-bottom',(0,1571,W,100),footer_alpha[101:],footer[101:])
export('footer-fill',(0,1513,W,58),footer_alpha[43:101],footer[43:101])
# Original footer flourishes and control ornamentation, with text removed.
footergold=np.clip((g-80)/35,0,1)
export('footer-flourish',(372,1534,314,30),footergold)
sharegold=footergold.copy();sharegold[1586:1633,338:660]=0
export('share-frame',(307,1569,387,82),sharegold)
export('share-icon',(359,1587,43,46),footergold)
yy,xx=np.mgrid[:H,:W];ring=((xx-795)**2+(yy-1540)**2>=32**2)&((xx-795)**2+(yy-1540)**2<=43**2)
export('music-ring',(750,1495,91,91),footergold*ring)
(COMPONENT/'assets.json').write_text(json.dumps(catalog,indent=2)+'\n',encoding='utf-8')
review=Image.new('RGB',(1200,2400),'#fff3e5');d=ImageDraw.Draw(review)
for i,(name,asset)in enumerate(catalog.items()):
 x=i%4*300;y=i//4*400;art=Image.open(OUT/asset['file']).convert('RGBA');art.thumbnail((290,365));review.paste(art,(x+(300-art.width)//2,y+28),art);d.text((x+7,y+6),name,fill='#800c20')
review.save(ROOT/'design/closing/extracted-assets.jpg',quality=95)
print(f'{len(catalog)} original assets prepared.')
