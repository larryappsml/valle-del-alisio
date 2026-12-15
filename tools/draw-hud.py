"""Original 1-px plates for the Alisio instrument set. Regenerate: python3 tools/draw-hud.py."""
from pathlib import Path
from urllib.parse import quote

colors={
    'i':'#382e2c','d':'#563831','o':'#815037','r':'#a66a45','b':'#c99155','g':'#e6b778','l':'#ffdaa0',
    'p':'#fff0c8','q':'#f2dfb6','s':'#b69b6b','t':'#426652','T':'#294841','S':'#759585',
    'L':'#abc5a0','e':'#cdd789','E':'#8fa854','D':'#546f47','n':'#f8f2d5','y':'#a04f4e','Y':'#e29772'
}
art={}
class Tile:
    def __init__(self,w,h):
        self.w,self.h=w,h
        self.a=[['.']*w for _ in range(h)]
    def rect(self,x,y,w,h,c):
        assert x>=0 and y>=0 and x+w<=self.w and y+h<=self.h,(x,y,w,h,self.w,self.h)
        for j in range(y,y+h):
            self.a[j][x:x+w]=[c]*w
    def mark(self,x,y,rows):
        for j,row in enumerate(rows):
            for i,c in enumerate(row):
                if c!='.': self.rect(x+i,y+j,1,1,c)
    def frame(self,x,y,w,h,c):
        self.rect(x+2,y,w-4,h,c);self.rect(x+1,y+1,w-2,h-2,c);self.rect(x,y+2,w,h-4,c)
    def svg(self):
        paths={}
        grid=[r[:] for r in self.a]
        for y,row in enumerate(grid):
            for x,c in enumerate(row):
                if c=='.': continue
                end=x+1
                while end<self.w and row[end]==c: end+=1
                bottom=y+1
                while bottom<self.h and all(t==c for t in grid[bottom][x:end]): bottom+=1
                w,h=end-x,bottom-y
                for yy in range(y,bottom): grid[yy][x:end]=['.']*w
                paths.setdefault(c,[]).append(f'M{x} {y}h{w}v{h}h-{w}z')
        html=f'<svg xmlns="http://www.w3.org/2000/svg" width="{self.w}" height="{self.h}" viewBox="0 0 {self.w} {self.h}" shape-rendering="crispEdges">'
        return html+''.join(f'<path fill="{colors[k]}" d="{"".join(p)}"/>' for k,p in paths.items())+'</svg>'

# Oak board, with stepped feet, bronze seam and individual edge marks.
a=Tile(52,26)
for x,y,w,h,k in [(0,2,52,24,'i'),(0,0,52,24,'d'),(1,1,50,22,'o'),(2,2,48,20,'r'),(3,3,46,18,'b'),(4,4,44,16,'o'),(5,5,42,14,'d'),(6,6,40,12,'o')]:
    a.frame(x,y,w,h,k)
a.rect(6,2,40,1,'g');a.rect(10,21,32,1,'d')
for x,y in [(2,9),(45,9),(2,16),(45,16)]:
    a.mark(x,y,['.g..','gbg.','.ri.','..i.'])
for x in [9,20,27,34]:
    a.mark(x,3,['..r..','..rrb'])
    a.mark(x,19,['..r..','...r.'])
art['board']=a

# Paper with folded edges, pixel trails and a leaf pin.
a=Tile(36,24)
for x,y,w,h,k in [(0,2,36,22,'i'),(0,0,36,22,'d'),(1,1,34,20,'b'),(2,2,32,18,'s'),(3,3,30,16,'q'),(4,3,28,15,'p')]:
    a.frame(x,y,w,h,k)
a.mark(2,3,['.lg.','lbgo','bgor','.or.']);a.mark(28,15,['....b','.SSb.','..SD.','.tD..'])
art['paper']=a

# Enamel / bronze pressable tiles. Each frame has separately cut corners and studs.
for name,mid,top,bevel,low in [('enamel','t','S','L','T'),('brass','g','l','p','o'),('slate','d','o','b','i')]:
    for pressed in [False,True]:
        a=Tile(32,20)
        a.frame(0,1,32,19,'i')
        a.frame(0,1 if pressed else 0,32,18,'i')
        a.frame(1,2 if pressed else 1,30,16,low)
        a.frame(2,3 if pressed else 2,28,14,mid)
        y=3 if pressed else 2
        a.rect(5,y,22,1,top);a.rect(7,y+1,18,1,bevel)
        a.rect(6,y+12,20,1,low)
        for x in [3,26]:
            a.mark(x,y+6,['.g.','lbb','.o.'])
        a.mark(7,y+10,['..'+top+'..','.'+top+'...'])
        a.mark(20,y+4,['....'+top,'...'+top+'.'])
        art[name+('-pressed' if pressed else '')]=a

# Pockets: unfilled, item lined, and selected (triangular stitching).
for name,f,b in [('pocket','p','s'),('empty','b','o'),('selected','g','r')]:
    a=Tile(24,22)
    a.frame(0,0,24,22,'i');a.frame(1,1,22,20,'d');a.frame(2,2,20,18,b);a.frame(3,3,18,16,f)
    a.rect(5,3,14,1,'l');a.rect(5,18,14,1,b)
    for x in [4,17]:a.mark(x,16,['l.l','.b.'])
    if name=='selected':a.mark(8,1,['lllgglll','.llbbll.','...oo...'])
    art[name]=a

# Sprouting olive medallion.
a=Tile(24,24)
a.frame(0,1,24,23,'i');a.frame(1,1,22,21,'d');a.frame(2,2,20,19,'b');a.frame(3,3,18,17,'g');a.frame(4,4,16,15,'T');a.frame(5,5,14,13,'t')
a.mark(4,4,[
'.....L....pn....','..L..S..pont....','..SS....bn......','...tL...g....e..',
'....SS..l..eLSS.','......St..eLSS..','.SS...St.eSSS...','.eLSS.SLeSS.....',
'...eLSSLS.......','.....eSL......S.','....eLL...bY....','...LS.S..YYr....',
'..Lt..S..YYy....','..t..SS...yo....','.t.SLS.....o....'
])
a.mark(8,19,['s..g..s.','.llllll.'])
art['crest']=a

# Stitched grid; actual marks at the scale of the belt.
a=Tile(16,6)
a.mark(0,0,['................','.q..b...q..b....','..q..b...q..b...','...o..o...o..o..',
          '..o......o......','................'])
art['thread']=a
# Gear and hand icon; directional compass plate uses a 16-cell grid.
for name,rows in {
'gear':['................','......ii........','...i..gg..i.....','..igi.gggi gi...'.replace(' ',''),'..oggbbbgggi....','...gbdiobgg.....','.iggbd..dbggi...','.igbdo..odggi...','...ggdoodbg.....','..oggbbbgggi....','..igi.gggiigi...','...i..gg..i.....','......ii........','................','................','................'],
'hand':['................','......di........','.....dlidii.....','.....dlibgi.....','.....dlibgiid...','...i.dlibgiglio.','..dgdglgbgiglio.','..dgllggbgbglio.','...dgllggbgblio.','...dgggggggbi...','....dgggggbi....','.....dbgbbi.....','.....dorrdi.....','.....dLLLLi.....','.....iiiiii.....','................'],
'petal':['................','.......ii.......','......ill i.....'.replace(' ',''),'.....ilggi......','..ii..igii..ii..','.ilgi..ii..igli.','ilggi..tt..iggli','ilgggi.tS.igggli','.iggggiS iggggi.'.replace(' ',''),'..iiitSSStiii...','.....SttLS......','.....tTtSt......','....iibTbi......','....igbgbi......','....iobobi......','.....iii........']
}.items():
    a=Tile(16,16);a.mark(0,0,rows);art[name]=a

def compass(r,knob=False):
    a=Tile(r,r);m=r//2
    for j in range(r):
        for x in range(r):
            u,v=x-m,j-m; q=u*u+v*v
            c=('.' if q>(m-1)**2 else 'i' if q>(m-2)**2 else 'g' if q>(m-3)**2 else
               ('b' if v>3 else 'p') if knob else
               'T' if q>(m-5)**2 else 'S' if q>(m-6)**2 else 't')
            if c!='.':a.rect(x,j,1,1,c)
    if knob:
        a.mark(m-4,m-4,['...i....','..ili...','.ilbbi..','ilbbboi.','ibbooi..','.ioi....','..i.....'])
    else:
        for x,y,ch in [(m-2,4,'l'),(m-2,r-9,'b'),(4,m-2,'l'),(r-9,m-2,'b')]:
            a.mark(x,y,['..i..','.i'+ch+'i.','i'+ch+ch+ch+'i','.i'+ch+'i.','..i..'])
    return a
art['compass']=compass(36)
art['thumb']=compass(18,True)

a=Tile(6,8); a.mark(0,0,['eeeeee','eeeeee','eennne','EEEEEe','EEEEEe','EEEEED','DDDDDD','DDDDDD']);art['energy']=a

output='/* Generated from tools/draw-hud.py · each path consists of integer pixel runs. */\n:root {\n'
for k,v in art.items():output+=f' --hud-{k}:url("data:image/svg+xml,{quote(v.svg(),safe="/=:")}");\n'
Path('hud-art.css').write_text(output+'}\n')
