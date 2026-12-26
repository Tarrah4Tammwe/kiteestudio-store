# Crops every finished picture, saves it as webp in the shop, and writes where each one goes.
import sys,glob,os,json
from PIL import Image,ImageFilter,ImageChops
R='/home/user/kiteestudio-store/'; BOX=json.load(open('/tmp/pets/boxes.json')); out={}
for pet,b in BOX.items():
    files=sorted(glob.glob(f'/tmp/pets/out/{pet}/*.png'))
    if not files: continue
    small=min((Image.open(f).size for f in files)); open_=lambda f: (lambda a: a if a.size==small else a.resize(small,Image.LANCZOS))(Image.open(f))  # every colour at one size
    os.makedirs(R+'public/room/pets/'+pet,exist_ok=True); boxes={}
    for f in files:
        c,n=os.path.basename(f)[:-4].rsplit('-',1); a=open_(f); bb=a.getchannel('A').point(lambda v:255 if v>6 else 0).getbbox()
        if not bb: continue
        o=boxes.get(n); boxes[n]=(min(o[0],bb[0]),min(o[1],bb[1]),max(o[2],bb[2]),max(o[3],bb[3])) if o else bb
    k=small[0]/(b[2]-b[0])
    for f in files:
        c,n=os.path.basename(f)[:-4].rsplit('-',1); a=open_(f).crop(boxes[n])
        if n in('happy','asleep'):  # soft edges, so the shut eyes melt into the face
            m=Image.new('L',a.size,0); m.paste(255,(9,9,a.width-9,a.height-9)); m=m.filter(ImageFilter.GaussianBlur(4)); a.putalpha(ImageChops.multiply(a.getchannel('A'),m))
        a.save(R+f'public/room/pets/{pet}/{c}-{n}.webp',quality=86,alpha_quality=90,method=5)
    out[pet]={n:[round(v,1) for v in (bb[0]/k+b[0],bb[1]/k+b[1],(bb[2]-bb[0])/k,(bb[3]-bb[1])/k)] for n,bb in boxes.items()}
open(R+'lib/petPictures.ts','w').write('// Where each layer of each pet goes: x, y, width, height, with its feet at 0,0.\n// Written by docs/pets/pack.py along with the pictures in public/room/pets.\nexport const PET_LAYERS: Record<string, Record<string, readonly [number, number, number, number]>> = '+json.dumps(out,indent=2).replace('[\n      ','[').replace('"','\'')+';\n')
os.system(f'du -sh {R}public/room/pets; ls -la {R}public/room/pets/*/ | tail -1')
