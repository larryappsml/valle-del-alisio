"""Compile original gate sheet and the local Alisio character gallery without executing HTML."""
from PIL import Image,ImageFilter,ImageEnhance
import io,base64,json,sys
from pathlib import Path
src=Path(sys.argv[1])
cast=json.loads(Path(sys.argv[2]).read_text(encoding='utf8').split('id="cast">')[1].split('</script>')[0])
assert len(set(a['id'] for a in cast))==44
sheet=Image.new('RGBA',(128,64*44))
view=Image.new('RGB',(768,11*68),'#eeddbc')
for j,c in enumerate(cast):
 for i,p in enumerate(c['poses']):
  pic=Image.open(io.BytesIO(base64.b64decode(p['src'].split(',')[1]))).convert('RGBA')
  assert pic.size==((64,64) if not i else (16,32)),pic.size
  sheet.paste(pic,((48+i*16) if i else 0,j*64))
  if i:
   # Native idle breathing. Keep soles fixed and lower shoulders by one row.
   frame=Image.new('RGBA',(16,32))
   frame.paste(pic.crop((0,0,16,19)),(0,1))
   frame.paste(pic.crop((0,20,16,32)),(0,20))
   sheet.paste(frame,(48+i*16,j*64+32))
   pic=pic.resize((32,64),Image.Resampling.NEAREST)
  view.paste(pic,(192*(j%4)+(32+i*32 if i else 0),68*(j//4)),pic)
view.save('docs/astra/reparto-042.png')
sheet.save('assets/reparto-042.png')
Path('reparto-ids.mjs').write_text('export const castIds='+json.dumps([c['id'] for c in cast])+';\n')
def sprite(pic,w,h):
 small=pic.resize((w,h),Image.Resampling.LANCZOS)
 colors=small.convert('RGB').filter(ImageFilter.UnsharpMask(1,80,4)).quantize(54,dither=Image.Dither.NONE).convert('RGBA')
 return Image.composite(colors,Image.new('RGBA',(w,h)),small.getchannel('A').point(lambda v:255 if v>=135 else 0))
im=Image.open(src/'portal42.png').convert('RGBA')
sizes=[(130,113),(122,96),(23,52),(47,68),(64,34),(64,39),(80,45),(38,32),(36,20),(46,23),(26,13),(36,58),(32,17),(32,19),(6,17),(16,19)]
names='puerta arco pilar palmera muro rosal gradas esquina alcorque romero lavanda luz cerca cancela poste hoja'.split()
out=Image.new('RGBA',(560,480))
for i,(w,h) in enumerate(sizes):
 j=i//4;k=i%4
 xs=[[0,387,756,988,1269],[0,318,633,977,1269],[0,284,632,989,1269],[0,370,740,902,1269]][j]
 ys=[0,397,669,1001,1240]
 p=im.crop((xs[k],ys[j],xs[k+1],ys[j+1]))
 p=p.crop(p.getchannel('A').point(lambda v:255 if v>140 else 0).getbbox())
 out.paste(sprite(p,w,h),(140*k,120*j))
out.save('assets/portales-042.png')
Path('portales-rects.mjs').write_text('export const portals='+json.dumps({n:[140*(i%4),120*(i//4),*sizes[i]] for i,n in enumerate(names)})+';\n')


# Horizontal cliff bands are sampled by world column and vertical distance to the foot.
stone=Image.open(src/'riscos42.png').convert('RGBA')
data=[]
for top,end in [(22,174),(203,354),(381,534),(553,709)]:
 rock=sprite(stone.crop((14,top,2158,end)),512,40)
 data.append(base64.b64encode(rock.tobytes()).decode())
Path('riscos-arte.mjs').write_text('export const strata='+json.dumps(data)+'.map(s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0)));\n')

room=Image.open(src/'salas42.png').convert('RGBA')
items=Image.new('RGBA',(128,128))
for i,size in enumerate([(24,25),(20,23),(26,30),(19,23),(21,23),(20,23),(19,23),(19,24),(24,17),(13,15),(16,12),(14,17)]+[(19,24)]*4):
 x=i%4;y=i//4
 xs=[0,318,633,937,1254] if y!=2 else [0,350,630,941,1254]
 ys=[0,337,660,921,1254]
 tile=room.crop((xs[x],ys[y],xs[x+1],ys[y+1]))
 obj=sprite(tile.crop(tile.getchannel('A').point(lambda a:255 if a>140 else 0).getbbox()),*size)
 items.paste(obj,(x*32+16-size[0]//2,y*32+32-size[1]))
items.save('assets/salas-042.png')
