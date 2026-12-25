"""Draws the story cast into assets/cast.png, one 64 x 64 cell each.

Run: python3 tools/cast_art.py   (needs Pillow)
"""
import math,os
from PIL import Image
import rogue_art as A
from rogue_art import H,P,C,ST,CL,ball,edge,head,inside,lay,limb,near,ramp,sd,side,smooth
TEAL=P('0a3f47 0e6467 188f89 2fc3ae 86f0d8 d8fff2');SKIN=P('7a4038 b06a50 dd9a72 f6c79c ffe6c6')
HAIR=P('3d1420 6b2426 a13d2a cf6434 f09650');GREY=P('3a3444 645d6c 948d98 c8c2c6 f2eee8')
MOSS=P('10291f 1d4632 2f6a48 4d9163 82bd86 c4e6b4');GOLD=A.ARMOR[1][1];LEA=A.ARMOR[1][0]
FOX=P('54200f 95380f d0611a f28f2c ffbe58 ffe39a');CREAM=P('8a6a5c c9a98a f0dcb8 fff7e0');RED=P('4d0c1c 8f1826 cf2f34 f2604a ffa184')
AMB=P('5c2c12 95501a d98a24 f8bd48 ffe58c');WOOD=P('2f1a18 54301f 85502b b57a3e dcab62');INK=H('150f24');WHT=H('ffffff')
BLU=P('1c2448 2f4680 5278b8 8bb0e0 c8e2fa')
def stack(*fs):
    o=Image.new('RGBA',(C,C))
    for f in fs:o.alpha_composite(f if isinstance(f,Image.Image) else lay(f))
    return o
def dots(im,rows,x0,y0,key):
    """Details too small for shapes, placed pixel by pixel in body space."""
    p=im.load()
    for j,row in enumerate(rows):
        for i,c in enumerate(row):
            if c in key:p[x0+16+i,y0+16+j]=key[c]
    return im
def poly(pts,r,base=.5,trim=None,folds=(),smoothed=True):
    pts=smooth(pts) if smoothed else pts
    cx=sum(q[0] for q in pts)/len(pts);w=max(q[0] for q in pts)-min(q[0] for q in pts);cy=sum(q[1] for q in pts)/len(pts)
    F=[smooth(f,False) for f in folds]
    def f(x,y):
        if not inside(x,y,pts):return None
        e=edge(x,y,pts)
        if trim and e<1.1 and y>cy:return ramp(trim,.75-(x-cx)/w*.6)
        t=base-(x-cx)/w*.55-(y-cy)*.006
        for q in F:
            d,s=near(x,y,q)
            if d<.5:return r[0]
            if d<2:t+=.14 if s>0 else -.12
        return ramp(r,max(.12,min(.92,t+(.12 if e<1 and x<cx else 0))))
    return f
def orb(cx,cy,rx,ry,r,base=.55):
    return lambda x,y:ramp(r,base-(x-cx)/rx*.24-(y-cy)/ry*.24) if ball(x,y,cx,cy,rx,ry)<1 else None
def tube(pts,w0,w1,r,base=.55):
    L=smooth(pts,False);n=len(L)
    def f(x,y):
        b=min(((*sd(x,y,L[i],L[i+1]),i) for i in range(n-1)),key=lambda q:q[0]);k=(b[2]+b[1])/(n-1);w=w0+(w1-w0)*k
        if b[0]<w:
            a,c=L[b[2]],L[b[2]+1]
            return ramp(r,base-(x-a[0]-(c[0]-a[0])*b[1])/w*.24-(y-a[1]-(c[1]-a[1])*b[1])/w*.2)
    return f
def legs(r,boot,cx=35,sp=5.4,top=47):
    def f(x,y):
        for s in(1,-1):
            X=cx+s*sp
            if 57.6<=y<59.4 and X-3<x<X+5.2:return INK
            if 55<y<57.8 and ball(x,y,X+1.6,57.8,3.9,3.2)<1:return ramp(boot,.55-(x-X)*.05-(.1 if s>0 else 0))
            if 52<y<=56 and abs(x-X)<2.8:return ramp(boot,.85-(x-X)*.09) if y<53.4 else ramp(boot,.5-(x-X)*.12-(.1 if s>0 else 0))
            if top<y<=52 and abs(x-X*.8-cx*.2)<3:return ramp(r,.5-(x-X)*.12-(.12 if s>0 else 0))
    return f
EYES={'k':INK,'w':WHT}
def mara():
    cape=poly([(27,31),(21,40),(17,50),(15.6,55),(24,53.6),(30,56),(37,53.6),(44,55.6),(46.6,49),(44,33)],TEAL[:5],.36,folds=[[(26,34),(22,44),(19.6,54)],[(43,38),(44,46),(42,55)]])
    coat=poly([(28.4,31),(41.6,31),(43,38),(41.4,43),(46,51.4),(35,53),(24.6,51.4),(29,43),(27.4,38)],LEA,.6,trim=GOLD)
    def front(x,y):
        if abs(x-35.4)<2.7 and 32<y<43.4:return ramp(CREAM,.85-abs(x-35)*.1-(y-32)*.02)
        if 43<y<45.6 and 28.4<x<42.4:return ramp(GOLD,.85) if 33.6<x<37 else LEA[1]
    def hair(x,y):
        if ball(x,y,34,17.6,11.6,11)<1 and y<28 or ball(x,y,27.4,24,4.6,7)<1 or ball(x,y,44.2,22,2.8,6.4)<1:
            t=.62-(x-33)*.026-(y-14)*.012
            s=math.sin((x*.55+y*.16)*1.9)
            return ramp(HAIR,t+(.14 if s>.55 else -.12 if s<-.6 else 0))
    braid=tube([(25,25),(20.6,31),(21,38),(24,44)],3.1,1.7,HAIR,.6)
    def plait(x,y):
        c=braid(x,y)
        if c and (y*.9+abs(x-22)*.8)%3.4<.8:return HAIR[0]
        if ball(x,y,24,44.4,2.2,1.6)<1:return TEAL[3]
        return c
    face=lambda x,y:ramp(SKIN,.82-(x-36)*.022-(.2 if y<17.4 else 0)) if ball(x,y,37,21.8,8,8)<1 else None
    fringe=poly([(26.8,24),(26,16.6),(30,10.6),(38,9),(44.6,14),(45.6,20),(43.4,17.6),(40.8,18.2),(38,16),(34.4,18.8),(31.4,17.8),(29.6,22)],HAIR,.66)
    im=stack(cape,legs(CL,LEA),plait,tube([(28,35),(24.4,40),(27.4,44.4)],2.9,2.6,CREAM,.6),orb(28,45,2.4,2.4,SKIN,.6),coat,front)
    im.alpha_composite(lay(hair));im.alpha_composite(lay(face));im.alpha_composite(lay(fringe))
    im.alpha_composite(lay(A.cowl) if False else lay(poly([(28,28.6),(34,31),(41,29.6),(44.6,31),(44,35),(37,37.6),(30,36.4),(25.4,33.4)],TEAL,.6,folds=[[(27,31.6),(34,34),(42.6,32)]])))
    im.alpha_composite(lay(lambda x,y:ramp(GOLD,.85 if x<37 else .5) if ball(x,y,36.6,36,1.9,1.9)<1 else None))
    dots(im,['.kk...kk','.kw...kw','.kk...kk','p......p'],33,20,{**EYES,'p':SKIN[1]})
    dots(im,['rr'],38,26,{'r':H('8f3b36')});dots(im,['hh....h'],34,18,{'h':HAIR[1]})
    # the lantern, held out in front
    def lamp(x,y):
        if ball(x,y,53,33,2.2,1.6)<1 and ball(x,y,53,33,1.2,.7)>1:return GOLD[2]
        if 34.6<y<36.4 and abs(x-53)<2+(y-34.6)*1.2 or 45<y<46.6 and abs(x-53)<4.2:return ramp(GOLD,.7-(x-53)*.07)
        if 36.4<=y<=45 and abs(x-53)<3.8:
            if abs(x-53)>3 :return GOLD[1]
            d=math.hypot((x-53)*1.15,(y-41.4)*.72);return WHT if d<1.1 else H('fff0a8') if d<2.2 else H('ffb93c')
    im.alpha_composite(lay(lamp))
    im.alpha_composite(stack(tube([(42.6,35),(47.4,36.6),(52,33)],3,2.5,CREAM,.6),orb(52.8,32,2.5,2.4,SKIN,.65)))
    return im
def bram():
    coat=poly([(26,30),(44,30),(47.6,38),(48,52),(43,57.6),(27.4,57.6),(22,52),(22.6,38)],MOSS,.48,trim=GOLD,folds=[[(28.6,42),(27,50),(27.6,57)],[(42.4,42),(43.6,50),(42.4,57)]])
    def front(x,y):
        if abs(x-35.2)<.6 and 34<y<57:return MOSS[0]
        if 44.6<y<47.4 and 23<x<47.4:
            return H('caa06a') if (x+y)%2.6<1.6 else H('7a5232')       # bell rope belt
        if abs(x-38.6)<1.2 and 47<y<53.6:return H('caa06a') if y%2.2<1.4 else H('7a5232')
        if ball(x,y,38.6,54.6,2.2,2)<1:return GOLD[3] if x<38.6 else GOLD[2]
    A.TEAL[:]=[MOSS[0]]+MOSS;keep=[list(A.SK),list(A.MSK),list(A.EYE)];A.wear(0)
    def hood(x,y):
        c=A.hood(x,y);X,Y=(x-A.HX)/A.Z,(A.HY-y)/A.Z
        if inside(X,Y,A.FACE):
            if edge(X,Y,A.FACE)<1.3 and Y>1:return MOSS[0]
            if Y>6.4:return SKIN[0]
            return ramp(SKIN,.66-(X-4)*.016-(.2 if Y>3.6 else 0))
        return c
    im=stack(lambda x,y:LEA[0] if 57<y<59.4 and (27<x<33.6 or 37.6<x<44.4) else None,tube([(26.6,34),(21.6,41),(22.6,48)],3.6,3.1,MOSS,.62),orb(23,49.6,2.7,2.6,SKIN,.55),coat,front,hood)
    A.wear(1)
    beard=poly([(29.6,24),(33,25.6),(37.6,25),(42.6,25.4),(44.2,23.6),(44,30),(40.6,36),(37.4,40.4),(33.6,36.6),(29.8,31)],GREY,.66,folds=[[(35,29),(36.4,34),(37,39)],[(40.6,29),(39.6,34)]])
    im.alpha_composite(lay(beard))
    dots(im,['gggg.ggg','.........','.kk..kk','.kk..kk'],33,18,{'g':GREY[3],'k':INK})
    dots(im,['gggggggg','.g.rr.g.'],34,25,{'g':GREY[4],'r':H('8f4a40')});dots(im,['s','S'],38,22,{'s':SKIN[4],'S':SKIN[1]})
    # his hand rests on the Amulet
    im.alpha_composite(lay(lambda x,y:ramp(GOLD,.7) if 1.9<math.hypot(x-37,y-41)<3.1 else H('eafff2') if math.hypot(x-36.6,y-40.6)<.9 else H('3fe09a') if math.hypot(x-37,y-41)<=1.9 else None))
    im.alpha_composite(stack(tube([(44,34),(48.4,40.6),(42.6,43.6)],3.6,3,MOSS,.42),orb(41,43.4,2.8,2.4,SKIN,.62)))
    return im
def fox_head(im,dx=0,dy=0):
    o=lambda f:(lambda x,y:f(x-dx,y-dy))
    ear=lambda a,b,c:lambda x,y:(INK if y<6.4 else CREAM[1] if edge(x,y,[a,b,c])>1.9 else ramp(FOX,.6-(x-34)*.015)) if inside(x,y,[a,b,c]) else None
    def face(x,y):
        cheek=ball(x,y,35,21.4,13.4,8.6);top=ball(x,y,35.6,17,10.4,9)
        if cheek<1 or top<1:
            if y>22.6-abs(x-37)*.12 and (abs(x-39)>2 or y>24.6):return ramp(CREAM,.9-(x-35)*.018-(y-24)*.03)
            return ramp(FOX,.68-(x-35)*.022-(y-16)*.014+(.12 if abs(x-38)<1.8 and y<23 else 0))
    snout=lambda x,y:(INK if ball(x,y,43.4,23.8,2.2,1.6)<1 else ramp(CREAM,.95-(x-39)*.03-(y-24)*.06)) if ball(x,y,41,26.2,5,3.5)<1 or ball(x,y,43.4,23.8,2.2,1.6)<1 else None
    hat=poly([(25,12.6),(27,6),(33,3),(41,3.8),(46,7.8),(47,12),(36,13.6)],TEAL,.6)
    def band(x,y):
        if inside(x,y,B):return ramp(TEAL,.4-(x-36)*.012)
        if abs(y-10.4-.012*(x-36)**2)<1.2 and 26<x<46.6:return ramp(GOLD,.8-(x-36)*.025)
    B=smooth([(20.4,12.6),(28,11.4),(37,12.2),(46,10.8),(52,11.6),(48,14.6),(37,15.6),(26,15.2)])
    plume=tube([(37,9.6),(44,5),(41.6,3)],2.3,.5,RED,.6)
    for f in(face,hat,ear((19.6,16),(16.6,2.4),(29.4,9.6)),ear((42,9),(54.4,2.8),(51.6,16)),plume,band,snout):im.alpha_composite(lay(o(f)))
    dots(im,['.kk...kk','kkw..kkw','kkk..kkk','.kk...kk'],31+dx,18+dy,EYES);dots(im,['k..k','.kk.'],41+dx,27+dy,{'k':H('6b2a1c')})
    return im
def fox_body():
    tail=tube([(27,50),(17,52),(9.4,44),(11,33),(16.6,27)],4.6,5.2,FOX,.55)
    def brush(x,y):
        c=tail(x,y)
        if c and y<34+1.4*math.sin(x*1.5):return ramp(CREAM,.85-(x-13)*.05)
        return c
    tip=lambda x,y:ramp(CREAM,.9) if inside(x,y,smooth([(11,30),(13,24),(20,19.6),(20.6,25),(18.6,31)])) else None
    pack=poly([(20.6,31),(28,29.4),(29,47),(20,46.4),(18.4,38)],LEA,.55,trim=GOLD)
    roll=lambda x,y:(RED[1] if abs(x-19.4)<.7 or abs(x-26)<.7 else ramp(RED,.7-(y-28)*.1)) if ball(x,y,22.8,28.4,6.8,2.8)<1 else None
    vest=poly([(28,30),(43,30),(45.4,38),(44,48),(35.6,50.4),(27,48),(26,38)],TEAL,.52,trim=GOLD)
    chest=lambda x,y:ramp(CREAM,.9-abs(x-36)*.06-(y-31)*.015) if ball(x,y,36.2,34,4.4,8)<1 else GOLD[3] if abs(x-36)<.9 and (y-43.4)%2.6<1.3 and 43<y<49 else None
    return stack(tip,brush,pack,roll,legs(FOX,P('150f24 241a2c 38283a 553c48 7a5a5e'),36,4.8,46),tube([(28.6,34),(24.4,40),(27.6,44.6)],3,2.6,FOX,.6),orb(28.6,45.6,2.6,2.4,FOX[:2],.6),vest,chest)
def copper():
    im=fox_head(fox_body())
    coin=lambda x,y:(ramp(GOLD,.9-(x-54)*.08) if math.hypot(x-54,y-31)>1.6 else GOLD[2]) if math.hypot(x-54,y-31)<3.5 else None
    im.alpha_composite(stack(tube([(43.4,34.4),(49,38.6),(53,35.6)],3,2.6,FOX,.5),orb(53.4,35,2.6,2.3,FOX[:2],.7),coin))
    return im
def merchant():
    im=fox_head(fox_body(),0,1)
    def counter(x,y):
        if not 5<x<60:return None
        if 41<=y<44.6:return ramp(WOOD,.95-(x-32)*.008) if y<42.4 else ramp(WOOD,.72-(x-32)*.008)
        if 44.6<=y<58.6 and 7<x<58:
            c=smooth([(20,44),(46,44),(46.6,53),(33,58),(19.4,53)])
            if inside(x,y,c):
                q=abs(x-33)+abs(y-49.4)
                if q<4:return ramp(GOLD,.9 if x<33 else .6)
                return ramp(GOLD,.7) if edge(x,y,c)<1 and y>46 else ramp(TEAL,.5-(x-33)*.015)
            return WOOD[0] if (x-7)%8.5<.8 or y>57.6 else ramp(WOOD,.46-(x-32)*.006)
    vial=lambda x,y:(ramp(RED,.85-(x-13)*.12) if y>36.4 else GOLD[2] if y<33.6 else CREAM[2]) if ball(x,y,13,38,3.5,3.4)<1 or abs(x-13)<1.3 and 32<y<37 else None
    coins=lambda x,y:(GOLD[4] if (y+.4)%2.2<.9 else GOLD[2]) if 47.6<x<54.6 and 34.6<y<41.4 and (x<51.4 or y>38) else None
    for f in(vial,coins,counter):im.alpha_composite(lay(f))
    im.alpha_composite(stack(orb(26,42,3,2,FOX[:2],.6),orb(45,42,3,2,FOX[:2],.6)))
    return im
def rescue():
    pack=poly([(11,36),(20,33),(24,44),(22,56),(10.6,56.6),(8,46)],BLU,.5,trim=GOLD)
    staff=lambda x,y:ramp(WOOD,.75-(x-56.4+(y-30)*.04)*.2) if sd(x,y,(57.4,9),(55.4,58.6))[0]<1.2 else None
    bellb=lambda x,y:(ramp(GOLD,.8-(x-53)*.12) if y<20 else INK) if inside(x,y,[(51.4,13),(54.6,13),(56,19.6),(50,19.6)]) or ball(x,y,53,20.4,1,1)<1 else None
    legb=tube([(28,51),(38,45.6),(43,54)],3.6,3,CL,.62);legf=tube([(27,54),(38,55),(48,55.4)],3.7,3,CL,.5)
    band=lambda x,y:(CREAM[3] if (y+x*.4)%2.2<1.4 else CREAM[1]) if ball(x,y,38.6,46.6,3.9,3.4)<1 else None
    boots=lambda x,y:ramp(LEA,.55-(x-48)*.05) if ball(x,y,50.6,54.4,3.6,4.2)<1 or ball(x,y,45,56.6,4.4,2.6)<1 else None
    body=poly([(21,34),(33,33.6),(36,42),(35,52),(28,55.6),(20,54),(18,43)],AMB,.52,trim=LEA,folds=[[(27,38),(26.4,46),(27.6,54)]])
    face=lambda x,y:ramp(SKIN,.8-(x-30)*.022-(.24 if y<19.6 else 0)) if ball(x,y,31,22.6,8.2,7.8)<1 else None
    hair=lambda x,y:ramp(P('241a2c 4a3238 754c3c 9a6c48'),.6-(x-28)*.03+(.1 if math.sin(x*1.4+y*.5)>.4 else -.06)) if ball(x,y,28.6,21,10.4,9.4)<1 and y>14 else None
    brim=smooth([(15.6,17.6),(24,14.6),(36,14),(47,16),(44,19.6),(32,18.6),(20,20.6)])
    hat=lambda x,y:ramp(AMB,.72-(x-31)*.012-(y-16)*.05) if inside(x,y,brim) else (ramp(RED,.6-(x-30)*.03) if y>12.2+.01*(x-30)**2 else ramp(AMB,.7-(x-30)*.03-(y-8)*.02)) if inside(x,y,CR) else None
    CR=smooth([(22,16.6),(23.4,8.4),(29,4.6),(35,6),(39.4,9),(40.6,15.6),(31,17.6)])
    scarf=poly([(20.4,30),(29,32.4),(38,29.6),(40,33.4),(31,37.4),(20,35)],RED,.6,folds=[[(22,32.6),(30,34.6),(38.6,32)]])
    tail=tube([(21,33),(13,31),(6,34.6)],2.4,.8,RED,.55)
    im=stack(staff,bellb,tail,pack,legb,body,legf,boots,band,hair,face,scarf,hat,tube([(34,38),(44,41),(54,37)],2.9,2.4,AMB,.55),orb(55.6,36.4,2.6,2.6,SKIN,.6),tube([(22.6,38),(22,46),(31,48.6)],2.9,2.5,AMB,.62),orb(33,48.6,2.5,2.3,SKIN,.65))
    dots(im,['kk...kk','kw...kw','kk...kk'],29,20,EYES);dots(im,['.rr','r..'],32,26,{'r':H('8f3b36')});dots(im,['h.....h'],28,18,{'h':H('4a3238')})
    return im
CAST=[('mara',mara),('bram',bram),('copper',copper),('merchant',merchant),('rescue',rescue)]
def main():
    o=Image.new('RGBA',(64*len(CAST),64))
    for i,(n,f) in enumerate(CAST):
        im=f();box=im.getbbox()
        if not(16<box[0] and 16<box[1] and box[2]<80 and box[3]<80):print('clipped',n,box)
        o.paste(im.crop((16,16,80,80)),(64*i,0))
    o.save(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','cast.png'))
if __name__=='__main__':main()
