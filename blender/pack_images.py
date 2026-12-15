# PROTOTYPE - NOT FOR PRODUCTION
# pack_images.py: writes assets/images.js, the game's pictures as data URLs, so the game opened
# straight from disk (file://) can still paint them into WebGL. Run after changing any picture.
# usage: python blender/pack_images.py   (from the game folder)
import base64, os
KEYS = ['hero', 'hero_face', 'title', 'wolf', 'salamander', 'yeti', 'bat', 'shaman', 'golem', 'boss']
out = {}
for k in KEYS:
    fn = os.path.join('assets', k + ('.jpg' if k == 'title' else '.png'))
    mime = 'image/jpeg' if fn.endswith('.jpg') else 'image/png'
    out[k] = 'data:%s;base64,%s' % (mime, base64.b64encode(open(fn, 'rb').read()).decode())
with open(os.path.join('assets', 'images.js'), 'w', encoding='utf-8') as f:
    f.write('// PROTOTYPE - NOT FOR PRODUCTION\n// Made by blender/pack_images.py: the pictures in assets/ as data URLs. Do not edit by hand.\nwindow.IMAGE_DATA = {\n')
    for k, v in out.items(): f.write('  %s: "%s",\n' % (k, v))
    f.write('};\n')
print('images.js', os.path.getsize(os.path.join('assets', 'images.js')))
