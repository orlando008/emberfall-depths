"""Draws every Rogue sprite and packs them into two atlases.

Run: python3 tools/rogue_art.py   (needs Pillow, takes a few minutes)
Shapes are functions of a 64 x 64 body space, y down. Each pixel takes the
color that covers most of it, then each part gets a one pixel outline.
"""
import math,os,sys
from multiprocessing import Pool
from PIL import Image
H=lambda s:tuple(int(s[i:i+2],16) for i in(0,2,4))+(255,)
P=lambda s:[H(c) for c in s.split()]
def ramp(r,t):return r[max(0,min(len(r)-1,int(t*len(r))))]
def sd(x,y,a,b):
    dx,dy=b[0]-a[0],b[1]-a[1];t=max(0,min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)))
    return math.hypot(x-a[0]-dx*t,y-a[1]-dy*t),t
def side(x,y,a,b):return (b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0])
def inside(x,y,pts):
    c=False;n=len(pts)
    for i in range(n):
        (x1,y1),(x2,y2)=pts[i],pts[i-1]
        if (y1>y)!=(y2>y) and x<(x2-x1)*(y-y1)/(y2-y1)+x1:c=not c
    return c
def edge(x,y,pts):return min(sd(x,y,pts[i-1],pts[i])[0] for i in range(len(pts)))
def ball(x,y,cx,cy,rx,ry):return ((x-cx)/rx)**2+((y-cy)/ry)**2
TEAL=P('05222c 0a3f47 0e6467 188f89 2fc3ae 86f0d8 d8fff2');SK=P('5a3036 95584a d18f67 f3c594 ffe3bd')
MSK=P('0d0b1a 19172d 2a2847 403f68 5f6190 8d92bd');EYE=P('0b3d24 1fae3a 6dff4a d6ff9e ffffff')
def smooth(pts,closed=True,n=8):
    o=[];L=len(pts)
    for i in range(L if closed else L-1):
        g=lambda k:pts[k%L] if closed else pts[max(0,min(L-1,k))]
        a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
        for s in range(n):
            t=s/n;o.append(tuple(.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t**3) for k in(0,1)))
    return o if closed else o+[pts[-1]]
HOOD=smooth([(-24,16.5),(-17,20.5),(-8,23.6),(2,22.6),(10.5,17.6),(16.6,9.5),(19.2,0),(18,-9),(14.6,-15),(-15,-15),(-18.6,-8),(-19.8,0),(-18.4,7.5),(-17.6,12)])
COWL=smooth([(-15,-12),(-6,-15.5),(4,-17),(12,-15),(16,-11.5),(20.5,-17),(21.5,-23),(12,-25),(0,-25.6),(-13,-25),(-22.5,-23),(-21,-17)])
FACE=smooth([(-9.5,3),(-5.5,9.6),(3.5,12.4),(11.5,9.4),(15.4,2.6),(14.6,-6),(10.4,-12.6),(4.5,-15.6),(-3,-13),(-8,-6)])
FOLD=[smooth(p,False) for p in([(-17,17.5),(-13.5,11),(-13.6,3),(-15,-5),(-13,-13)],[(-9,21),(-8.4,15),(-11.5,8.5)],[(1,20.5),(3.5,16.6),(9.5,14.2)])]
CF=[smooth(p,False) for p in([(-17,-14.5),(-8,-19.5),(2,-21),(5,-20.4)],[(-20.5,-19.5),(-11,-23.5),(-1,-24)],[(17,-14.5),(12,-19),(6.5,-20.6)],[(20,-20),(14,-23.2),(9,-23.6)])]
def near(x,y,line):
    best=(9e9,0)
    for a,b in zip(line,line[1:]):
        d,_=sd(x,y,a,b)
        if d<best[0]:best=(d,side(x,y,a,b))
    return best
def head(x,y,big=True):
    fx=x-5
    # gold circlet: a thick band, a gem and leaf points
    band=8.2-.03*(x-4)**2*(1 if x<4 else 1.1)
    if TIER and -9.5<x<16:
        q=abs(x-5.4)+abs(y-band-.9)*.8
        if q<2.5:return GRN[5] if x<5.1 and y>band+.6 else GRN[4] if x<6.2 else GRN[2]
        if q<3.7:return ramp(GLD,.86 if x<5.4 else .5)
        for a,b,w in(((-1.4,8),(-7.4,13.6),1.7),((10.4,7.2),(14.6,12.2),1.5)) if big else ():
            d,t=sd(x,y,a,b)
            if d<w*math.sin(math.pi*(.25+.72*t)):return ramp(GLD,.8 if side(x,y,a,b)<0 else .42)
        if abs(y-band)<1.3 and inside(x,y,FACE):return ramp(GLD,(.72 if y>band else .36)-max(0,x-6)*.015)
    if inside(x,y,FACE):
        # mask rising over the nose
        top=-2.9+2.3*math.exp(-((x-7.6)/2.7)**2)-.012*(x-6)**2
        if y<top:
            if top-y<.95:return ramp(MSK,.98 if x<8.4 else .62)
            t=.56-(x-3)*.038+(y+8)*.02
            if x>8.1:t-=.2
            for f in(((-7.5,-5.6),(1,-8.6),(7.6,-6.2)),((-5.4,-9.6),(1.5,-12),(7.4,-9.4)),((14.6,-5),(11,-7.6),(8.6,-6.2))) if big else (((-7,-7.4),(1,-9.8),(8,-8)),):
                d,s=near(x,y,f)
                if d<(.55 if big else .95):return MSK[0] if big else MSK[1]
                if d<1.5 and s<0:t+=.16
            return ramp(MSK,t)
        for ex,w,k in((-.8,4.3,-1),(11.0,3.0,1)):
            X=(x-ex)/w
            if abs(X)<1:
                Y=y-1.5;up=1.75+1.0*X*k-.7*X*X;lo=-1.3+1.2*X*X
                if lo<Y<up:
                    u=x-ex-.7
                    if abs(u)<.95:return EYE[4] if Y>-.1 and u<.3 else EYE[3]
                    return EYE[2] if abs(X)<.72 else EYE[1]
                if up<=Y<up+1.5:return MSK[0]
                if lo-.9<Y<=lo:return SK[1] if abs(X)>.6 else EYE[0]
        # stern brows, nose bridge, hood shadow
        pass
        if 5.4<x<7.0 and y<3.6:return SK[3]
        if 7.0<=x<8.2 and y<3.6:return SK[1]
        if y>4.4:return SK[0]
        return SK[1] if x<-4.6 or x>12.6 or y>2.6 else SK[2]
    e=edge(x,y,FACE) if inside(x,y,HOOD) or inside(x,y,COWL) else 9
    if inside(x,y,HOOD) and (y>-13 or e<3):
        if e<.8:return TEAL[0]
        if e<2.9:                          # turned hem
            l=.6-(x-3)*.018+(y)*.012
            return ramp(TEAL,l+.12 if e>1.9 else l)
        if e<3.7:return TEAL[1]
        h=edge(x,y,HOOD)
        t=.36-x*.014+y*.007
        for f in FOLD:
            d,s=near(x,y,f)
            if d<.6:return TEAL[1]
            if d<2.4:t+=.15 if s<0 else -.1
        if h<1.0 and y>2 and x<13:return TEAL[5] if x<8 else TEAL[4]
        if h<2.6 and x>9:t-=.12
        return ramp(TEAL,max(.16,min(t,.7)))
    if inside(x,y,COWL):
        # leaf clasp
        p=[(5.4,-16.6),(9.2,-20.4),(5.4,-25),(1.6,-20.4)]
        if inside(x,y,p):
            if edge(x,y,p)<1:return ramp(GLD,.88 if x<5.4 else .5)
            return GRN[4] if x<5.4 else GRN[2]
        if edge(x,y,p)<.8:return TEAL[0]
        t=.34-x*.012+(y+20)*.02
        for f in CF:
            d,s=near(x,y,f)
            if d<.6:return TEAL[0]
            if d<1.9:t+=.17 if s>0 else -.1
        if edge(x,y,COWL)<.9 and y>-19:return TEAL[4] if x<0 else TEAL[2]
        return ramp(TEAL,t)

ST=P('34385a 6a7196 a3adca d8e1f0 ffffff');CL=P('0c0b18 1b1a30 2d2c4a 454569 676a92');OUT=H('110f1d')
# Leather, trim and gem colors for the five armors.
ARMOR=[
 (P('1c1416 352622 54402f 76593f 967653 b8996f'),P('2b2422 4a3f38 6b5c4c 8a7860 a8967a c4b698'),P('2b2422 4a3f38 6b5c4c 8a7860 a8967a c4b698')),
 (P('1d1018 3a2023 5f3529 875034 b57a48 dcab74'),P('5a2c1c 8f4c20 cf8429 f7bd45 ffe58a fffbe0'),P('10301f 1c5230 2f7d3d 56ab49 95d65f dcf79a')),
 (P('160d14 2d1a20 48282a 683b33 8b553f b58160'),P('3d3b5c 6b6d92 9ba3c4 cfd8ea f4f8ff ffffff'),P('0f1d4a 1b3a80 2c63b8 4b97e4 8fd0fb def6ff')),
 (P('0e0b1c 1d1836 2f2752 463a73 64549a 8f7fc9'),P('2a1747 4b2a80 7a4bc0 a97bea d2b0ff f3e6ff'),P('3a0f3f 6d1c70 b034a8 ea62d3 ffa9ec ffe6fb')),
 (P('070c16 101b2b 1b2e44 2a4763 3f688a 6c9cc0'),P('0c4a4a 128a7c 22cfae 6ff5d2 c4fff0 ffffff'),P('0d4560 1578a0 23b9e0 6fe6ff c8f8ff ffffff'))]
TIER=1;LE,GLD,GRN=ARMOR[1]
def wear(t):
    global TIER,LE,GLD,GRN
    TIER=t;LE,GLD,GRN=ARMOR[t]
VIO=P('1d1036 3a2168 5c33a0 8a55d6 c08bff f0dcff');FNG=P('05302a 0c6b4e 17a86a 4be388 b2ffb0 ffffff')
IRN=P('2b2a36 4a4a5c 6f7186 979ab0 c3c6d6 e6e8f2')
LEN=[0,15,17,18,18.6,19.4]
def dagger(x,y,h,d,W):
    L=LEN[W];ux,uy=d
    v=(x-h[0])*ux+(y-h[1])*uy;u=(x-h[0])*uy-(y-h[1])*ux
    if u*u+v*v>500:return None
    G=IRN if W==1 else ST if W==3 else VIO if W==4 else FNG if W==5 else ARMOR[1][1]
    if 2.3<v<3.9 and abs(u)<(2.5 if W==1 else 3.3):return ramp(G,.72-u*.09*(1 if uy<0 else -1))
    if W>=4 and 1.4<v<=2.6 and 2.3<abs(u)<3.7:return G[3]
    if v>=3.9 and v<L:
        t=(v-3.9)/(L-3.9);lit=(u<0)==(uy<0)
        c=0 if W<4 else (2.1 if W==4 else 2.8)*math.sin(t*math.pi*.8)*(-1 if uy<0 else 1)
        w=(1.45 if W==1 else 1.85 if W<4 else 2.05)*min(1,(L-v)/(4.2 if W<4 else 8))
        if W==3 and not lit:w*=1.35 if v%2.6<1.3 else .7
        if abs(u-c)<w:
            B={1:IRN,4:VIO,5:FNG}.get(W,None)
            if B:return B[4] if abs(u-c)>w-.8 and lit else B[1] if abs(u-c)<.45 and v<L-5 else B[3] if lit else B[2]
            if abs(u)<.42 and v<L-5:return ST[1]
            return ST[4] if lit else ST[2]
    if -2.6<v<=2.3 and abs(u)<.95:
        g=ARMOR[1][0] if W<4 else CL
        return g[1] if int(v*1.2+9)%2 else g[3]
    if math.hypot(u,v+3.4)<1.35:return ramp(IRN if W==1 else ST if W==3 else VIO if W==4 else FNG if W==5 else ARMOR[1][2],.75-u*.1)
def limb(x,y,a,b,r0,r1,r,base=.55):
    d,t=sd(x,y,a,b);w=r0+(r1-r0)*t
    if d>w:return None
    cx=a[0]+(b[0]-a[0])*t;cy=a[1]+(b[1]-a[1])*t
    return ramp(r,base-(x-cx)/w*.24-(y-cy)/w*.2)
CLOAK=smooth([(26,28),(20,34),(14.5,43),(8,50),(5.5,54.5),(11.5,53.2),(12.5,57.5),(18,54.2),(21.5,58.4),(27,54.5),(33,58),(38,54.5),(43.5,57),(47.5,52),(46.5,43),(43,33)])
CFO=[smooth(p,False) for p in([(25,34),(19,43),(11.5,53)],[(28,36),(23.5,46),(19.5,54.5)],[(40,38),(42.5,46),(42,55)])]
def cloak(x,y):
    if not inside(x,y,CLOAK):return None
    t=.36-(x-26)*.01-(y-44)*.006
    for f in CFO:
        d,s=near(x,y,f)
        if d<.55:return TEAL[0]
        if d<2.4:t+=.16 if s>0 else -.12
    if edge(x,y,CLOAK)<1:
        if x<24 and y<51:return TEAL[4]
        if y>51:return TEAL[3] if x<30 else TEAL[2]
    return ramp(TEAL,max(.15,min(.6,t)))
TOR=smooth([(27,30),(41.5,30),(42.6,36),(40.6,41),(40.4,44),(43.6,50),(38.5,50.2),(35,52.2),(31,50.2),(26,50.4),(28.8,44),(28,41),(26.2,36)])
def torso(x,y):
    if not inside(x,y,TOR):return None
    if 43<y<45.8:
        if 33.2<x<37.4:return LE[0] if 34.4<x<36.2 and 43.9<y<44.9 else ramp(GLD,.95-(x-33)*.12)
        return ramp(LE,.75-(x-28)*.035)
    if y>=45.8:
        if edge(x,y,TOR)<1:return GLD[3] if x<35 else GLD[2]
        f=abs((x-28)%4.4-2.2)
        return TEAL[1] if f<.45 else ramp(TEAL,.55-(x-34)*.03)
    if edge(x,y,TOR)<.9:return LE[4] if x<34 else LE[1]
    base=.52-(x-28)*.022
    if TIER==0:                            # patched hide with loose lacing
        if abs(x-34.6)<.6:return LE[0]
        if abs(x-34.6)<2 and (y-37)%2.4<.8:return LE[5]
        if 28<x<32 and 39.4<y<42.4:return LE[4]
        return ramp(LE,base-.05)
    if TIER==3:                            # crossed cloth wraps
        v=(y-(x-34.5)*.55)%3.3
        return LE[1] if v<.8 else ramp(LE,base+(.12 if v<1.9 else -.06))
    if TIER==4:                            # woven plates, seams alight
        v=(y+abs(x-34.6)*.6)%3.6
        return GLD[2] if v<.8 else LE[1] if v<1.5 else ramp(LE,base)
    row=int((y-33)//3.2);f=(x+(row%2)*2.1)%4.2;g=(y-33)%3.2
    if TIER==2 and 1.1<g<2.3 and 1.7<f<3.1:return ST[3]
    if g<.75 or f<.7:return LE[1]
    return ramp(LE,base-(.12 if g>2.1 else 0))
def pad(x,y):
    for cx,cy,s in((24.8,35.8,1),(44.2,35.8,-1)):
        q=ball(x,y,cx,cy,4.4,4.4)
        if q<1 and y<39.4-abs(x-cx)*.12:
            rim=39.4-abs(x-cx)*.12-y
            if rim<1.15:return ramp(GLD,.72 if s>0 else .45)
            if 2.1<rim<2.7:return LE[1]
            return ramp(LE,.7-(x-cx)*.07-(y-cy)*.06-(0 if s>0 else .15))
COW=smooth([(27.5,26),(41.5,26),(45.6,29.6),(47,33.4),(43.4,36),(39.6,36.6),(35.6,38.8),(31,36.8),(26.4,36.4),(22.6,33.8),(23.8,29.6)])
CW=[smooth(p,False) for p in([(24.6,30.4),(28.6,33.8),(35.4,35.2),(41.4,33.6),(45,30.2)],[(23.8,33.6),(28.6,35.6),(33,36.6)])]
def cowl(x,y):
    q=abs(x-36.4)+abs(y-35.6)*.9
    if q<1.7:return GRN[4] if x<36.4 else GRN[2]
    if q<2.9:return ramp(GLD,.86 if x<36.4 else .5)
    if not inside(x,y,COW):return None
    t=.47-(x-34)*.017-(y-32)*.02
    for f in CW:
        d,s=near(x,y,f)
        if d<.5:return TEAL[0]
        if d<1.9:t+=.17 if s>0 else -.1
    if edge(x,y,COW)<.95 and y>31.5:return TEAL[5] if x<29 else TEAL[4] if x<38 else TEAL[2]
    return ramp(TEAL,max(.16,min(.7,t)))
Z=.52;HX,HY=34.6,23.8
def hood(x,y):
    X,Y=(x-HX)/Z,(HY-y)/Z
    if not (inside(X,Y,HOOD) or inside(X,Y,FACE)):return None
    if Y<-2 and ball(X,Y,1.6,-2,18.6,14.6)>1:return None
    if Y>22.3-.03*(X+4)**2 and X>-14:return None
    return head(X,Y,False)
C=96;O=16
def lay(f,box=(0,0,C,C),S=4):
    im=Image.new('RGBA',(C,C));p=im.load()
    for y in range(max(0,box[1]),min(C,box[3])):
        for x in range(max(0,box[0]),min(C,box[2])):
            t={}
            for i in range(S):
                for j in range(S):
                    q=f(x-O+(i+.5)/S,y-O+(j+.5)/S);t[q]=t.get(q,0)+1
            if t.get(None,0)<=S*S*.5:t.pop(None,None);p[x,y]=max(t,key=t.get)
    o=im.copy();q=o.load()
    for y in range(C):
        for x in range(C):
            if not p[x,y][3] and any(0<=x+a<C and 0<=y+b<C and p[x+a,y+b][3] for a,b in((1,0),(-1,0),(0,1),(0,-1))):q[x,y]=OUT
    return o
def arm(sh,el,hd,front):
    def f(x,y):
        m=math.hypot(x-hd[0],y-hd[1])
        if m<2.65:
            ux,uy=(hd[0]-el[0]),(hd[1]-el[1]);l=math.hypot(ux,uy) or 1
            if ((x-hd[0])*ux+(y-hd[1])*uy)/l<-1.7:return CL[0]
            return ramp(CL,.66-(x-hd[0])*.11-(y-hd[1])*.13)
        d,t=sd(x,y,el,hd)
        if d<2.8 and t<1:
            if TIER and (.08<t<.27 or .56<t<.74):return ramp(GLD,.66-(x-el[0])*.03-(y-el[1])*.05)
            if not TIER and abs(t*4%1-.5)<.16:return LE[4]
            return limb(x,y,el,hd,2.8,2.6,LE,.48 if front else .52)
        return limb(x,y,sh,el,3.1,2.8,CL,.45 if front else .55)
    return f
def leg(hip,kn,an,toe,far):
    l=-.1 if far else 0
    sole=max(an[1]+2.2,toe[1]+.7)
    def f(x,y):
        if sole<=y<sole+1.4 and an[0]-2.6<x<toe[0]+2.2:return CL[1]
        d,t=sd(x,y,an,toe)
        if d<2.3 and y<sole and (y>an[1]-.6 or x>an[0]+1):return ramp(LE,.56+l-(x-an[0])*.05-(y-an[1])*.08)
        dx,dy=an[0]-kn[0],an[1]-kn[1];L=math.hypot(dx,dy);v=((x-kn[0])*dx+(y-kn[1])*dy)/L;u=((x-kn[0])*dy-(y-kn[1])*dx)/L
        if -.2<v<1.9 and abs(u)<3:return ramp(LE,.9+l-u*.1)
        if 1.9<=v<2.5 and abs(u)<2.5:return LE[0]
        if 2.5<=v<L+1 and abs(u)<2.35 and y<sole:
            if abs((v-2.5)%2-1.4)<.35 and u>-.2:return GLD[2]
            return ramp(LE,.5+l-u*.13)
        if v<=0:return limb(x,y,hip,kn,3.2,2.6,CL,.6+l)
    return f
def cape(sway,drop,u):
    # the hem trails behind the shoulders
    def f(x,y):
        t=max(0,min(1,(y-32)/24));k=t*t
        return cloak(x-u[0]*(1-t)+sway*k*(1.25 if x<30 else .6)+math.sin(y*.45+sway)*.5*k,y-u[1]*(1-t*.6)+drop*k*(1 if x<26 else .3))
    return f

def leg_pair(L,R):return [((30.8,45),*L,False),((37.6,45),*R,True)]
def foot(kx,ky,ax,ay,t=1):return ((kx,ky),(ax,ay),(ax+3.8*t,ay+1.7))
def unit(q):
    l=math.hypot(*q);return (q[0]/l,q[1]/l)
FS,BS=(43.4,36.5),(25.5,35.5)
STAND=leg_pair(foot(26.6,50.2,25.2,55.6),foot(42.4,50.2,42,55.6))
LUNGE=leg_pair(foot(27.6,51.4,20.6,55.6),foot(47,50.4,45.6,55.6))
GUARD=(BS,(18.4,36.8),(12.4,34.6),(-13.6,-9.6))
def pose(u,h,legs,front,back,sway=0,lift=0):return dict(u=u,h=h,legs=legs,front=front,back=back,sway=sway,lift=lift)
NORMAL=[
 pose((0,1),(1,0),STAND,(FS,(46.2,42.2),(51,41.8),(7.4,-15.6)),(BS,(20.6,40.6),(16.4,45.4),(-12.2,9))),
 pose((0,2),(1,0),STAND,(FS,(46.2,42.2),(51,41.2),(7.6,-15.4)),(BS,(20.6,40.4),(16.2,44.8),(-12.2,8.6)),.6),
 pose((1,2),(1,0),leg_pair(foot(39.6,50,43.4,55),foot(33.4,50.6,25.4,54.4,.8)),(FS,(45.4,42.4),(49.6,42.6),(7.8,-15.2)),(BS,(20.6,40.4),(16.2,44),(-12.4,7.6)),2.4,2),
 pose((1,1),(1,0),leg_pair(foot(27.2,50.6,20.6,54.6,.8),foot(44.6,49.6,46.6,55)),(FS,(46.2,42),(51,41),(6.8,-15.9)),(BS,(21,41),(17,46.4),(-11.6,9.8)),2.6,3),
 pose((1,0),(1,0),leg_pair(foot(29.6,50.4,28.4,55.6),foot(41.8,49.4,37.4,53,.8)),(FS,(46,42.2),(50.4,41.6),(7.2,-15.6)),(BS,(20.6,40.6),(16.6,45),(-12,9)),2.5,2),
 pose((-3,1),(-1,1),leg_pair(foot(25.6,50.6,23.6,55.6),foot(41.8,49.6,43.6,54)),(FS,(47.4,40.8),(51.6,44.6),(8,-14)),(BS,(21.4,40),(19.4,45),(-10,11)),-2,1),
]
ATTACK=[
 pose((-3,2),(1,1),leg_pair(foot(24.8,50.8,22.8,55.6),foot(41.4,50.2,42,55.6)),(FS,(46.6,42.8),(40.8,43.6),(17,-3)),(BS,(18.6,34),(15,28),(-9,-14)),-1.5),
 pose((4,3),(2,1),LUNGE,(FS,(47.6,41.4),(50.6,36),(7.6,-15.6)),((29,36.5),(36.6,42),(46,43.6),(16.6,7)),7,6),
 pose((3,2),(1,-1),LUNGE,(FS,(50.2,33.6),(51,26),(.5,-17)),GUARD,4,4),
 pose((3,2),(1,0),LUNGE,(FS,(50,35),(55,29.4),(12,-12)),GUARD,5,4),
 pose((4,3),(2,1),LUNGE,(FS,(48.6,42),(53.6,46.4),(12,11)),GUARD,5,5),
 pose((3,3),(2,1),LUNGE,(FS,(49.6,42),(52,49),(2.4,17)),GUARD,4,4),
 pose((3,3),(2,0),LUNGE,(FS,(48.6,39),(54,38.4),(18,.4)),GUARD,6,5),
]
def aim(ux,uy,h,by=0):
    # Pinning Shot: bow arm toward the target, string hand under the chin.
    g=(43.4+13*ux,37+by+13*uy)
    return dict(pose((0,2),h,STAND,(FS,(43.4+6.5*ux,38+6.5*uy),g,(ux,uy)),(BS,(24.6,33.6) if uy>-.5 else (27,41),(g[0]-13*ux,g[1]-13*uy),(ux,uy)),1.5,1),aim=(ux,uy))
Q=math.sqrt(.5)
ATTACK+=[aim(1,0,(2,0)),aim(Q,-Q,(1,-1)),aim(Q,Q,(2,1)),aim(.12,-.99,(1,-1),-2),aim(.12,.99,(1,1),2)]
POSES=[('normal',i,p) for i,p in enumerate(NORMAL)]+[('attack',i,p) for i,p in enumerate(ATTACK)]
def shifted(im,dx,dy):return im.transform((C,C),Image.AFFINE,(1,0,-dx,0,1,-dy))
def planes(im):
    """Split cloth into six tone masks, darkest first, and everything else."""
    out=[Image.new('RGBA',(C,C)) for _ in range(7)]
    q=[o.load() for o in out];p=im.load()
    for y in range(C):
        for x in range(C):
            c=p[x,y]
            if c[3]:q[TEAL.index(c) if c in TEAL[1:] else 0][x,y]=c
    return out
def static(t):
    """Parts that move with the body but never change shape."""
    wear(t)
    return t,lay(lambda x,y:torso(x,y+1)),lay(pad)
def job(a):
    kind,i,p,what,t=a
    u=p['u'];s=lambda q:(q[0]+u[0],q[1]+u[1])
    if what=='cape':return a[:2]+(what,t,lay(cape(p['sway'],p['lift'],u)))
    if what in('front-weapon','back-weapon'):
        _,_,h,d=p[what.split('-')[0]]
        return a[:2]+(what,t,lay(lambda x,y,h=s(h),d=unit(d):dagger(x,y,h,d,t)))
    wear(t)
    if what=='legs':
        o=Image.new('RGBA',(C,C))
        for q in p['legs'][::-1]:o.alpha_composite(lay(leg((q[0][0]+u[0]*.7,q[0][1]+u[1]),*q[1:])))
        return a[:2]+(what,t,o)
    sh,el,h,_=p[what.split('-')[0]]
    return a[:2]+(what,t,lay(arm(s(sh),s(el),s(h),what[0]=='f')))
# ---- Paths. Each adds a small pair of atlases over the shared body. ----
RED_=P('240610 4d0c1c 841528 c02638 ee4a48 ff9270 ffd9b8')
VC=P('0e0820 23123f 3f2170 6236a0 8a57d0 b98df2 e6d2ff')
GC=P('06200f 113c20 1f5c2c 3a8237 67ad43 a5d65c e2f7a0')
CYE=P('0a4a55 18b7b0 54ffe6 c8fff6 ffffff')
ROUND_HOOD=HOOD
def ribbon(pts,w0,w1,r):
    L=smooth(pts,False,10);n=len(L)
    def f(x,y):
        b=(9e9,0,0)
        for i in range(n-1):
            d,t=sd(x,y,L[i],L[i+1])
            if d<b[0]:b=(d,(i+t)/(n-1),side(x,y,L[i],L[i+1]))
        w=w0+(w1-w0)*b[1]
        if b[1]>.93:w*=(1-b[1])/.07*.9+.1
        if b[0]<w:
            v=b[0]/w*(1 if b[2]<0 else -1)
            return r[1] if abs(v+.15)<.16 and b[1]>.25 else ramp(r[1:6],.5+v*.34-b[1]*.1)
    return f
AH=smooth([(-26,12),(-20.5,18),(-12,24.5),(-2.5,27.6),(5,23),(12.6,17.4),(18.6,8.6),(19.4,0),(18,-9),(14.6,-15),(-15,-15),(-18.6,-8),(-19.8,0),(-18.6,6),(-19.6,9.4)])
def assassin_hood(x,y):
    X,Y=(x-HX)/Z,(HY-y)/Z
    if Y<-2 and ball(X,Y,1.6,-2,18.6,14.6)>1:return None
    if inside(X,Y,FACE):
        if edge(X,Y,FACE)<1.5 and X<8:return RED_[3] if Y>2 else RED_[2]
        top=-3.4+2.2*math.exp(-((X-7)/3.2)**2)
        if Y<top:return ramp(ST[:4],.62-(X-2)*.035+(Y+8)*.03)
        return H('0d0a17') if Y<6 else H('1a0f2c')
    c=head(X,Y,False)
    if c and inside(X,Y,HOOD) and edge(X,Y,FACE)<2.6:return ramp(RED_[2:6],.62-X*.03+Y*.01)
    return c
def features(im):
    p=im.load();E={'R':H('c01f30'),'O':H('ff5a3c'),'Y':H('ffe9a0'),'k':H('0d0a17'),'w':H('f4f0ff'),'g':H('a3adca'),'s':H('34385a')}
    rows=['RR.......R','OYOk..kOYR','.kkk..kkk.','..........','ggggggsss.','wkwkwkwkw.','kwkwkwkw..']
    for j,row in enumerate(rows):
        for i,c in enumerate(row):
            x,y=47+i,37+j
            if c in E and p[x,y][3] and p[x,y] not in RED_[1:]+VC:p[x,y]=E[c]
    return im
def spikes(x,y):
    for a,b,w in(((25,35),(17.6,28.6),2.5),((23,37),(14.8,34.4),2.1)):
        d,t=sd(x,y,a,b)
        if d<w*(1-t)+.1:return ST[4] if side(x,y,a,b)*(1 if b[0]<30 else -1)>0 else ST[1]
def leafs(x,y):
    # leaf plumes swept back from the hood
    for a,b,w,r in(((29,17.5),(11.5,11.4),2.7,GC),((30.5,14.5),(16,3.6),2.9,GC)):
        d,t=sd(x,y,a,b);k=w*math.sin(math.pi*min(1,.18+.82*t)) if t<1 else 0
        if d<k:
            v=side(x,y,a,b)
            return r[6] if d<.42 else r[4] if v<0 else r[2]
def ranger_hood(x,y):
    X,Y=(x-HX)/Z,(HY-y)/Z
    if Y<-2 and ball(X,Y,1.6,-2,18.6,14.6)>1:return None
    if Y>22.3-.03*(X+4)**2 and X>-14:return None
    # a leaf badge on the brow
    p=[(5.2,18.6),(9.4,13),(5.2,7),(1,13)]
    if inside(X,Y,p):return GLD[5] if abs(X-5.2)<.8 else GLD[4] if X<5.2 else GLD[2]
    return head(X,Y,False)
def bow(g,aim,nock=0):
    """The string sits still at nock 0, or is pulled back that far with an arrow."""
    ax,ay=aim
    def f(x,y):
        a=(x-g[0])*ax+(y-g[1])*ay;b=(y-g[1])*ax-(x-g[0])*ay;q=abs(b+3*abs(ax))/19.5
        if nock and abs(b)<.55 and -nock<a<9:return CYE[3] if a<5 else CYE[4]
        if nock and 7<a<11.5 and abs(b)<(11.5-a)*.5:return CYE[2]
        if q<1.02:
            c=2.4-9.5*q*q+(4.6*((q-.74)/.26)**1.6 if q>.74 else 0)
            if abs(a-c)<(1.75-.75*q):
                if q<.17:return ARMOR[1][0][2 if int(b*1.3+20)%2 else 4]
                if .2<q<.27 or q>.93:return ARMOR[1][1][4 if a<c else 2]
                return GC[5] if a>c+.35 else GC[3] if q<.6 else GC[4]
        if nock:
            for e in(-19.5-3*abs(ax),19.5-3*abs(ax)):
                if sd(a,b,(-nock,0),(-2.8,e))[0]<.5:return CYE[2]
        elif abs(b+3*abs(ax))<18.4 and abs(a+3.1)<.5:return CYE[2] if abs(b)>5 else CYE[3]
    return f
def quiver(x,y):
    a,b=(28,42),(18.6,28.4)
    d,t=sd(x,y,a,b)
    if d<3.1 and 0<t<1:return ramp(ARMOR[1][1],.7) if t>.86 or .3<t<.4 else ramp(ARMOR[1][0],.6-(x-(a[0]+(b[0]-a[0])*t))*.1)
    for k,(cx,cy) in enumerate(((16,30.2),(20.8,26.4))):
        e=(cx-6.6,cy-9);d,t=sd(x,y,(cx,cy),e)
        if d<.5:return H('e8d6b0')
        if .3<t<=1 and d<1.7*(1.2-t*.5):return H('54ffe6') if side(x,y,(cx,cy),e)<0 else H('1c9c98')
def mantle(x,y):
    # leaves layered along the collar's edge
    for cx,cy,a in((25,34.6,.5),(30,36.6,.2),(40.6,36.4,-.2),(45,34.2,-.5)):
        X=(x-cx)*math.cos(a)+(y-cy)*math.sin(a);Y=-(x-cx)*math.sin(a)+(y-cy)*math.cos(a)
        w=2.9*math.sin(math.pi*max(0,min(1,(Y+3)/8.4)))
        if abs(X)<w:return GC[6] if abs(X)<.4 else GC[4] if X<0 else GC[2]

PATH_ROWS={'assassin':['tails','spikes'],'ranger':['quiver','bow','loose']}
for k in PATH_ROWS:PATH_ROWS[k]+=['hood-%d'%n for n in range(1,7)]+['face']
TOPS={}
def path_top(id):
    """Collar and hood for a path, drawn with its own cloth and face colors."""
    global HOOD
    if id in TOPS:return TOPS[id]
    keep=[list(c) for c in(TEAL,EYE,SK,MSK)];wear(1)
    if id=='assassin':
        TEAL[:]=VC;HOOD=AH;top=features(lay(assassin_hood))
        global GRN
        TEAL[:]=RED_;GRN=RED_[1:];low=[lay(cowl)]
    else:
        TEAL[:]=GC;EYE[:]=CYE;SK[:]=P('1d1a2c 2c2438 4a3a48 6d5560 8a7078');MSK[:]=P('08160f 10281a 1c4028 2d5c36 47804a 7fb86a')
        global TIER
        TIER=0;top=lay(ranger_hood);TIER=1
        low=[lay(mantle),lay(cowl),lay(leafs)]
    HOOD=ROUND_HOOD;wear(1)
    for c,k in zip((TEAL,EYE,SK,MSK),keep):c[:]=k
    TOPS[id]=(low,top);return TOPS[id]
def path_job(a):
    id,kind,i,p=a;u=p['u'];h=p['h'];out={}
    low,top=path_top(id)
    o=Image.new('RGBA',(C,C))
    for q in low:o.alpha_composite(shifted(q,*u))
    o.alpha_composite(shifted(top,u[0]+h[0],u[1]+h[1]))
    cloth=VC if id=='assassin' else GC;keep=list(TEAL);TEAL[:]=cloth;q=planes(o);TEAL[:]=keep
    out['face']=q[0]
    for n in range(1,7):out['hood-%d'%n]=q[n]
    s=lambda q:(q[0]+u[0],q[1]+u[1])
    if id=='assassin':
        # Two tails ripple at rest and stream out behind a lunge.
        k=p['sway'];w=math.sin(i*1.9+(kind=='attack'))*1.7;far=k*1.5 if kind=='attack' and k>0 else 0;up=min(3,max(-2,k))*.9
        end=lambda x,y,f:(x-far*f,y-up*f+w*f)
        top_=ribbon([s((29,33)),end(20+u[0],31+u[1],.3),end(12,35.5,.7),end(3.4,31.5,1)],2.7,.7,RED_)
        bot=ribbon([s((28,35)),end(18.5+u[0],36.6+u[1],.3),end(11,42,.7),end(3.4,41.5,1)],2.5,.6,RED_)
        o=lay(bot);o.alpha_composite(lay(top_));out['tails']=o
        out['spikes']=shifted(lay(spikes),*u)
    else:
        out['quiver']=shifted(lay(quiver),*u)
        if 'aim' in p:
            g=s(p['front'][2]);out['bow']=lay(bow(g,p['aim'],13));out['loose']=lay(bow(g,p['aim']))
        else:
            # Strikes use the blade in front, so the bow moves to the other hand.
            hand,d=(p['back'][2],(-.94,-.34)) if kind=='attack' else (p['front'][2],unit((1,.03*p['sway'] if p['sway']>=0 else .3)))
            out['bow']=lay(bow(s(hand),d))
    return id,kind,i,out
def path_atlases(pool,put_check):
    for id,rows in PATH_ROWS.items():
        sheets={'normal':Image.new('RGBA',(384,64*len(rows))),'attack':Image.new('RGBA',(96*len(ATTACK),96*len(rows)))}
        for _,kind,i,parts in pool.imap(path_job,[(id,k,i,p) for k,i,p in POSES]):
            n=64 if kind=='normal' else 96
            for row,im in parts.items():
                put_check(kind,i,id+' '+row,im.getbbox())
                sheets[kind].paste(im.crop((16,16,80,80)) if n==64 else im,(i*n,rows.index(row)*n))
        for k,im in sheets.items():im.save(os.path.join(OUT_DIR,id+'-'+k+'.png'))
# Row order is shared with ROGUE_ROWS in src/scripts/09-rogue-art.js.
ROWS=['cape-0','cape-1','cape-2','cape-3','cape-4','cape-5','cape-6']
ROWS+=['skirt-%d'%n for n in range(1,7)]+['hood-%d'%n for n in range(1,7)]
ROWS+=['face-%d'%t for t in range(5)]
ROWS+=[w+'-%d'%t for t in range(5) for w in('back-arm','legs','torso','pads','front-arm')]
ROWS+=['front-weapon-%d'%w for w in range(1,6)]+['back-weapon-%d'%w for w in range(1,6)]
OUT_DIR=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','heroes','rogue')
def check(kind,i,row,box):
    lo,hi=(16,80) if kind=='normal' else (0,96)
    if box and not(lo<box[0] and lo<box[1] and box[2]<hi and box[3]<hi):print('clipped',kind,i,row,box)
def main():
    os.makedirs(OUT_DIR,exist_ok=True)
    jobs=[]
    for k,i,p in POSES:
        jobs.append((k,i,p,'cape',0))
        jobs+=[(k,i,p,w,t) for t in range(5) for w in('back-arm','legs','front-arm')]
        jobs+=[(k,i,p,'front-weapon',w) for w in range(1,6)]+[(k,i,p,'back-weapon',w) for w in range(1,6)]
    sheets={'normal':Image.new('RGBA',(384,64*len(ROWS))),'attack':Image.new('RGBA',(96*len(ATTACK),96*len(ROWS)))}
    def put(kind,i,row,im):
        n=64 if kind=='normal' else 96
        check(kind,i,row,im.getbbox())
        sheets[kind].paste(im.crop((16,16,80,80)) if n==64 else im,(i*n,ROWS.index(row)*n))
    with Pool() as pool:
        for t,tor,pads in pool.map(static,range(5)):
            a=planes(tor)
            for k,i,p in POSES:
                u=p['u']
                put(k,i,'torso-%d'%t,shifted(a[0],*u));put(k,i,'pads-%d'%t,shifted(pads,*u))
                for n in range(1,7):
                    if t==1:put(k,i,'skirt-%d'%n,shifted(a[n],*u))
        heads=pool.starmap(topped,[(t,k,i,p['u'],p['h']) for t in range(5) for k,i,p in POSES])
        for t,k,i,im in heads:
            b=planes(im);put(k,i,'face-%d'%t,b[0])
            if t==0:
                for n in range(1,7):put(k,i,'hood-%d'%n,b[n])
        for k,i,w,t,im in pool.imap_unordered(job,jobs,4):
            if w=='cape':
                for n,q in enumerate(planes(im)):put(k,i,'cape-%d'%n,q)
            else:put(k,i,w+'-%d'%t,im)
        path_atlases(pool,check)
    for k,im in sheets.items():im.save(os.path.join(OUT_DIR,k+'.png'))
HEADS={}
def topped(t,k,i,u,h):
    if t not in HEADS:
        wear(t);HEADS[t]=(lay(cowl),lay(hood))
    # The collar rides on the shoulders and the hood leads slightly.
    o=shifted(HEADS[t][0],*u);o.alpha_composite(shifted(HEADS[t][1],u[0]+h[0],u[1]+h[1]))
    return t,k,i,o
if __name__=='__main__':main()
