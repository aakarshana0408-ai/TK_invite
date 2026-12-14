"""Prepare source-faithful decorative composites, not invitation posters.

Keep overlapping scenery, flower bowls, leaves and their grounding shadows
together. Hand-selected soft mattes remove all copy and large empty centres.
No generated pixels or inpainted background is used. Bells remain separate
at their original chain attachments. Outputs have natural alpha boundaries.
"""
from pathlib import Path
import json, shutil
import cv2
import numpy as np
from PIL import Image, ImageDraw
from opening_scene_art import prepare_scene

ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/'public/assets/invitation';OUT.mkdir(parents=True,exist_ok=True)
REVIEW=ROOT/'design/architecture-audit';REVIEW.mkdir(parents=True,exist_ok=True)
catalog={}
sources={'opening':'design/reference/opening-approved-original.png','family':'design/family/reference.png'}
originals={key:np.array(Image.open(ROOT/file).convert('RGB')) for key,file in sources.items()}

def polygon_mask(shape,points,soft=12):
    mask=np.zeros(shape[:2],np.uint8)
    cv2.fillPoly(mask,[np.array(points,np.int32)],255)
    return cv2.GaussianBlur(mask,(0,0),soft).astype(float)/255 if soft else mask.astype(float)/255

def export(key,rgb,alpha,box,kind):
    image=Image.fromarray(np.dstack([rgb,np.uint8(np.clip(alpha,0,1)*255)]))
    filename=key.replace('/','-')+'.webp'
    image.save(OUT/filename,lossless=True,method=6)
    group=key.split('/')[0]
    catalog[key]={'file':filename,'width':image.width,'height':image.height,'source':sources[group],'sourceBox':list(box),'kind':kind,'bytes':(OUT/filename).stat().st_size}

def bell(group,name,box):
    x,y,w,h=box;rgb=originals[group][y:y+h,x:x+w]
    hsv=cv2.cvtColor(rgb,cv2.COLOR_RGB2HSV);r,g,b=[rgb[:,:,i].astype(float)for i in range(3)]
    mask=np.uint8((hsv[:,:,1]>82)&(b<g*.78)&(r>g*1.06))*255
    mask=cv2.morphologyEx(mask,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))
    contours,_=cv2.findContours(mask,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
    mask[:]=0;cv2.drawContours(mask,[max(contours,key=cv2.contourArea)],-1,255,-1)
    # Nearby gold arch rules can touch the bell's gold. Restrict the matte to
    # its natural crown, flared body, rim and clapper, excluding those rules.
    outline=[(.42,.01),(.61,.01),(.63,.17),(.70,.27),(.74,.45),(.83,.63),(.95,.76),(.95,.86),(.69,.91),(.63,.99),(.42,.99),(.35,.92),(.07,.86),(.06,.78),(.19,.63),(.27,.44),(.30,.28),(.39,.17)]
    silhouette=polygon_mask(mask.shape,[(int(a*w),int(b*h))for a,b in outline],0)
    mask=np.minimum(mask,np.uint8(silhouette*255))
    alpha=cv2.GaussianBlur(mask,(3,3),.55).astype(float)/255
    export(f'{group}/{name}',rgb,alpha,box,'bell')
    return box,alpha

# Broad source mattes retain soft flower petals, relief carving and natural
# lighting. The blank centre is transparent and contains no copied text.
opening=originals['opening'];h,w=700,935
hole=[(235,700),(235,330),(246,280),(261,228),(297,180),(350,137),(411,101),(467,67),(523,101),(584,137),(638,180),(674,228),(690,280),(700,330),(700,700)]
opening_alpha=1-polygon_mask((h,w),hole,14)
opening_alpha*=np.clip((h-np.arange(h)[:,None])/50,0,1)
opening_bells=[bell('opening',name,box)for name,box in [
    ('bell-left-high',(153,127,77,80)),('bell-right-high',(707,127,78,80)),
    ('bell-left-low',(73,219,81,89)),('bell-right-low',(778,219,85,89))]]
for (x,y,bw,bh),alpha in opening_bells:opening_alpha[y:y+bh,x:x+bw]*=1-alpha
export('opening/frame',opening[:h],opening_alpha,(0,0,w,h),'frame-composite')

family=originals['family'];h,w=560,900
hole=[(104,560),(110,309),(147,268),(198,239),(220,216),(310,201),(590,201),(680,216),(702,239),(753,268),(790,309),(796,560)]
family_alpha=1-polygon_mask((h,w),hole,9)
# Erase only the nearby green ink where the feathered inner boundary passes
# the original kicker. Avoid hard rectangular holes in the paper lighting.
fr,fg,fb=[family[:h,:,i].astype(float)for i in range(3)]
ink=(fg>fr*1.02)&(fg>fb*1.08)&(fg<145)
ink[:214]=False;ink[268:]=False;ink[:,:190]=False;ink[:,720:]=False
family_alpha[cv2.dilate(np.uint8(ink),np.ones((3,3),np.uint8))>0]=0
family_alpha*=np.clip((h-np.arange(h)[:,None])/35,0,1)
family_bells=[bell('family',name,box)for name,box in [
    ('bell-left',(61,226,73,98)),('bell-right',(764,226,76,98)),
    ('bell-small-left',(264,99,49,60)),('bell-small-right',(576,99,50,60))]]
for (x,y,bw,bh),alpha in family_bells:family_alpha[y:y+bh,x:x+bw]*=1-alpha
export('family/frame',family[:h],family_alpha,(0,0,w,h),'frame-composite')

# The original complete lower wedding scene: correct proportions, handhold,
# ground, shadows and uninterrupted temple/peacock/elephant edges.
rgb,alpha,box=prepare_scene(ROOT/sources['opening'])
export('opening/scene',rgb,alpha,box,'scene-composite')

# One complete family garden, keeping lamp/urli/flowers/leaves in their
# original relationships. The centre above the floor is transparent.
y0,y1=750,1600;rgb=family[y0:y1].copy();hh,ww=rgb.shape[:2]
yy,xx=np.mgrid[y0:y1,0:ww]
left=polygon_mask((hh,ww),[(0,0),(92,0),(115,199),(112,280),(176,270),(197,380),(280,445),(270,485),(207,525),(246,578),(298,620),(306,780),(0,820)],10)
right=polygon_mask((hh,ww),[(900,0),(843,0),(823,150),(830,250),(839,380),(789,460),(791,550),(743,640),(726,780),(900,820)],10)
floor=np.clip((yy-1395)/55,0,1)
alpha=np.maximum(floor,np.maximum(left,right))
alpha*=np.clip((yy-y0)/55,0,1)
# The old closing line begins beside the foliage. Remove its ink only, never
# an opaque rectangle or any leaf, bowl or grounding shadow.
text_hole=np.zeros((hh,ww),np.uint8)
cv2.ellipse(text_hole,(252,1314-y0),(69,31),0,0,360,255,-1)
alpha*=1-cv2.GaussianBlur(text_hole,(0,0),5).astype(float)/255
alpha*=np.clip((y1-yy)/9,0,1)
export('family/garden',rgb,alpha,(0,y0,ww,hh),'scene-composite')
# Wide screens use intact side scenes and a central floor, rather than
# enlarging the tall portrait garden through the live family information.
left_alpha=alpha[:,:310]*np.clip((310-np.arange(310)[None,:])/24,0,1)
export('family/garden-left',rgb[:,:310],left_alpha,(0,y0,310,hh),'scene-composite')
right_alpha=alpha[:,710:]*np.clip(np.arange(190)[None,:]/24,0,1)
export('family/garden-right',rgb[:,710:],right_alpha,(710,y0,190,hh),'scene-composite')
fy=1330;floor_rgb=family[fy:1600,150:800]
fyy,fxx=np.mgrid[fy:1600,150:800]
# Preserve every fine kolam line, petal and source shadow. An elliptical
# lighting matte dissolves into ivory instead of colour-keying thin artwork
# or leaving the edges of a rectangular source-paper tile.
distance=np.sqrt(((fxx-455)/280)**2+((fyy-1512)/145)**2)
floor_alpha=np.clip((1.12-distance)/.35,0,1)
floor_alpha*=np.clip((fyy-1390)/45,0,1)*np.clip((1600-fyy)/9,0,1)
floor_alpha*=np.maximum(np.clip((fxx-280)/22,0,1),np.clip((fyy-1500)/25,0,1))
floor_alpha*=np.maximum(np.clip((760-fxx)/30,0,1),np.clip((fyy-1510)/25,0,1))
export('family/floor',floor_rgb,floor_alpha,(150,fy,650,270),'scene-composite')

# Keep the proven exact isolated calligraphy and signature components.
old=json.loads((ROOT/'src/components/illustrations.json').read_text())
for key in ['opening/ganesha','opening/letter-k','opening/letter-t','opening/botanical-wreath','opening/peacock-feather','opening/tamil-lettering','opening/divider-date','family/divider-intro','family/border-ornament','family/flame-left','family/flame-middle','family/flame-right']:
    record=old[key].copy();shutil.copyfile(REVIEW/'previous-illustrations'/record['file'],OUT/record['file']);catalog[key]=record

# Review every production asset over both paper and a contrasting surface.
cards=[]
for key,record in catalog.items():
    im=Image.open(OUT/record['file']).convert('RGBA');im.thumbnail((285,290))
    card=Image.new('RGB',(610,330),'#fff2df')
    ImageDraw.Draw(card).rectangle((305,0,609,329),fill='#7f9b9b')
    card.paste(im,((305-im.width)//2,12),im);card.paste(im,(305+(305-im.width)//2,12),im)
    ImageDraw.Draw(card).text((8,312),key,fill='#263b23');cards.append(card)
sheet=Image.new('RGB',(1220,330*((len(cards)+1)//2)),'#fff2df')
for i,card in enumerate(cards):sheet.paste(card,((i%2)*610,(i//2)*330))
sheet.save(REVIEW/'production-assets.jpg',quality=95)
(ROOT/'src/components/illustrations.json').write_text(json.dumps(catalog,indent=2)+'\n')
(REVIEW/'asset-manifest.json').write_text(json.dumps(catalog,indent=2)+'\n')
print(json.dumps({'assets':len(catalog),'bytes':sum(r['bytes']for r in catalog.values())}))
