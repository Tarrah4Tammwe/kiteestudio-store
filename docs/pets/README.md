# The pets

The nine pets in the members' room are small 3D models, turned into pictures. Each colour of each
pet is a handful of layers (tail, body, head, happy eyes, sleepy eyes) so the shop can move them
apart: breathing, blinking, wagging, tilting its head.

- `components/room/RealPet.tsx` puts the layers together. `lib/petPictures.ts` says where each one goes.
- The pictures are in `public/room/pets/<pet>/<colour>-<layer>.webp`, about 80 KB a colour.

## Changing one, or adding a colour or a pet

Everything is made with Blender's Python package, so there's nothing to install by hand:

```
mkdir -p /tmp/pets && cp docs/pets/* /tmp/pets && cd /tmp/pets
python3.13 -m venv v && v/bin/pip install bpy==5.3.1 pillow scipy scikit-image --extra-index-url https://pypi.org/simple
v/bin/python rabbit.py sand awake 10 55   # a quick look, saved as t.png
v/bin/python rabbit.py sand               # the finished layers, in out/rabbit
v/bin/python pack.py                      # crops them, saves them in the shop, writes lib/petPictures.ts
```

`lib.py` has the shared shapes, fur, feathers, eyes and lighting. There's one file per pet, with its
colours near the top. `boxes.json` says how big each pet's picture is, with its feet at 0,0. A new
colour also needs its line in `PETS` (lib/room.ts). `pack.py` rewrites every pet it finds in `out`,
so all nine need to be there, or their places will be missing from the list. The finished layers aren't
kept here because they're big: the owner's project files have a copy (`members-room/pets-source/out`).

Fur takes one to two minutes a colour. Skin, scales and feathers take 15 seconds or so.

Eyes sit in the face, never on it: a lid above (`droop`), a lid below (`low`), no ring all the way
round (`rim=0`), and a pupil that nearly fills the eye. If they look like marbles, move them back
into the head first, then make `low` smaller, which brings the lower lid up.
