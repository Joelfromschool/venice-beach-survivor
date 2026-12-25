#!/usr/bin/env python3
"""Original 32-bit handheld-style pixel art compiler for Honeyvale Tactics Advance."""
import json, math, random
from PIL import Image

import os
OUT = os.path.dirname(os.path.abspath(__file__))
CW, CH = 32, 40

def hx(c, a=255):
    return (int(c[1:3],16), int(c[3:5],16), int(c[5:7],16), a)

def R(line, dark, mid, light):
    return tuple(hx(c) for c in (line, dark, mid, light))

# hue-shifted 4-step ramps: line, shadow, mid, light
SKIN   = R("#6b2f2a","#c9785a","#f2b48a","#ffdcb4")
SKIN_T = R("#3c1a14","#8a4c32","#b56c45","#d99566")
PINK   = R("#6e1e4e","#c8528c","#f284b4","#ffbcd6")
CREAM  = R("#7a4a3a","#d8b08c","#f8dcb4","#fff4da")
KNIT   = R("#262a38","#54596e","#7e849a","#aeb4c6")
CARA   = R("#4a2012","#96502a","#c8763a","#eca45c")
TAN    = R("#6a3a20","#cf9862","#f0c890","#ffe8bc")
TEAL   = R("#0c2c38","#17606a","#229488","#5cc8a4")
PEA    = R("#14401c","#3c8a30","#70bc3c","#b8e860")
PEA2   = R("#14401c","#54a038","#98d850","#d8f890")
WHITE  = R("#4a4464","#b8b4cc","#eae8ee","#ffffff")
RED    = R("#4a0c1c","#94202c","#d0403a","#f47c58")
BLUE   = R("#141c50","#2a3c8c","#3c62c0","#6c98ec")
NAVY   = R("#0e1234","#20285c","#333e88","#5464b4")
GOLD   = R("#5a3008","#b07818","#e8b830","#fff08c")
STEEL  = R("#262c44","#646e90","#9ca8c4","#dce6f4")
LEATH  = R("#2c140c","#5e3018","#8c5028","#b87840")
WOOD   = R("#2c180c","#62401e","#8e602c","#bc8c48")
HAIRB  = R("#1e0e0a","#46241a","#70402a","#a26a40")
HAIRK  = R("#08060e","#1a1628","#2e2a42","#56506e")
HAIRW  = R("#4a4460","#aaa6bc","#dedbe4","#ffffff")
GREY   = R("#2c2c3c","#686878","#929aa4","#c4ccd2")
PURPLE = R("#20083c","#47207a","#6c38ac","#a064dc")
DIRT   = R("#2c160c","#5c3820","#885830","#b4824a")
HONEY  = R("#7a4408","#d08c14","#f4bc30","#ffe27a")
FUR    = R("#321a10","#6a4028","#96603a","#c08c58")
TOAD   = R("#0c3034","#1c706c","#2ea88c","#7cdcac")
SHADE  = R("#14102a","#2e2850","#4a4278","#726ab0")
GOB    = R("#1c3414","#52702a","#82a43a","#bcd468")
IMPC   = R("#28083c","#5c2080","#8c3cb4","#c474e4")
BLACK  = R("#06040c","#14101e","#241e34","#3c3450")
FLAME  = R("#8a1c10","#e4501c","#ffa028","#fff07c")
AQUA   = R("#123c5c","#2c88b4","#60c8e4","#c8f8ff")
INK = hx("#1c1020"); EYEW = hx("#ffffff")

BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]

class Canvas:
    def __init__(s, w=CW, h=CH, sc=1):
        s.sc=sc; s.w=w*sc; s.h=h*sc
        s.px=[None]*(s.w*s.h); s.line=[None]*(s.w*s.h)
        s.ox=0; s.oy=0
    def _put(s,x,y,col,line):
        if 0<=x<s.w and 0<=y<s.h:
            s.px[y*s.w+x]=col; s.line[y*s.w+x]=line
    def shape(s, inside, box, ramp, shade, sep=True, flat=None):
        sc=s.sc
        x0,y0,x1,y1=box
        x0=int(math.floor((x0+s.ox)*sc))-2; y0=int(math.floor((y0+s.oy)*sc))-2
        x1=int(math.ceil((x1+s.ox)*sc))+2; y1=int(math.ceil((y1+s.oy)*sc))+2
        pts=[]
        for y in range(max(0,y0),min(s.h,y1)):
            for x in range(max(0,x0),min(s.w,x1)):
                fx=(x+.5)/sc-s.ox; fy=(y+.5)/sc-s.oy
                if inside(fx,fy): pts.append((x,y,fx,fy))
        mask={(p[0],p[1]) for p in pts}
        edge=set()
        if sep and flat is None:
            for (x,y) in mask:
                for dx,dy in ((-1,0),(1,0),(0,-1),(0,1)):
                    n=(x+dx,y+dy)
                    if n not in mask and 0<=n[0]<s.w and 0<=n[1]<s.h and s.px[n[1]*s.w+n[0]] is not None:
                        edge.add((x,y))
        for x,y,fx,fy in pts:
            if flat is not None:
                s._put(x,y,flat,s.line[y*s.w+x] or INK); continue
            v=shade(fx,fy)
            d=(BAYER[y&3][x&3]/16.0-.5)*0.16
            idx=3 if v+d>0.56 else (1 if v+d<-0.18 else 2)
            col=ramp[idx]
            # separation line on the lower/right seam against parts already drawn
            if (x,y) in edge and (((x+1,y) not in mask) or ((x,y+1) not in mask)): col=ramp[0]
            s._put(x,y,col,ramp[0])
    def ell(s,cx,cy,rx,ry,ramp,**k):
        ins=lambda x,y:((x-cx)/rx)**2+((y-cy)/ry)**2<=1.0
        def sh(x,y):
            nx=(x-cx)/rx; ny=(y-cy)/ry
            return -(nx*0.55+ny*0.83)
        s.shape(ins,(cx-rx,cy-ry,cx+rx,cy+ry),ramp,sh,**k)
    def poly(s,pts,ramp,**k):
        def ins(x,y):
            c=False; n=len(pts)
            for i in range(n):
                ax,ay=pts[i]; bx,by=pts[(i+1)%n]
                if (ay>y)!=(by>y) and x<(bx-ax)*(y-ay)/(by-ay)+ax: c=not c
            return c
        xs=[p[0] for p in pts]; ys=[p[1] for p in pts]
        cx=(min(xs)+max(xs))/2; cy=(min(ys)+max(ys))/2
        rx=max(1,(max(xs)-min(xs))/2); ry=max(1,(max(ys)-min(ys))/2)
        def sh(x,y):
            if not ins(x+1.3,y+0.3) or not ins(x+0.2,y+1.3): return -0.5
            if not ins(x-1.2,y) or not ins(x,y-1.1): return 0.8
            return -((x-cx)/rx*0.3+(y-cy)/ry*0.35)*0.6+0.12
        s.shape(ins,(min(xs),min(ys),max(xs),max(ys)),ramp,sh,**k)
    def cap(s,x1,y1,x2,y2,r,ramp,**k):
        dx=x2-x1; dy=y2-y1; L=dx*dx+dy*dy or 1e-6
        def near(x,y):
            t=max(0,min(1,((x-x1)*dx+(y-y1)*dy)/L))
            return x1+dx*t, y1+dy*t
        def ins(x,y):
            px,py=near(x,y); return (x-px)**2+(y-py)**2<=r*r
        def sh(x,y):
            px,py=near(x,y); return -(((x-px)*0.6+(y-py)*0.8)/r)
        s.shape(ins,(min(x1,x2)-r,min(y1,y2)-r,max(x1,x2)+r,max(y1,y2)+r),ramp,sh,**k)
    def rect(s,x,y,w,h,col):
        sc=s.sc
        for j in range(int(round((y+s.oy)*sc)),int(round((y+h+s.oy)*sc))):
            for i in range(int(round((x+s.ox)*sc)),int(round((x+w+s.ox)*sc))):
                if 0<=i<s.w and 0<=j<s.h:
                    s._put(i,j,col,s.line[j*s.w+i] or INK)
    def image(s):
        im=Image.new("RGBA",(s.w,s.h),(0,0,0,0)); p=im.load()
        for y in range(s.h):
            for x in range(s.w):
                c=s.px[y*s.w+x]
                if c: p[x,y]=c; continue
                for dx,dy in ((0,-1),(-1,0),(1,0),(0,1)):
                    nx,ny=x+dx,y+dy
                    if 0<=nx<s.w and 0<=ny<s.h and s.px[ny*s.w+nx]:
                        ln=s.line[ny*s.w+nx] or INK
                        p[x,y]=(int(ln[0]*.6),int(ln[1]*.6),int(ln[2]*.65),255); break
        return im

# ------------------------------------------------------------------ parts
def eyes(c, x, y, gap=6, iris="#3a2030", closed=False, tall=3):
    ic=hx(iris)
    for ex,flip in ((x,False),(x+gap,True)):
        if closed:
            c.rect(ex,y+1,2,1,INK); continue
        c.rect(ex,y,2,tall,INK)
        c.rect(ex,y+1,2,tall-1,ic)
        c.rect(ex,y,1,1,EYEW)

def blush(c,x,y,gap,col="#ee8878"):
    c.rect(x,y,2,1,hx(col)); c.rect(x+gap,y,2,1,hx(col))

def legs(c, pants, boots, f, spread=0):
    a = 1 if f==2 else 0
    c.cap(13-spread, 31, 12-spread-a, 35, 2.0, pants)
    c.cap(19+spread, 31, 20+spread+a, 35, 2.0, pants)
    c.ell(11.6-spread-a, 36.3, 3.0, 1.9, boots)
    c.ell(20.8+spread+a, 36.3, 3.0, 1.9, boots)

def torso(c, ramp, top=22, bot=32, tw=5.2, bw=6.2):
    c.poly([(16-tw,top),(16+tw,top),(16+bw,bot),(16-bw,bot)], ramp)

def belt(c, ramp, y=29, buckle=True):
    c.rect(10,y,12,1.6,ramp[1]); c.rect(10,y,12,.6,ramp[2])
    if buckle: c.rect(16,y,2,1.6,GOLD[2])

def arm(c, side, sleeve, hand, f, raise_=False, top=23.5):
    if side<0:
        x1,y1,x2,y2 = 10.5, top, 8.4, 29
        if f==2: x2,y2 = 6.8, 27
    else:
        x1,y1,x2,y2 = 21.5, top, 23.6, 29
        if f==2: x2,y2 = 25.6, 22
    c.cap(x1,y1,x2,y2,1.9,sleeve)
    c.ell(x2+(-.2 if side<0 else .2), y2+1.2, 1.8, 1.7, hand)
    return (x2+(.2 if side>0 else -.2), y2+1.2)

def head(c, ramp=SKIN, cx=16, cy=14.5, rx=8.2, ry=8.0):
    c.ell(cx,cy,rx,ry,ramp)

def sword(c, hand, f, blade=STEEL, big=False):
    hxp,hyp=hand
    if f==2: tip=(hxp+2.5, hyp-(19 if big else 16))
    else: tip=(hxp+4.0, hyp-(18 if big else 14))
    dx,dy=tip[0]-hxp,tip[1]-hyp; L=math.hypot(dx,dy); ux,uy=dx/L,dy/L; nx,ny=-uy,ux
    w=2.3 if big else 1.5
    b=(hxp+ux*2,hyp+uy*2)
    c.poly([(b[0]+nx*w,b[1]+ny*w),(tip[0]-ux*3+nx*w,tip[1]-uy*3+ny*w),tip,(tip[0]-ux*3-nx*w,tip[1]-uy*3-ny*w),(b[0]-nx*w,b[1]-ny*w)],blade)
    c.cap(b[0]+nx*3,b[1]+ny*3,b[0]-nx*3,b[1]-ny*3,.9,GOLD)
    c.cap(hxp,hyp,hxp-ux*2.6,hyp-uy*2.6,.9,LEATH)

def staff(c, hand, f, orb=AQUA, crown=GOLD):
    x,y=hand
    tx = x+ (3.5 if f==2 else .8); ty = y-(17 if f!=2 else 15)
    c.cap(x-(tx-x)*.45, min(37,y+8), tx, ty+2, .9, WOOD)
    c.ell(tx,ty+1.5,3.0,2.4,crown)
    c.ell(tx,ty-.4,2.4,2.4,orb)
    c.rect(int(tx)-1,int(ty)-2,1,1,EYEW)

def bow(c, f, x=25.0):
    if f==2:
        c.cap(x-.5,15,x+2.5,20,1.0,WOOD); c.cap(x+2.5,20,x+2.5,27,1.0,WOOD); c.cap(x+2.5,27,x-.5,32,1.0,WOOD)
        for i in range(15,32): c.rect(x-1.5-(3.5-abs(i-23.5)*.4),i,.8,1,CREAM[3])
        c.cap(x-7,23.6,x+4,23.6,.55,GOLD)
    else:
        c.cap(x-1,19,x+2,24,1.0,WOOD); c.cap(x+2,24,x+2,30,1.0,WOOD); c.cap(x+2,30,x-1,35,1.0,WOOD)
        for i in range(19,36): c.rect(x-1.4,i,.8,1,CREAM[3])

# ------------------------------------------------------------------ cast
def pinco(c, view, f):
    up = -1 if f==1 else 0
    # plush tail with cream tip
    c.cap(10,31,5,32,1.5,PINK); c.cap(5,32,3.6,27.5,1.5,PINK); c.ell(3.8,25.8,2.0,2.2,CREAM)
    legs(c, KNIT, LEATH, f)
    c.oy=up
    c.poly([(9,23),(23,23),(26,34),(6.5,34)], BLUE) if view=="back" else c.poly([(10,23),(22,23),(24,32),(8,32)], BLUE)
    arm(c,-1,KNIT,PINK,f)
    torso(c, KNIT)
    if view=="front":
        c.poly([(13,23),(20,23),(16.8,27.5)], CREAM)
        c.rect(16,27,1.4,4,GOLD[2])
    else:
        c.poly([(10.5,22.5),(21.5,22.5),(23.5,33),(8.5,33)], BLUE); c.rect(15.5,24,1.2,8,GOLD[2])
    belt(c,LEATH,buckle=view=="front")
    h=arm(c,1,KNIT,PINK,f)
    c.ell(10.5,23.4,3.0,2.4,GOLD); c.ell(21.5,23.4,3.0,2.4,GOLD)
    # round plush ears
    c.poly([(6.6,13),(7,2.4),(14.6,8)],PINK); c.poly([(25.4,13),(25,2.4),(17.4,8)],PINK)
    if view=="front": c.poly([(8.6,10),(8.8,5.2),(12.6,8.2)],CREAM); c.poly([(23.4,10),(23.2,5.2),(19.4,8.2)],CREAM)
    head(c,PINK,16,14.6,9.2,8.0)
    c.rect(15.2,6,1,2,PINK[3]); c.rect(17,5.6,1,2,PINK[3])
    if view=="front":
        eyes(c,12,12,7,"#2c6a8c")
        c.ell(18,18.2,4.8,3.0,CREAM)
        c.rect(17,16,3,2,hx("#6e1e4e")); c.rect(18,18,1,1,INK); c.rect(16,19,2,1,INK); c.rect(19,19,2,1,INK)
        blush(c,10,16,13,"#ff6a9c")
        for yy,d in ((17,-.6),(19,.6)):
            c.cap(12,yy,6.8,yy+d,.45,CREAM); c.cap(24,yy,29,yy+d,.45,CREAM)
    else:
        c.rect(15.6,8,.9,11,PINK[1])
    sword(c,h,f)

def bear(c, view, f):
    # Pooh: golden-yellow bear fur, short red shirt, round warm eyes, cheeky smile, no money bag
    up = -1 if f==1 else 0
    legs(c, HONEY, HONEY, f, 1)
    c.oy=up
    arm(c,-1,HONEY,HONEY,f)
    torso(c, RED, 22, 31, 5.8, 6.6)
    # short red sleeves over the shoulders
    c.cap(10.6,23.2,9.4,25.4,1.9,RED); c.cap(21.4,23.2,22.6,25.4,1.9,RED)
    if view=="front":
        # round collar
        c.cap(13.2,22.2,18.8,22.2,.7,RED)
        c.rect(14,22,4,1,HONEY[1])
    arm(c,1,HONEY,HONEY,f)
    # paws
    if f==2: c.ell(26.4,23,3.0,2.8,HONEY)
    else: c.ell(24,30.4,2.6,2.4,HONEY)
    c.ell(7.8 if f!=2 else 6.6,30.4 if f!=2 else 28.4,2.6,2.4,HONEY)
    c.ell(9.4,8.0,3.4,3.4,HONEY); c.ell(22.6,8.0,3.4,3.4,HONEY)
    c.ell(9.6,8.3,1.7,1.7,TAN); c.ell(22.4,8.3,1.7,1.7,TAN)
    head(c,HONEY,16,14.6,9.0,8.2)
    if view=="front":
        eyes(c,12,12.6,7,"#4a2410",tall=4)
        c.ell(17.6,18.6,4.4,3.1,TAN)
        c.ell(17.8,17.3,1.9,1.3,BLACK)
        # happy cheeky smile: upturned corners
        c.rect(15.5,19.6,4,1,hx("#4a2012"))
        c.rect(14.6,18.8,1,1,hx("#4a2012")); c.rect(19.5,18.8,1,1,hx("#4a2012"))
        c.rect(17,20.4,1.6,1,hx("#e0504a"))
        blush(c,10,17,13,"#f08a5a")
    else:
        c.ell(16,16,5,4,HONEY)

def bean_body(c, view, f, baby):
    up = -1 if f==1 else 0
    s = 3 if baby else 0
    # pod feet
    c.ell(12,36.2,2.8,1.9,PEA); c.ell(20,36.2,2.8,1.9,PEA)
    c.oy=up
    # pod: tapered curved body
    c.poly([(16,5+s),(20.5,8+s),(23.8,15+s*.7),(24.4,23+s*.4),(22.6,31),(18,35),(13.6,35),(9.4,31),(8,23+s*.4),(8.8,15+s*.7),(11.5,8.5+s)], PEA)
    c.ell(16,22+s*.4,7.4,11.4-s*.8,PEA)
    c.ell(14,17+s*.6,4.2,6.2,PEA2)
    # calyx leaves and curl
    c.poly([(16,7+s),(10,6.5+s),(7,9.5+s),(12,9.5+s),(16,8.8+s)], PEA2)
    c.poly([(16,7+s),(22,6+s),(25,9+s),(20,9.6+s),(16,9+s)], PEA2)
    c.cap(16,7+s,17,3.5+s,1.0,PEA); c.cap(17,3.5+s,20,2.8+s,.8,PEA)

def bean(c, view, f, baby=False):
    bean_body(c,view,f,baby)
    y = 3 if baby else 0
    if view=="front":
        c.poly([(8.6,13+y),(23.6,13+y),(23.8,15+y),(8.4,15+y)], RED)
        c.cap(8.6,14+y,4.6,17+y,1.0,RED)
        eyes(c,12,18+y*.3,7,"#20381c",tall=4)
        # open grin, exactly one tooth
        c.poly([(13,24+y*.3),(21,24+y*.3),(19.6,27.5+y*.3),(14.4,27.5+y*.3)], R("#2c0810","#5c1020","#7a1c28","#7a1c28"))
        c.rect(15,24+y*.3,2.2,2,EYEW)
        c.rect(16,26.6+y*.3,3,1,hx("#f07078"))
        blush(c,10,22,13,"#f09858")
    else:
        c.poly([(8.6,13+y),(23.6,13+y),(23.8,15+y),(8.4,15+y)], RED)
        c.cap(22.6,14+y,27,17.5+y,1.0,RED); c.cap(22.6,14+y,26.4,11+y,1.0,RED)
        c.cap(16,9+y,16,32,.6,PEA)
        if not baby:
            c.poly([(11,19),(16,17),(21,30),(16,32)], LEATH)
            for ax in (10,12.5,15): c.cap(ax+1,18,ax-1,12,.6,WOOD); c.ell(ax-1.2,11.5,1.4,1.6,CREAM)
    # floating gear: no arms, ever
    if baby:
        c.ell(27.5,27,2.4,2.4,GOLD); c.rect(27,26,1,1,EYEW)
    else:
        if view=="front": bow(c,f,27.0)

def babybean(c,view,f): bean(c,view,f,True)

def asmon(c, view, f):
    up = -1 if f==1 else 0
    legs(c, R("#1c120e","#3c2a22","#584034","#7a5c48"), BLACK, f, 1)
    c.oy=up
    if view=="front": c.poly([(8,9),(24,9),(25.5,27),(6.5,27)], HAIRB)
    arm(c,-1,SKIN,SKIN,f)
    torso(c, WHITE, 22, 31.5, 6.2, 6.2)
    if view=="front":
        c.poly([(12.6,22),(20,22),(16.3,28)], SKIN)
    c.ell(9.6,23.6,3.2,2.5,WHITE); c.ell(22.4,23.6,3.2,2.5,WHITE)
    belt(c,LEATH,30)
    h=arm(c,1,SKIN,SKIN,f)
    if view=="front":
        head(c,SKIN,16.4,14.4,7.2,8.0)
        eyes(c,13,13,6,"#3c2414")
        c.rect(12.6,11.6,3,1,HAIRB[1]); c.rect(18.6,11.6,3,1,HAIRB[1])
        # full beard
        c.poly([(10,16.5),(13,19),(16,18.2),(18,18.2),(20.6,19),(23,16.5),(21.8,22),(17,25),(12,22.5)], HAIRB)
        c.rect(15,20,4,1,hx("#c46a5a"))
        # center-parted long straight hair
        c.poly([(16.4,6),(10,6.8),(7,13),(6.6,26),(10.4,26.5),(10.6,15),(13,10.5),(16,8.4)], HAIRB)
        c.poly([(16.4,6),(22.6,6.8),(25.6,13),(26,26),(22.4,26.5),(22.4,15),(20,10.5),(16.8,8.4)], HAIRB)
        c.rect(16,6,1,2.6,HAIRB[0])
        c.cap(9,12,8.6,22,.55,R("#70402a","#a26a40","#a26a40","#c89060")); c.cap(23.6,12,24,22,.55,R("#70402a","#a26a40","#a26a40","#c89060"))
    else:
        c.poly([(16,5.6),(22.4,7),(24.2,13),(23.2,23),(19.6,26),(16,24.4),(12.4,26),(8.8,23),(7.8,13),(9.6,7)], HAIRB)
        c.rect(16,6,.9,14,HAIRB[0])
        for x in (10.5,13,20,22): c.cap(x,13,x,22,.5,HAIRB)
    sword(c,h,f,STEEL,True)

def kaise(c, view, f):
    up = -1 if f==1 else 0
    c.ell(11.8,36.4,3.0,1.8,WHITE); c.ell(20.4,36.4,3.0,1.8,WHITE)
    c.oy=up
    if view=="front": c.poly([(8,10),(24,10),(25.6,31),(6.4,31)], HAIRK)
    arm(c,-1,GREY,SKIN,f)
    # soft long lounge robe
    c.poly([(11,22),(21,22),(24.6,35),(7.4,35)], GREY)
    if view=="front":
        c.poly([(13,22),(19.6,22),(16.3,26)], WHITE)
        c.cap(13,26,16,29,.6,WHITE); c.rect(16,29,1,5,GREY[1])
    for x in range(9,24,3): c.poly([(x,34.6),(x+1.5,32.6),(x+3,34.6)], RED)
    h=arm(c,1,GREY,SKIN,f)
    if view=="front":
        head(c,SKIN,16.4,14.6,7.2,7.8)
        eyes(c,13,14,6,"#4a2c34")
        c.rect(16,19,2,1,hx("#b04858"))
        blush(c,11,17.4,10)
        c.poly([(16,5.6),(9.6,7),(7.2,13),(7,29),(10.8,29.5),(10.6,15),(12,11)], HAIRK)
        c.poly([(16,5.6),(22.6,6.8),(25.4,13),(25.8,29),(22,29.5),(22.4,15),(20.6,11)], HAIRK)
        # wispy bangs
        for a,b,d in ((11,13.6,12.6),(14,15,12.2),(17,17.6,12.8),(20,19.4,11.8)):
            c.poly([(a-1.2,8),(a+2.4,7.4),(b,d)], HAIRK)
        c.cap(10.5,8.5,14,7,.6,R("#2e2a42","#56506e","#56506e","#8c84a8"))
    else:
        c.poly([(16,5.4),(22.6,7),(24.4,13),(23.6,24),(20,29),(16,26.6),(12,29),(8.4,24),(7.6,13),(9.4,7)], HAIRK)
        c.cap(11,10,10.4,24,.6,R("#1a1628","#56506e","#56506e","#56506e")); c.cap(19,9,20,25,.6,R("#1a1628","#56506e","#56506e","#56506e"))
    staff(c,h,f)

def mogu(c, view, f):
    bob = -1.4 if f==1 else (-2.6 if f==2 else 0)
    c.ell(16,30,13.6,7.6,DIRT)
    c.ell(16,28,9.5,3.2,R("#1c0c06","#2c160c","#2c160c","#2c160c"))
    c.oy=bob
    c.ell(10.4,16.5,2.8,2.8,FUR); c.ell(21.6,16.5,2.8,2.8,FUR)
    c.ell(16,23,8.2,7.8,FUR)
    c.poly([(9,19),(23,19),(20,12.5),(12,12.5)], LEATH); c.cap(8,19.4,24,19.4,1.2,LEATH); c.ell(16,14.5,1.8,1.8,GOLD)
    if view=="front":
        eyes(c,12,21,7,"#20100a")
        c.ell(17,26,4.2,2.8,TAN); c.ell(17.4,24.8,1.9,1.3,RED)
        c.rect(16,27,1,2,EYEW); c.rect(18,27,1,2,EYEW)
    c.oy=0
    # mound lip ALWAYS covers the lower body
    c.poly([(2.6,31),(7,27.6),(11,29.4),(16,28),(21,29.6),(25,27.6),(29.4,31),(27,35.6),(20,38),(11,38),(5,35.6)], DIRT)
    for x,y in ((7,32),(12,34),(20,33),(24,31),(16,36),(9,30.6)):
        c.ell(x,y,1.6,1.1,DIRT)
    c.ell(5,36,2.2,1.5,GREY); c.ell(26.5,35.5,1.8,1.3,GREY)
    c.cap(25,27.8,26.5,24.6,.6,PEA); c.ell(27.6,24,1.6,1,PEA2)

def toad(c, view, f, shade=False):
    up = -1 if f==1 else 0
    skin = SHADE if shade else TOAD
    robe = BLACK if shade else R("#3c1c0c","#8a4418","#c46c24","#ec9c40")
    trim = RED if shade else GOLD
    c.ell(11,36.3,3.6,1.8,skin); c.ell(21,36.3,3.6,1.8,skin)
    c.oy=up
    arm(c,-1,robe,skin,f)
    c.poly([(11,23),(21,23),(24.4,35),(7.6,35)], robe)
    c.cap(8.4,34.2,23.6,34.2,.9,trim)
    h=arm(c,1,robe,skin,f)
    # squat wide head with eye crests
    c.ell(10.6,13.4,3.4,3.6,skin); c.ell(21.6,13.4,3.4,3.6,skin)
    c.ell(16,18.4,9.8,6.4,skin)
    if view=="front":
        for ex in (10.8,21.6):
            c.ell(ex,13.4,2.3,2.4,GOLD); c.rect(ex-1,13,2.4,1.2,INK); c.rect(ex-1,12,1,1,EYEW)
        c.ell(17,21.2,6.8,2.8,CREAM)
        c.rect(11,20,12,1,skin[0]); c.rect(10,19,1,1,skin[0]); c.rect(23,19,1,1,skin[0])
    else:
        for x,y in ((11,19),(17,17),(21,21),(14,22)): c.ell(x,y,1.3,1.1,TEAL if not shade else PURPLE)
    if shade:
        c.poly([(5.6,14),(16,3.5),(26.4,14),(22,10.6),(16,9.4),(10,10.6)], BLACK)
    else:
        c.ell(16,10.6,9.6,2.0,robe)
        c.poly([(11,10.5),(21,10.5),(18,4.5),(22.6,2),(15.6,2.6)], robe)
        c.cap(11.5,9.4,20.5,9.4,.7,trim)
    if view=="front": staff(c,h,f,FLAME if shade else PEA2,trim)

def shadetoad(c,v,f): toad(c,v,f,True)

def sage(c, view, f):
    up = -1 if f==1 else 0
    legs(c, KNIT, LEATH, f)
    c.oy=up
    arm(c,-1,WHITE,SKIN,f)
    c.poly([(10.6,22),(21.4,22),(24,34),(8,34)], WHITE)
    if view=="front":
        c.poly([(13,22),(20,22),(18,32),(14.6,32)], R("#24202c","#3e3a48","#5c5668","#847c90"))
        c.rect(16,23,1.4,5,RED[2])
    h=arm(c,1,WHITE,SKIN,f)
    head(c,SKIN,16.2,14.4,7.6,8.0)
    if view=="front":
        c.ell(8.8,14.6,2.6,4.4,HAIRW); c.ell(23.6,14.6,2.6,4.4,HAIRW)
        c.poly([(9,10),(13,5.6),(21,5.8),(24,10.4),(20,8.6),(15,9.4),(12,8.8)], HAIRW)
        eyes(c,13,13.6,6,"#30303c",tall=2)
        for x in (11.6,18):
            c.rect(x,12.4,5,.8,STEEL[1]); c.rect(x,16,5,.8,STEEL[1]); c.rect(x,12.4,.8,4,STEEL[1]); c.rect(x+4.2,12.4,.8,4,STEEL[1])
        c.poly([(12.6,18),(17,17),(22,18.4),(19,20),(17,19),(14,20)], HAIRW)
    else:
        c.ell(16,12,8.4,6.8,HAIRW)
    # flask
    fx,fy=h
    c.ell(fx+1.6,fy+.6,2.4,2.4,AQUA); c.rect(fx+1,fy-3.4,1.6,2,WHITE[2]); c.rect(fx+.6,fy-4,2.4,1,WOOD[2])

def bronny(c, view, f):
    up = -1 if f==1 else 0
    legs(c, PURPLE, WHITE, f, 1)
    c.oy=up
    if view=="back": pass
    arm(c,-1,SKIN_T,SKIN_T,f)
    torso(c, PURPLE, 22, 31.5, 6.0, 6.0)
    c.cap(11,22.6,21,22.6,.8,GOLD)
    if view=="front":
        c.cap(15,25,18,25,.7,GOLD); c.cap(18,25,16,29,.7,GOLD)
    else:
        c.cap(14,24.5,14,29,.8,GOLD); c.cap(18,24.5,18,29,.8,GOLD)
    belt(c,GOLD,30,False)
    h=arm(c,1,SKIN_T,SKIN_T,f)
    c.ell(9.8,23.4,3.2,2.5,STEEL); c.ell(22.2,23.4,3.2,2.5,STEEL)
    head(c,SKIN_T,16.2,14.6,7.6,7.8)
    if view=="front":
        c.poly([(8.6,13),(10,7.4),(16,5.4),(22.6,7.4),(24,13),(21,10.4),(16,9.8),(11,10.6)], HAIRK)
        eyes(c,13,13,6,"#20100a")
        c.rect(15,19,4,1,hx("#f0d8c8")); c.rect(14,21,5,1,HAIRK[2])
    else:
        c.ell(16,12.4,8,6.6,HAIRK)
    x,y=h
    tx = x+(5 if f==2 else 1.4); ty=y-(24 if f!=2 else 21)
    c.cap(x-(tx-x)*.3,min(37,y+7),tx,ty+4,.9,WOOD)
    c.poly([(tx,ty-3),(tx+2.4,ty+3),(tx,ty+5),(tx-2.4,ty+3)], STEEL)
    c.cap(tx-2.4,ty+5,tx+2.4,ty+5,.7,GOLD)

def bandit(c, view, f):
    up = -1 if f==1 else 0
    legs(c, R("#1c140c","#3c3020","#5a4830","#806a48"), LEATH, f, 1)
    c.oy=up
    arm(c,-1,SKIN,SKIN,f)
    torso(c, LEATH, 22, 32, 5.8, 6.2)
    if view=="front": c.poly([(13,22),(20,22),(16.4,29)], CREAM)
    belt(c,RED,29,False); c.cap(12,30,10,34,1.0,RED)
    h=arm(c,1,SKIN,SKIN,f)
    head(c,SKIN,16.2,14.8,7.8,7.6)
    c.poly([(7.6,13.6),(9,7.6),(16,5),(23,7.6),(24.8,13.6),(20,10.8),(12,10.8)], RED)
    c.cap(8.6,11,4.6,15,1.2,RED); c.cap(8.6,11,5,9,1.0,RED)
    if view=="front":
        eyes(c,13,13,6,"#30180c",tall=2)
        c.rect(12.4,11.6,3,1,INK); c.rect(18.8,11.6,3,1,INK)
        c.poly([(9.6,17),(23,17),(21,22),(16.6,24),(11.6,22)], RED)
    else:
        c.ell(16,16,5.6,3.6,HAIRB)
    sword(c,(h[0],h[1]),f,STEEL)

def goblin(c, view, f):
    up = -1 if f==1 else 0
    c.cap(13,31,11.4,35,1.8,GOB); c.cap(19,31,20.6,35,1.8,GOB)
    c.ell(10.6,36.4,3.2,1.7,LEATH); c.ell(21.6,36.4,3.2,1.7,LEATH)
    c.oy=up
    arm(c,-1,GOB,GOB,f,top=25)
    c.ell(16,28,6.2,5.2,GOB)
    c.poly([(10,27),(22,27),(23.4,33.4),(19,31.6),(16,33.6),(13,31.6),(9,33.4)], LEATH)
    h=arm(c,1,GOB,GOB,f,top=25)
    c.poly([(9,16),(1,11.5),(4,18),(10,21)], GOB); c.poly([(23,16),(31,11.5),(28,18),(22,21)], GOB)
    head(c,GOB,16,18,8.2,7.4)
    c.poly([(10,12.6),(16,8),(22,12.6),(16,11.4)], R("#2c140c","#5c3010","#8c4c18","#b47030"))
    if view=="front":
        for x in (12,19):
            c.rect(x,16,3,3,hx("#ffe048")); c.rect(x+1,17,1,2,INK)
        c.rect(11,14.8,4,1,GOB[0]); c.rect(19,14.8,4,1,GOB[0])
        c.ell(17,20.4,1.8,1.6,GOB)
        c.rect(13,22.6,9,1.4,hx("#3c1018")); c.rect(14,22.6,1,1,EYEW); c.rect(20,22.6,1,1,EYEW)
    else:
        c.ell(16,15,6,3,GOB)
    sword(c,h,f,R("#2c2420","#6c5c50","#9c8c78","#ccc0a8"))

def imp(c, view, f):
    up = -2 if f==1 else (-1 if f==0 else -3)
    c.oy=up
    wing=R("#1c0430","#48146c","#6c249c","#9444c4")
    spread = 2 if f==1 else 0
    c.poly([(12,24),(1,15-spread),(3,22),(1,27),(6,25),(8,29),(12,28)], wing)
    c.poly([(20,24),(31,15-spread),(29,22),(31,27),(26,25),(24,29),(20,28)], wing)
    c.cap(19,31,24,35,1.0,IMPC); c.cap(24,35,27,32,.9,IMPC); c.poly([(26,29),(30,31),(27,33.4)], RED)
    c.cap(14,31,13,35,1.6,IMPC); c.cap(18,31,19,35,1.6,IMPC)
    c.ell(16,27.6,5.4,5.0,IMPC)
    arm(c,-1,IMPC,IMPC,f,top=25)
    h=arm(c,1,IMPC,IMPC,f,top=25)
    head(c,IMPC,16,16.6,7.8,7.4)
    c.poly([(9.6,13),(6.6,4.6),(13.4,10)], CREAM); c.poly([(22.4,13),(25.4,4.6),(18.6,10)], CREAM)
    if view=="front":
        for x in (12,19):
            c.rect(x,15,3,3,hx("#ffe048")); c.rect(x+1,15,1,3,INK)
        c.poly([(12.6,20),(21,20),(17,23)], R("#20040c","#4c0c18","#4c0c18","#4c0c18"))
        c.rect(14,20,1,1.4,EYEW); c.rect(19,20,1,1.4,EYEW)
    c.ell(h[0]+1,h[1]-2,2.2,2.6,FLAME)

def knight(c, view, f, boss=False):
    up = -1 if f==1 else 0
    body = BLACK if boss else STEEL
    trim = GOLD if boss else BLUE
    cape = R("#2c040c","#6c0c1c","#a01c28","#d04438") if boss else BLUE
    legs(c, body, body, f, 1)
    c.oy=up
    c.poly([(9,22),(23,22),(27 if view=="back" else 25,35),(5 if view=="back" else 7,35)], cape)
    arm(c,-1,body,body,f)
    torso(c, body, 22, 32, 6.6, 6.0)
    if view=="front":
        c.cap(16,23,16,29,.9,trim); c.cap(13.4,25,18.6,25,.9,trim)
    else:
        c.poly([(10,22),(22,22),(24.5,34),(7.5,34)], cape)
    belt(c,GOLD if boss else LEATH,30)
    h=arm(c,1,body,body,f)
    c.ell(9.4,23.4,3.8,3.0,body); c.ell(22.6,23.4,3.8,3.0,body)
    c.cap(7,24.6,11.6,25,.6,trim); c.cap(20.4,25,25,24.6,.6,trim)
    head(c,body,16,14,8.0,8.2)
    if boss:
        c.poly([(9,10),(5.4,1.6),(12.6,7)], GOLD); c.poly([(23,10),(26.6,1.6),(19.4,7)], GOLD)
        c.poly([(12,8),(13,3),(16,6),(19,3),(20,8)], GOLD)
    else:
        c.cap(16,6.5,13,2.6,1.6,RED); c.cap(13,2.6,8.4,4,1.4,RED)
    if view=="front":
        c.poly([(10.4,12.6),(23.4,12.6),(22.4,16),(17.6,16),(17,20),(16,20),(15.4,16),(11.4,16)], R("#08040c","#140c1c","#140c1c","#140c1c"))
        g = hx("#ff3838") if boss else hx("#8cd8ff")
        c.rect(13,13.6,2,1,g); c.rect(19,13.6,2,1,g)
    else:
        c.cap(16,8,16,20,.7,body)
    sword(c,h,f,R("#200828","#54246c","#8444a4","#c884e4") if boss else STEEL, True)

def tyrant(c,v,f): knight(c,v,f,True)

def mage(c, view, f):
    up = -1 if f==1 else 0
    c.ell(12,36.4,2.8,1.7,LEATH); c.ell(20,36.4,2.8,1.7,LEATH)
    c.oy=up
    arm(c,-1,RED,SKIN,f)
    c.poly([(11,22),(21,22),(24.6,35),(7.4,35)], RED)
    c.cap(8,34,24,34,.9,GOLD)
    if view=="front": c.cap(16,23,16.4,33,.9,GOLD)
    h=arm(c,1,RED,SKIN,f)
    head(c,SKIN,16.2,16,6.8,6.6)
    if view=="front":
        eyes(c,13,15,6,"#3c0c20",tall=2)
        c.poly([(9,18.5),(24,18.5),(22,23),(11,23)], RED)
    else:
        c.ell(16,15,7,6,HAIRB)
    c.ell(16,11.4,11.6,2.6,RED)
    c.poly([(9.6,11),(22.6,11),(19,4.6),(24.6,1.4),(15,2)], RED)
    c.cap(10,10,22,10,.8,GOLD)
    staff(c,h,f,FLAME,GOLD)

CAST = dict(pinco=pinco, pooh=bear, bean=bean, babybean=babybean, asmon=asmon, kaise=kaise, mogu=mogu,
    kermit=toad, darkkermit=shadetoad, pooping=sage, bronny=bronny,
    bandit=bandit, goblin=goblin, imp=imp, knight=knight, mage=mage, boss=tyrant)
ORDER = list(CAST)

def render(name, view, f, sc=1):
    c=Canvas(CW,CH,sc)
    CAST[name](c,view,f)
    return c.image()

def build_sprites():
    sheet=Image.new("RGBA",(CW*6, CH*len(ORDER)),(0,0,0,0))
    port=Image.new("RGBA",(64*len(ORDER),64),(0,0,0,0))
    for r,n in enumerate(ORDER):
        for vi,v in enumerate(("front","back")):
            for f in range(3):
                sheet.alpha_composite(render(n,v,f),((vi*3+f)*CW, r*CH))
        big=render(n,"front",0,2)
        top = 0 if n in ("boss","knight","mage","darkkermit","kermit","imp") else 6
        if n in ("mogu",): top=20
        if n=="goblin": top=12
        if n in ("bean",): top=4
        if n=="babybean": top=12
        port.alpha_composite(big.crop((0,top,64,top+60 if top+60<=80 else 80)),(r*64,2))
    sheet.save(OUT+"/sprites.png")
    port.save(OUT+"/portraits.png")
    prev=Image.new("RGBA",(CW*6*5, CH*len(ORDER)*5),hx("#7aa860"))
    prev.alpha_composite(sheet.resize((sheet.width*5,sheet.height*5),Image.NEAREST))
    half=CH*9*5
    prev.crop((0,0,prev.width,half)).save("/tmp/sheet_a.png")
    prev.crop((0,half,prev.width,prev.height)).save("/tmp/sheet_b.png")
    p2=Image.new("RGBA",(64*9*4,64*2*4),hx("#e8d8b0"))
    big=port.resize((port.width*4,256),Image.NEAREST)
    p2.alpha_composite(big.crop((0,0,64*9*4,256)),(0,0)); p2.alpha_composite(big.crop((64*9*4,0,port.width*4,256)),(0,256))
    p2.save("/tmp/portraits_preview.png")

if __name__=="__main__":
    import os
    os.makedirs(OUT,exist_ok=True)
    build_sprites()
    try:
        import build_world
        build_world.build()
    except ImportError: pass
    print("ok")
