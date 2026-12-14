"""Update only Page 1's lower scene; never rewrite unrelated artwork."""
from pathlib import Path
import json
import numpy as np
from PIL import Image
from opening_scene_art import prepare_scene

ROOT=Path(__file__).resolve().parent.parent
path=ROOT/'public/assets/invitation/opening-scene.webp'
rgb,alpha,box=prepare_scene(ROOT/'design/reference/opening-approved-original.png')
image=Image.fromarray(np.dstack([rgb,np.uint8(np.clip(alpha,0,1)*255)]))
image.save(path,lossless=True,method=6)
manifest=ROOT/'src/components/illustrations.json'
catalog=json.loads(manifest.read_text())
record=catalog['opening/scene']
record.update(width=image.width,height=image.height,sourceBox=list(box),bytes=path.stat().st_size)
manifest.write_text(json.dumps(catalog,indent=2)+'\n')
review=ROOT/'design/opening-edge-fix'
review.mkdir(exist_ok=True)
sheet=Image.new('RGB',(image.width*2,image.height),'#fff2df')
sheet.paste(image,(0,0),image)
contrast=Image.new('RGB',image.size,'#779696');contrast.paste(image,(0,0),image)
sheet.paste(contrast,(image.width,0));sheet.save(review/'clean-scene.jpg',quality=96)
print(json.dumps({'updated':str(path),'width':image.width,'height':image.height,'bytes':path.stat().st_size}))
