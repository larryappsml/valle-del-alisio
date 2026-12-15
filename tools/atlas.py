"""Blender 4.3 -b --factory-startup --python tools/atlas.py
Build original meshes with BMesh. Orthographic, flat-shaded scan conversion at
native display resolution, with depth testing and no artificial outlines.
"""
from pathlib import Path
import bmesh, json, random, struct, zlib, sys
from mathutils import Matrix, Vector
from math import sin, cos, pi, ceil
root=Path(__file__).resolve().parents[1]
def mesh(op,**kw):
    m=bmesh.new()
    op(m,**kw)
    m.verts.index_update()
    data=([v.co.copy() for v in m.verts],[[v.index for v in f.verts] for f in m.faces])
    m.free()
    return data
cube=mesh(bmesh.ops.create_cube,size=1)
ico=mesh(bmesh.ops.create_icosphere,subdivisions=2,radius=1)
facet=mesh(bmesh.ops.create_icosphere,subdivisions=1,radius=1)
def cone(n,top):
    return mesh(bmesh.ops.create_cone,cap_ends=True,segments=n,radius1=1,radius2=top,depth=1)
cyl=cone(12,1)
tip=cone(10,.06)
trunk=cone(9,.7)
scale=3 if '--triple' in sys.argv else 2
W=1536*scale
rows=[]
regions={}
sx=sy=rowh=0
colors={}
def color(hexcode,light):
    key=(hexcode,light)
    if key not in colors:
        t=[.66,.79,.92,1.04,1.14][light]
        rr,gg,bb=bytes.fromhex(hexcode)
        colors[key]=bytes([min(255,int(rr*t)),min(255,int(gg*t)),min(255,int(bb*t)+(4-light)*4),255])
    return colors[key]
ink='4a2937';wood='ae5d33';gold='f6aa40';cream='ffdfa2';red='e55636';leaf='78b938';sea='348f91';slate='726879'
def begin(w=48,h=52,anchor=12,yaw=0,tilt=.40):
    global width,height,ay,buf,depth,view,world
    width,height,ay=w*scale,h*scale,(h-anchor)*scale
    buf={};depth={}
    view=Matrix.Rotation(tilt,4,'X') @ Matrix.Rotation(-yaw,4,'Z')
    world=Matrix.Identity(4)
def model(shape,c,x,y,z,w,d,h,rot=None):
    tr=view @ world @ Matrix.Translation((x,y,z))
    if rot is not None:tr=tr @ rot
    tr=tr @ Matrix.Diagonal((w,d,h,1))
    verts,faces=shape
    points=[tr @ v for v in verts]
    for face in faces:
        a,b,q=[points[i] for i in face[:3]]
        n=(b-a).cross(q-a)
        if n.y>=0:continue
        n.normalize()
        brightness=max(0,min(4,int(2.1+2.35*(-n.x*.57-n.y*.26+n.z*.73))))
        paint=color(c,brightness)
        vs=[(width*.5+scale*points[i].x,ay-scale*points[i].z,points[i].y) for i in face]
        scan={}
        for (u,v,z0),(a,b,z1) in zip(vs,vs[1:]+vs[:1]):
            for j in range(max(0,ceil(min(v,b)-.5)),min(height,ceil(max(v,b)-.5))):
                t=(j+.5-v)/(b-v)
                scan.setdefault(j,[]).append((u+t*(a-u),z0+t*(z1-z0)))
        for j,ends in scan.items():
            if len(ends)!=2:continue
            (u,v),(a,b)=sorted(ends)
            for i in range(max(0,ceil(u-.5)),min(width,ceil(a-.5))):
                z=v+(b-v)*(i+.5-u)/(a-u)
                if z<depth.get((i,j),999):
                    buf[i,j]=paint
                    depth[i,j]=z
def finish(id):
    global sx,sy,rowh
    # Pack to a whole logical pixel boundary for stable anchors at any zoom.
    left=min(x for x,y in buf)//scale*scale
    top=min(y for x,y in buf)//scale*scale
    w=(max(x for x,y in buf)//scale+1)*scale-left
    h=(max(y for x,y in buf)//scale+1)*scale-top
    if sx+w>W:sx=0;sy+=rowh;rowh=0
    rowh=max(rowh,h)
    while len(rows)<sy+h:rows.append(bytearray(4*W))
    for (x,y),p in buf.items():
        i=4*(sx+x-left);rows[sy+y-top][i:i+4]=p
    regions[id]=[sx,sy,w,h,(width//2-left)//scale,(ay-top)//scale]
    sx+=w
def box(*args):model(cube,*args)
def ball(*args):model(ico,*args)
def rod(c,a,b,r):
    a=Vector(a);b=Vector(b);v=b-a
    model(cyl,c,*((a+b)*.5),r,r,v.length,v.to_track_quat('Z','Y').to_matrix().to_4x4())
def R(theta,axis='Z'):return Matrix.Rotation(theta,4,axis)
rand=random.Random(741)
pick=rand.choice
rn=rand.uniform
for k in ['farmhouse','shop','forge','barn','villa']:
    begin(184,168,32,0,.35)
    roof={'forge':'497781','shop':'c94837','villa':'ce6b31','barn':'a53929'}.get(k,red)
    wall={'forge':'bc906e','barn':'c26036','villa':'ffe4a3'}.get(k,'ffce83')
    box(wall,0,0,29,100,60,54)
    box(wood,0,0,5,104,62,9)
    for i in range(12):
        box(pick(['b38265','ce9870','967369']),-46+8.3*i,-31,5,8,3,6)
    for x in [-49,-12,12,49]:box('834030',x,-31,30,4,5,51)
    for x in [-32,32]:
        box(ink,x,-32,32,23,4,25)
        box('53b2b7',x,-35,32,19,3,20)
        for t in [-8,0,8]:box(cream,x+t,-37,32,1.6,2,20)
        box(cream,x,-37,35,20,2,2)
        for d in [-1,1]:
            box(sea,x+14*d,-33,32,6,3,23)
            for j in range(5):box('256461',x+14*d,-35,25+j*4,6,2,1.4)
        box(wood,x,-36,18,26,10,7)
        for i in range(12):
            u=x+rn(-11,11)
            ball(leaf,u,-39,23,3,3,3)
            ball(pick([red,'ff7092',cream]),u,-41,rn(23,26),2,2,2)
    box(ink,0,-32,20,22,4,40)
    for i in range(5):box(wood,-8+i*4,-35,19,3.7,3,37)
    box('446575',0,-37,29,12,2,10)
    box(cream,0,-38,29,2,2,10)
    ball(gold,6,-38,16,2,2,2)
    for j in range(3):box('b77953',0,-36-j*5,6-2*j,29+j*4,6,3)
    for d in [-1,1]:
        for i in range(8):
            y=d*(i*5+2)
            box('853734',0,y,91-i*5,118,9,4,R(-d*pi/4,'X'))
            for j in range(15):
                u=j*8-56
                box(roof,u,y,93-i*5,7.8,8.5,3,R(-d*pi/4,'X'))
                if d==-1:box('b5452e' if k!='forge' else '305764',u,y-3,92-i*5,7.8,1,1.3)
                rod('ff8a43' if k!='forge' else '64949a',(u-3,y-d*3,97-i*5),(u-3,y+d*3,91-i*5),1.25)
        box(wood,0,d*41,54,123,5,6)
    rod(roof,(-61,0,97),(61,0,97),4)
    for i in range(10):box(wall,0,0,56+i*4,98,78-i*8,4)
    box('a74432',31,0,95,13,14,32);box('833c31',31,0,111,17,18,5)
    box('efa068',31,0,114,16,17,2)
    for i in range(7):box(wall,0,-24,67+i*3,38-5*i,29,4)
    for d in [-1,1]:
        box(roof,11*d,-24,79,34,36,5,R(d*.8,'Y'))
        rod('8b382c',(0,-43,92),(d*23,-43,67),3)
    box(wood,0,-41,67,23,5,3)
    box(wood,0,-40,74,16,4,15);box(sea,0,-43,74,11,2,11)
    box(cream,0,-45,74,2,1,11)
    if k in ['forge','shop']:
        for i in range(14):
            c=cream if i%2 else roof
            box(c,-52+i*8,-44,46,8,20,3,R(.36,'X'))
            box(c,-52+i*8,-53,40,8,2,7)
    finish(k)
for season,greens in enumerate([['3f943b','75b934','a4ce38'],['378a41','73ae28','9cbf29'],['b84627','e28624','edb435'],['67939d','acd3d9','d7edeb']]):
    for k in ['tree','fruit','oak','pine','bush']:
        begin(100,120,14)
        bush=k=='bush'
        if not bush:
            model(trunk,'8d4b32',0,0,25,7,7,50)
            for i in range(6):
                a=i*pi/3
                rod(wood,(0,0,17),(12*cos(a),12*sin(a),1),3)
                rod(wood,(0,0,24),(21*cos(a),21*sin(a),51),3)
        if k=='pine':
            for j in range(5):
                model(tip,greens[j%3],0,0,36+j*12,27-j*3,27-j*3,37)
                for i in range(11):
                    a=i*2*pi/11
                    model(tip,greens[(i+j)%3],(20-j*3)*cos(a),(20-j*3)*sin(a),28+j*12,7,7,15)
        else:
            for j in range(1 if bush else 3):
                for i in range(7):
                    a=i*2*pi/7
                    rad=9 if bush else 22-j*8
                    x,y=rad*cos(a),rad*sin(a)
                    z=10 if bush else 48+j*16+rn(-5,5)
                    w=9 if bush else rn(14,20)
                    ball(greens[j],x,y,z,w,w,w*.9)
                    for n in range(17):
                        a=rn(0,6.28);b=rn(-.3,1.3)
                        u=x+w*cos(a)*cos(b);v=y+w*sin(a)*cos(b);h=z+w*sin(b)
                        model(facet,greens[min(2,j+pick([0,1]))],u,v,h,w*.41,w*.4,w*.35)
                        if (k=='fruit' or bush) and n%4==0 and season!=3:
                            ball(red if bush else 'ff8425',u,v-w*.34,h,2.4,2.4,2.5)
        finish(k+str(season))
for k in ['wood','rock','stone','coal','gem','copper','amber','quartz','fence','rail','sign','chest','barrel','bed','table','bench','flower','weeds','portal','lantern','torch','chicken','duck','fish','slime','bat','spirit']:
    begin(64,72,17,0)
    if k=='rail':view=Matrix.Rotation(1.23,4,'X')
    if k=='wood':
        for y,z in [(-4,4),(4,4),(0,10)]:
            rod(wood,(-12,y,z),(11,y,z),4);rod(cream,(11,y,z),(12,y,z),3)
    elif k in ['rock','stone','coal','gem','copper','amber','quartz']:
        for i in range(7):
            model(facet,pick([slate,'867b84','635b68']),rn(-8,8),rn(-4,5),rn(3,8),8,7,7,R(rn(0,2)))
        if k not in ['rock','stone']:
            for i in range(4):model(trunk,dict(coal='30293d',gem='5bdaed',amber='ffb224',copper='ec7341',quartz='ffecec')[k],i*4-7,-3,13,3,3,12,R(rn(-.7,.7),'Y'))
    elif k in ['rail','fence','sign']:
        world=R(pi/2) if k=='rail' else world
        if k=='sign':
            box(wood,0,0,12,4,5,24)
            for j in range(2):box('d9934e',0,-2,15+j*6,28,5,5.8)
            box(ink,0,-5,19,16,2,2)
        else:
            for z in [6,14]:box(wood,0,0,z,35 if k=='rail' else 32,4,4)
            box(wood,-11,-2,10,7,7,20);box('e2a05c',-11,-2,20,8,8,2)
            for z in [6,14]:ball(ink,-11,-6,z,1,1,1)
    elif k=='barrel':
        model(cyl,wood,0,0,11,11,11,22)
        for z in [4,17]:model(cyl,slate,0,0,z,12,12,3)
        model(cyl,'e09a51',0,0,22,10,10,1)
    elif k=='chest':
        box(wood,0,0,10,26,17,20)
        box('e69947',0,0,17,28,19,6)
        for x in [-10,10]:box(ink,x,0,10,2,20,21)
        box(ink,0,-10,13,27,1,2);box(gold,0,-11,11,6,2,6)
    elif k in ['bed','table','bench']:
        w,d,h={'bed':(25,41,10),'table':(37,23,17),'bench':(28,12,10)}[k]
        for x in [-1,1]:
            for y in [-1,1]:box(wood,x*(w/2-3),y*(d/2-2),h*.5,4,4,h)
        for i in range(4):box('c97a39',0,d*(i-1.5)/4,h,w,d/4-.3,4)
        if k=='bed':
            box(wood,0,19,17,26,4,24);box(cream,0,0,15,24,39,7)
            ball('fff6de',0,11,21,10,6,4);box(sea,0,-7,19,25,27,5)
            box('68d3bd',0,3,22,25,4,2)
        if k=='table':
            box(cream,-5,0,20,16,13,2,R(.3));model(trunk,sea,10,0,23,4,4,8)
            ball(red,10,0,28,3,3,3)
    elif k in ['flower','weeds']:
        for i in range(14):
            x=rn(-12,12);y=rn(-6,6);z=rn(6,19)
            rod(leaf,(x,y,0),(x+2,y,z),1)
            model(facet,'4a913b',x,y,z*.45,2,2,z*.4,R(-.7,'Y'))
            if k=='flower' and i%2:ball(pick(['ff6681','fff3cd',gold]),x+2,y,z,3,2,2.6)
    elif k=='portal':
        box('251e32',0,0,13,32,10,27)
        for i in [-1,1]:box(wood,i*14,-6,14,5,6,30)
        box(wood,0,-6,29,39,7,6)
        for z in range(3):box('98745d',0,-8+z*4,z*3,25,5,3)
    elif k in ['torch','lantern']:
        rod(wood,(0,0,0),(0,0,19),2)
        model(cyl,ink,0,0,20,5,5,4);ball(gold,0,0,26,4,4,6)
        if k=='lantern':model(tip,ink,0,0,33,7,7,7)
    elif k in ['chicken','duck']:
        ball(cream,0,0,9,9,6,7)
        ball('238673' if k=='duck' else cream,7,0,16,5,5,5)
        box(gold,12,-1,15,6,5,2)
        ball(ink,9,-4,17,1.4,1.4,1.4)
        if k=='chicken':ball(red,7,0,21,4,2,2)
        for d in [-1,1]:rod(gold,(d*3,0,5),(d*3,-1,0),1)
    elif k=='fish':
        ball('41b8c2',0,0,10,11,5,7);model(tip,red,-11,0,10,6,6,8,R(pi/2,'Y'))
        ball(ink,6,-4,12,1.5,1.5,1.5)
    else:
        z=9 if k=='slime' else 17
        ball(dict(slime='77bf52',bat='8662ad',spirit='50d8e6')[k],0,0,z,11,8,10)
        for d in [-1,1]:
            ball(ink,4*d,-7,z+2,1.8,2,3)
            if k=='bat':
                model(facet,'6c4a99',d*14,0,z+4,10,4,6,R(-d*.5,'Y'))
                model(tip,ink,d*5,0,z+10,3,3,8)
            if k=='spirit':ball('97f5ff',d*5,0,7,3,3,6)
    finish(k)
for k,c in dict(turnip='ffe8ae',bean='98cf33',berry='f24268',melon='77b433',corn=gold,pumpkin='ff7831',radish=red,snowpea='61d993',frost='a35ebd',wheat='ecad30',wild='d32937').items():
    for stage in range(4):
        begin()
        tall=k in ['corn','wheat','bean','snowpea']
        for j in range(5+stage*2):
            x=rn(-9,9);y=rn(-5,5);z=rn(.55,1)*(5+stage*(8 if tall else 5))
            rod('447733',(x*.4,y,0),(x,y,z),1)
            model(facet,pick([leaf,'3d9739']),x,y,z,3,3,5,R(rn(-1,1),'Y'))
            if stage==3:
                if tall:ball(c,x,y-2,z,2,2,6)
                if k in ['berry','wild']:ball(c,x,y-3,z-3,3,3,3)
        if not tall and k not in ['berry','wild'] and stage>1:
            w=9 if stage==3 else 5
            ball(c,0,-7,7,w,w,w*.9)
            if k in ['melon','pumpkin']:
                for i in range(-1,2):ball(c,i*w*.67,-10,7,w*.52,w*.75,w*.91)
        finish(k+str(stage))
anchors={}
def smooth(t):
    t=min(1,max(0,t))
    return t*t*(3-2*t)

def actor(name,dir,pose,frame):
    global world
    begin(108,105,32,0,.32)
    world=R({'down':0,'up':pi,'right':pi/2,'left':-pi/2}[dir])
    key=name+dir+pose+str(frame)
    def anchor(v):
        p=view @ world @ Vector(v)
        anchors[key]=[round(p.x,2),round(-p.z,2)]
    shirt,hair={'player':('199b8c','87402c'),'vera':('bd3952','9c4325'),'maia':('b76031','413043'),'elio':('575096','dfcaa6'),'nil':('347da2','71605a')}[name]
    skin='ffb779'
    move=pose in ['walk','run']
    run=pose=='run'
    phase=frame/16 if move else 0
    swing=sin(phase*2*pi)
    low=pose in ['plant','harvest']
    heavy=pose in ['hoe','pickaxe','clear']
    # Anticipation, short accelerating stroke, contact on frame 9, recovery.
    wind=smooth(frame/5)*(1-smooth((frame-5)/4))
    drive=smooth((frame-5)/4)*(1-smooth((frame-10)/5))
    reach=smooth(frame/8)*(1-smooth((frame-10)/5))
    if move:
        h=(1.5 if run else .8)*cos(phase*4*pi)+(.9 if run else 0)
        lean=(5 if run else 1.5)+.6*swing
    elif pose=='idle':
        lean=0;h=.55*sin(frame*pi/4)
    elif low:
        h=-9*reach;lean=(11 if pose=='harvest' else 8)*reach
    elif heavy:
        lean=(7 if pose!='clear' else 4)*drive-3*wind
        h=1.5*wind-(3 if pose=='clear' else 5)*drive
    elif pose=='water':
        lean=4*reach;h=-2*reach
    else:
        lean=4*drive-2*wind;h=-2*drive
    for d in [-1,1]:
        t=(phase+(.5 if d<0 else 0))%1
        support=.38 if run else .5
        stride=(48 if run else 32)*support
        if move:
            # The planted foot moves back at the ground speed.
            air=max(0,(t-support)/(1-support))
            offset=stride*(min(t/support,1)-.5-smooth(air))
            lift=(8 if run else 4.5)*sin(pi*air)
        else:
            offset=-d*reach*3;lift=0
        foot=(d*3.4,offset,3+lift)
        hip=(d*3,0,14+h*.74)
        knee=(d*3.5,offset*.5-1.6-lift*.64-max(0,-h)*.59,8.5+lift*.62+h*.24)
        rod('3b456e',hip,knee,3.2);rod('394062',knee,foot,2.7)
        box('6a3431',foot[0],foot[1]-1,foot[2],6,9,5,R(.055*lift,'X'))
    ball(shirt,0,-lean*.5,19+h,8,6,9)
    model(cyl,'37446d',0,-lean*.4,14+h*.78,7.7,6,5)
    model(cyl,gold,0,-lean,24+h,7,6,3)
    for d in [-1,1]:
        shoulder=(d*6,-lean,22+h)
        hand=(d*8,-lean+d*(7 if run else 4)*cos(phase*2*pi) if move else -lean,15+h+(3 if run else 0))
        if heavy:
            hand=(d*3+3,-6-lean-3*drive+d*1.6,19+h+10*wind-2*drive+d)
        elif d==1:
            if low:hand=(5,-5-16*reach,15-11*reach)
            if pose=='water':hand=(6,-6-7*reach,16+4*reach)
            if pose=='fish':hand=(5,-7+6*wind-6*drive,19+9*wind-2*drive)
            if pose=='sword':hand=(7+4*wind-11*drive,-8-6*drive,19+6*wind-3*drive)
        elif low:hand=(-8,-3-10*reach,15-6*reach)
        elbow=(d*8,(shoulder[1]+hand[1])*.5+2,(shoulder[2]+hand[2])*.5-2)
        rod(shirt,shoulder,elbow,2.8);rod(skin,elbow,hand,2)
        ball(skin,*hand,2.5,2.6,2.8)
    x,y,z=hand
    if pose=='water':
        tilt=.92*smooth((frame-3)/5)*(1-smooth((frame-11)/4))
        model(cyl,sea,x,y,z-3,6,6,10,R(tilt,'X'))
        tipPos=(x,y-14,z+4-10*tilt)
        rod('65cbde',(x,y,z-4),tipPos,1.8);ball(cream,*tipPos,2,2,2)
        anchor(tipPos)
    elif low:
        if (pose=='plant')==(frame<9):ball(gold,x,y,z,3,3,3)
        anchor(hand)
    elif pose=='sword':
        a=1.35*wind-1.24*smooth((frame-7)/5)*(1-smooth((frame-12)/3))
        end=(x+sin(a)*24,y-cos(a)*24,z+11*wind-6*drive)
        rod('b6eef5',hand,end,1.8);rod(gold,(x-4,y,z),(x+4,y,z),1.4)
        anchor(end)
    elif heavy or pose=='fish':
        angle={'hoe':.66+1.24*wind-1.03*drive,'pickaxe':.83+1.48*wind-1.32*drive,'clear':.42+1.14*wind-.48*drive,'fish':.72+1.3*wind-.46*drive}[pose]
        length=30 if pose=='fish' else 20
        u,v=y-length*cos(angle),z+length*sin(angle)
        rod(wood,hand,(x,u,v),1.35)
        if pose!='fish':
            rod('9cadbd',(x-6,u,v),(x+6,u,v),2)
            if pose=='pickaxe':
                for sign in [-1,1]:rod('7190a3',(x+6*sign,u,v),(x+8*sign,u-2,v-3),1.4)
            else:box('809bae',x,u,v-3,10,3 if pose=='hoe' else 7,7,R(angle,'X'))
        anchor((x,u,v))
    ball(hair,0,1-lean,34+h,10,9,11)
    ball(skin,0,-lean-3,33+h,9.5,8,9)
    for d in [-1,1]:
        ball(ink,d*4,-lean-10,34+h,1.3,1.4,2.5)
        ball('ed8056',d*6,-lean-9,31+h,2,1.1,1)
        ball(hair,d*8,-lean-4,38+h,3,4,5)
    ball(hair,0,-lean,40+h,10,9,5)
    if name in ['player','nil']:
        hat='f4b437' if name=='player' else sea
        model(cyl,hat,0,-lean,41+h,14,13,2.6)
        model(trunk,hat,0,-lean,45+h,10,9,8)
        model(cyl,'be422e',0,-lean,43+h,10,9,2.3)
    if dir in ['left','right']:
        ball(ink,7 if dir=='right' else -7,-8-lean,34+h,1.5,1.35,2.4)
    if name=='vera':ball(red,8,-lean-6,41+h,4,4,4)
    if name=='maia':ball(hair,0,6-lean,44+h,6,6,6)
    if name=='elio':box(ink,0,-lean-11,35+h,14,1,1)
    finish(name+dir+pose+str(frame))
for direction in ['down','up','left','right']:
    for name in ['vera','nil','maia','elio','player']:
        for f in range(8):actor(name,direction,'idle',f)
    for pose in ['walk','run','hoe','pickaxe','clear','water','plant','harvest','sword','fish']:
        for f in range(16):actor('player',direction,pose,f)
# Additional foliage and ground swatches at the same projected resolution.
for j in range(1,6):
    begin()
    for i in range(8+j):
        x=rn(-12,12);y=rn(-6,6);z=rn(5,14+j)
        rod(leaf,(x,y,0),(x-2,y,z),1)
        model(facet,'469344',x,y,z*.45,2,2,z*.4,R(.7,'Y'))
        if i%2:ball(['ee5555','ffad31','f973ac','fef8de','af83df'][j-1],x-2,y,z,2.7,2,2.6)
    finish('flower'+str(j))
for kind in ['grass','darkGrass','sand','path','tilled','wet','mine','mineWall','stone','woodFloor','bridge','water']:
    for variant in range(8):
        begin(32,32,16,0,.52)
        if kind in ['stone','woodFloor','bridge']:
            box('795345' if kind!='stone' else '8e786c',0,0,-2,36,72,3)
            for i in range(4):
                if kind=='stone':
                    for j in range(-1,3):
                        box(pick(['ae997d','b19e86','bca890']),-8+j*16+i%2*8,-24+16*i,0,15,14,2)
                else:
                    box(pick(['ac6e40','b97845','b77e4b']),0,-24+16*i,0,32,15,2)
                    box('875037',rn(-12,12),-24+16*i,1.3,6,2,.5)
                    if kind=='bridge':
                        for x in [-12,12]:ball(slate,x,-24+16*i,1,1,1,1)
        elif kind in ['grass','darkGrass']:
            for i in range(3+variant):
                x,y=rn(-15,15),rn(-28,28)
                for d in [-1,0,1]:
                    model(facet,pick(['81b743','98c741','80b448']),x+2*d,y,1,.9,.8,rn(1,3),R(d*.4,'Y'))
        elif kind=='water':
            for i in range(7):
                ball(pick(['339eaa','42c0bc']),rn(-15,15),rn(-29,29),0,rn(2,6),1,.4)
        else:
            c=dict(sand='e6bc7e',path='d79858',tilled='ad592f',wet='794038',mine='65566a',mineWall='302949')[kind]
            for i in range(8+variant):
                model(facet,c,rn(-16,16),rn(-31,31),0,rn(1,4),rn(1,3),rn(.5,1.6))
        finish('tile'+kind+str(variant))
begin(112,110,24)
model(cyl,'957b75',0,0,5,45,43,9)
model(cyl,'e4b789',0,0,10,42,40,6)
model(cyl,'3bbfc4',0,0,14,37,35,3)
model(trunk,'b47a58',0,0,27,9,7,24)
model(cyl,'ecbd89',0,0,40,19,19,6)
model(cyl,'38bdb7',0,0,44,16,16,3)
ball('fdac4b',0,0,53,6,6,9)
for i in range(8):
    a=pi*i/4
    rod('9cefea',(15*cos(a),15*sin(a),44),(22*cos(a),22*sin(a),16),1)
finish('fountain')
def chunk(tag,data):
    return struct.pack('>I',len(data))+tag+data+struct.pack('>I',zlib.crc32(tag+data))
png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',W,len(rows),8,6,0,0,0))
png+=chunk(b'IDAT',zlib.compress(b''.join(b'\0'+r for r in rows),9))+chunk(b'IEND',b'')
suffix='3' if scale==3 else ''
(root/('atlas'+suffix+'.png')).write_bytes(png)
(root/('frames'+suffix+'.mjs')).write_text('// Generated by tools/atlas.py\nexport const frames='+json.dumps(regions,separators=(',',':'))+'\n')
if scale==2:
    (root/'anchors.mjs').write_text('// Generated by tools/atlas.py\nexport const anchors='+json.dumps(anchors,separators=(',',':'))+'\n')
print(len(regions),'sprites',len(png),'bytes')

