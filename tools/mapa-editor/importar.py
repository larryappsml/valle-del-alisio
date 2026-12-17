"""Rebuild playable tilemap art from the two native editor files, not a PNG screenshot.
Usage: python tools/mapa-editor/importar.py OESTE.tilemap.json ESTE.tilemap.json piezas-y-posiciones.json
"""
from collections import defaultdict
from functools import lru_cache
import argparse, base64, hashlib, io, json
from pathlib import Path
from PIL import Image

cli=argparse.ArgumentParser()
cli.add_argument('oeste',type=Path);cli.add_argument('este',type=Path);cli.add_argument('piezas',type=Path)
opts=cli.parse_args()
root=Path(__file__).resolve().parents[2];out=root/'assets/mapa-editor';out.mkdir(exist_ok=True)
S=16; W=144;H=192
LAYER_GROUND='Suelo, caminos, relieve y agua'
LAYER_STEPS='Escaleras y piedra labrada'
ART=('Detalles colocados a mano','Elementos elevados','Senderos: bancos y cerezos')
tiles={}; placements=defaultdict(dict); docs=[]
pieces=json.loads(opts.piezas.read_text())
index={key:(su,sv,w,h) for key,su,sv,w,h,_ in pieces['indice']}
for offset,fp in [(0,opts.oeste),(W,opts.este)]:
    doc=json.loads(fp.read_bytes()); md=doc['metadata']
    assert (md['width'],md['height'],md['tileSize'])==(W,H,S) and doc['app']=='tilelab'
    sheets={str(t['id']):t for t in doc['tilesets']}
    names={k:t['name'] for k,t in sheets.items()}
    terrain=Image.new('RGBA',(W*S,H*S))
    @lru_cache(maxsize=48_000)
    def cell_img(t,u,v):
        meta=sheets[str(t)]
        assert meta['tileHeight']==meta['tileWidth']==S
        return this_sheet(t).crop((u*S,v*S,(u+1)*S,(v+1)*S))
    @lru_cache(maxsize=15)
    def this_sheet(t):
        uri=sheets[str(t)]['imageData']
        bio=io.BytesIO(base64.b64decode(uri.split(',',1)[1]))
        return Image.open(bio).convert('RGBA')
    def coords(c):
        assert not any(c.get(k,False) for k in ('rotation','flipH','flipV')), 'A rotated or flipped tile requires adding transform support.'
        return c['tilesetId'],c['tileX'],c['tileY']
    ls={l['name']:l for l in doc['layers'] if l['visible']}
    for layer_name in [LAYER_GROUND,LAYER_STEPS]:
        for y,row in enumerate(ls[layer_name]['data']):
            for x,c in enumerate(row):
                if c:
                    chip=cell_img(*coords(c))
                    if layer_name==LAYER_GROUND:terrain.paste(chip,(x*S,y*S))
                    else:terrain.alpha_composite(chip,(x*S,y*S))
    assert terrain.getchannel('A').getextrema()==(255,255)
    side='oeste' if offset==0 else 'este'
    terrain.convert('RGB').save(out/f'terreno-{side}.png',compress_level=8)
    for name in ART:
        if name not in ls:continue
        pl=placements[name]
        for y,row in enumerate(ls[name]['data']):
            for x,c in enumerate(row):
                if c:
                    tid,u,v=coords(c);key=(names[str(tid)],u,v)
                    image=cell_img(tid,u,v)
                    if not image.getchannel('A').getbbox():continue
                    if key not in tiles:tiles[key]=image
                    else:assert tiles[key].tobytes()==image.tobytes()
                    pl[x+offset,y]=key
    docs.append({'lado':side,'celdasSuelo':W*H,'sha256':hashlib.sha256(fp.read_bytes()).hexdigest()})

# Respect the exact final layer cells. Use the editor stamp anchors where available
# so trees, awnings and stands keep consistent depth across their individual tiles.
groups=[]
def take(name,where,bottom=None, high=False, key=''):
    source=placements[name];selected=[]
    for x,y in where:
        if (x,y) in source:selected.append([x,y,source.pop((x,y))])
    if not selected:return
    groups.append([min(q[0] for q in selected),bottom if bottom is not None else max(q[1] for q in selected),int(high),selected,key])
groupSheet='Alisio · relieve, plazas, agua y feria'
for key,x,y,lvl in reversed(pieces['coordenadas']):
    if lvl not in (1,2):continue
    u,v,w,h=index[key]
    name=ART[0] if lvl==1 else ART[1]
    sel=[(x+i,y+j) for j in range(h) for i in range(w) if placements[name].get((x+i,y+j))==(groupSheet,u+i,v+j)]
    take(name,sel,y+h-1,lvl==2,key)
for name in ART:
    p=placements[name]
    while p:
        seed=min(p,key=lambda q:(q[1],q[0])); k=p[seed]
        todo=[seed];seen={seed}
        for x,y in todo:
            _,u,v=k
            for z in [(x+1,y),(x-1,y),(x,y+1),(x,y-1)]:
                if z not in seen and p.get(z)==(k[0],u+z[0]-seed[0],v+z[1]-seed[1]):
                    seen.add(z);todo.append(z)
        take(name,todo,high=name==ART[1],key='sendero' if name==ART[2] else 'detalle')
# Compact atlas, native 16×16, and explicit position/depth (not a painted panorama).
atlas=Image.new('RGBA',(S*48,S*((len(tiles)+47)//48)))
pins={}
for n,(k,img) in enumerate(tiles.items()):
    x,y=n%48*S,n//48*S
    atlas.paste(img,(x,y));pins[k]=n
atlas.save(out/'detalles.png',compress_level=8)
objects=[[x,y,high,[[u,v,pins[k]] for u,v,k in chips],key] for x,y,high,chips,key in groups]
encoded=lambda v: json.dumps(v,ensure_ascii=False,separators=(',',':'))
stats={'fuente':docs,'celdasDetalles':sum(len(q[3]) for q in objects),'objetos':len(objects),'atlasColumnas':48}
(root/'mapa-editor-datos.mjs').write_text('/* Generado por tools/mapa-editor/importar.py. */\nexport const IMPORTACION='+encoded(stats)+';\nexport const OBJETOS='+encoded(objects)+';\n',encoding='utf-8')
print(stats)
