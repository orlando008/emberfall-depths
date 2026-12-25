"""Small drawing kit shared by the enemy art. Needs numpy and Pillow.

Every shape is evaluated on a 4x grid over a 64 x 64 body space (y down) with
16 units of padding, then each pixel takes the color that covers most of it.
Light comes from the upper left.
"""
import numpy as np
from PIL import Image
S,O,C=4,16,96
g=(np.arange(C*S)+.5)/S-O
X,Y=np.meshgrid(g.astype(np.float32),g.astype(np.float32))
def H(s):return int(s,16)|0xff000000
def R(s):return np.array([H(c) for c in s.split()],dtype=np.int64)
INK=H('110f1d')
def ramp(r,t):return r[np.clip((np.asarray(t)*len(r)).astype(int),0,len(r)-1)]
def smooth(pts,closed=True,n=5):
    p=np.array(pts,float);L=len(p);o=[]
    for i in range(L if closed else L-1):
        k=[(i+j)%L if closed else min(max(i+j,0),L-1) for j in(-1,0,1,2)]
        a,b,c,d=p[k]
        for s in range(n):
            t=s/n;o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    if not closed:o.append(p[-1])
    return np.array(o)
def nearest(line,closed=False):
    """Distance to a line, its nearest point, the side and how far along it is."""
    best=np.full(X.shape,1e9);nx=np.zeros(X.shape);ny=np.zeros(X.shape);sd=np.zeros(X.shape);al=np.zeros(X.shape)
    L=len(line);m=L if closed else L-1
    for i in range(m):
        a=line[i];b=line[(i+1)%L];d=b-a;q=d@d or 1e-9
        t=np.clip(((X-a[0])*d[0]+(Y-a[1])*d[1])/q,0,1);px=a[0]+d[0]*t;py=a[1]+d[1]*t
        e=np.hypot(X-px,Y-py);w=e<best
        best=np.where(w,e,best);nx=np.where(w,px,nx);ny=np.where(w,py,ny)
        sd=np.where(w,d[0]*(Y-a[1])-d[1]*(X-a[0]),sd);al=np.where(w,(i+t)/m,al)
    return best,nx,ny,sd,al
def inside(pts):
    c=np.zeros(X.shape,bool);L=len(pts)
    for i in range(L):
        x1,y1=pts[i];x2,y2=pts[i-1]
        if y1==y2:continue
        c^=((y1>Y)!=(y2>Y))&(X<(x2-x1)*(Y-y1)/(y2-y1)+x1)
    return c
def noise(sx,sy=None,ang=0,seed=1):
    sy=sy or sx;c,s=np.cos(ang),np.sin(ang);u=(X*c+Y*s)/sx+99;v=(-X*s+Y*c)/sy+99
    q=np.random.default_rng(seed).random((256,256));i,j=u.astype(int),v.astype(int);a,b=u-i,v-j
    a=a*a*(3-2*a);b=b*b*(3-2*b);G=lambda m,n:q[(j+n)%256,(i+m)%256]
    return (G(0,0)*(1-a)+G(1,0)*a)*(1-b)+(G(0,1)*(1-a)+G(1,1)*a)*b-.5
def lit(nx,ny,e,depth):
    k=1-np.clip(e/depth,0,1);n=np.maximum(e,.01)
    return -((X-nx)*.55+(Y-ny)*.83)/n*k*-1
def poly(pts,r,base=.5,soft=True,depth=7,vol=.34,folds=(),tex=0,trim=None,fw=.5):
    p=smooth(pts) if soft else np.array(pts,float)
    e,nx,ny,_,_=nearest(p,True);m=inside(p)
    # Inward points sit below a top edge, so a lit top edge has a positive dot.
    t=base+vol*lit(nx,ny,e,depth)+tex
    for f in folds:
        d,_,_,s,_=nearest(smooth(f,False));t=t+np.where(d<2.2,np.where(s>0,.13,-.1),0)*(1-d/2.6);t=np.where(d<fw,.02,t)
    o=ramp(r,np.clip(t,0,.999))
    if trim is not None:o=np.where(e<1.25,ramp(trim,np.clip(.55+.35*lit(nx,ny,e,3),0,.99)),o)
    return np.where(m,o,0)
def orb(cx,cy,rx,ry=None,r=None,base=.55,vol=.34,tex=0,ang=0):
    ry=ry or rx;c,s=np.cos(ang),np.sin(ang);u=((X-cx)*c+(Y-cy)*s)/rx;v=(-(X-cx)*s+(Y-cy)*c)/ry
    q=np.hypot(u,v);return np.where(q<1,ramp(r,np.clip(base-vol*((X-cx)/rx*.55+(Y-cy)/ry*.83)+tex,0,.999)),0)
def tube(pts,w0,w1,r,base=.55,vol=.34,tex=0,mid=None,bands=None):
    d,nx,ny,_,al=nearest(smooth(pts,False));w=w0+(w1-w0)*al
    if mid:w=w+(mid-(w0+w1)/2)*np.sin(np.pi*al)
    w=np.maximum(w,.05);t=base-vol*((X-nx)*.55+(Y-ny)*.83)/w+tex
    if bands:t=t-np.where((al*bands)%1<.28,.2,0)
    return np.where(d<w,ramp(r,np.clip(t,0,.999)),0)
def line(pts,w,c,soft=True):
    d=nearest(smooth(pts,False) if soft else np.array(pts,float))[0];return np.where(d<w,c,0)
def disc(cx,cy,rx,ry=None,c=0,ang=0):
    ry=ry or rx;a,s=np.cos(ang),np.sin(ang)
    return np.where(np.hypot(((X-cx)*a+(Y-cy)*s)/rx,(-(X-cx)*s+(Y-cy)*a)/ry)<1,c,0)
def area(pts,c,soft=False):return np.where(inside(smooth(pts) if soft else np.array(pts,float)),c,0)
def over(*ls):
    o=ls[0]
    for l in ls[1:]:o=np.where(l!=0,l,o)
    return o
def cut(l,m):return np.where(m,l,0)
def flat(l):
    q=l.reshape(C,S,C,S).transpose(0,2,1,3).reshape(C,C,S*S);best=np.zeros((C,C),int);o=np.zeros((C,C),np.int64)
    for c in np.unique(l):
        if c==0:continue
        n=(q==c).sum(2);w=n>best;best=np.where(w,n,best);o=np.where(w,c,o)
    return np.where((q!=0).sum(2)>=S*S/2,o,0)
class Pic:
    def __init__(s):s.a=np.zeros((C,C),np.int64)
    def put(s,*layers,out=INK):
        """Stack a part with its own one pixel outline."""
        for l in layers:
            f=flat(l);m=f!=0
            if out:
                p=np.pad(m,1);e=(p[2:,1:-1]|p[:-2,1:-1]|p[1:-1,2:]|p[1:-1,:-2])&~m;s.a=np.where(e,out,s.a)
            s.a=np.where(m,f,s.a)
        return s
    def on(s,*layers):
        """Markings that stay on what is already drawn."""
        for l in layers:
            f=flat(l);s.a=np.where((f!=0)&(s.a!=0)&(s.a!=INK),f,s.a)
        return s
    def glow(s,*layers):return s.put(*layers,out=None)
    def dots(s,x,y,rows,key):
        for j,row in enumerate(rows):
            for i,c in enumerate(row):
                if c in key:s.a[y+O+j,x+O+i]=key[c]
        return s
    def image(s):
        a=s.a;q=np.stack([a>>16&255,a>>8&255,a&255,a>>24&255],2).astype(np.uint8);return Image.fromarray(q,'RGBA')
