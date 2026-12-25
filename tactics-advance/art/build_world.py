import math, random
from PIL import Image, ImageDraw
from build_art import *

def C(s): return hx(s)

# ---------------- ground tiles ----------------
def diamond_w(y): return 2*(y+1) if y<8 else 2*(16-y)
def diamond():
    for y in range(16):
        w=diamond_w(y)
        for x in range(16-w, 16+w): yield x,y
def uv(x,y):
    X=x+.5-16; Y=y+.5
    return (Y/16+X/32, Y/16-X/32)

PAL = {
 'g': ["#3f7c30","#58983a","#72b444","#90cc50","#c4e878"],
 'f': ["#24502a","#336c30","#458634","#5c9e3a","#90b850"],
 'd': ["#805430","#a4743e","#c49452","#dcb26a","#f0d494"],
 'c': ["#5c5668","#827c88","#a8a29c","#c8c0ac","#e8e0c4"],
 's': ["#4c4a68","#6e6c8c","#9290aa","#b2b0c4","#dcdae4"],
 'n': ["#8ca0cc","#b0c4e4","#d8e6f6","#eef6ff","#ffffff"],
 'w': ["#1c4c94","#2668b0","#3488c8","#5cb4dc","#d4f6ff"],
 'l': ["#6c1808","#b83010","#ec6418","#ffac28","#fff088"],
 'b': ["#4a280e","#764418","#a06828","#c08c40","#e0b464"],
}

def noise(seed, cell=4):
    rnd=random.Random(seed); g={}
    def v(u,w):
        iu,iw=int(math.floor(u/cell)),int(math.floor(w/cell))
        fu,fw=u/cell-iu, w/cell-iw
        def k(a,b):
            if (a,b) not in g: g[(a,b)]=rnd.random()
            return g[(a,b)]
        return (k(iu,iw)*(1-fu)+k(iu+1,iw)*fu)*(1-fw)+(k(iu,iw+1)*(1-fu)+k(iu+1,iw+1)*fu)*fw
    return v

def top_tile(t, var):
    im=Image.new("RGBA",(32,16),(0,0,0,0)); p=im.load()
    pal=[C(c) for c in PAL[t]]
    rnd=random.Random(ord(t)*97+var); nz=noise(ord(t)*31+var,5)
    for x,y in diamond():
        u,v=uv(x,y); n=nz(x,y*2)+(BAYER[y&3][x&3]/16-.5)*.22
        if t in "gf": col=pal[1] if n<.36 else (pal[3] if n>.68 else pal[2])
        elif t=="d": col=pal[1] if n<.3 else (pal[3] if n>.66 else pal[2])
        elif t=="n": col=pal[2] if n<.4 else pal[3]
        elif t=="c":
            # offset cobbles in tile space
            row=int(v*3); off=.17 if row%2 else 0
            cu=(u+off)*3; cv=v*3
            fu,fv=cu%1,cv%1
            k=random.Random(var*77+int(cu)*13+row*7).random()
            col=pal[2] if k<.55 else pal[3]
            if fu<.3 and fv>.1 or fv<.28: 
                if col==pal[3] or k>.3: col=pal[4] if (fv<.28 and fu>.15) else col
            if fu>.86 or fv>.84: col=pal[1]
            if fu>.93 and fv>.5: col=pal[0]
        elif t=="s":
            fu,fv=(u*2+(0 if var%2==0 else .5 if int(v*2)%2 else 0))%1,(v*2)%1
            col=pal[3] if n>.6 else pal[2]
            if fu<.1 or fv<.1: col=pal[4]
            if fu>.9 or fv>.9: col=pal[0] if (fu>.95 or fv>.95) else pal[1]
        elif t=="b":
            fu=(u*4)%1; col=pal[2] if int(u*4)%2 else pal[3]
            if fu<.16: col=pal[4]
            if fu>.82: col=pal[0]
            if (int(v*16)%7==3) and fu>.2: col=pal[1]
            if (abs(v-.1)<.05 or abs(v-.9)<.05) and .35<fu<.62: col=pal[0]
        elif t=="w":
            ph=var*2.1
            a=math.sin(x*.55+y*1.3+ph)+math.sin(x*.23-y*.9+ph*1.7)
            col=pal[2] if a>-.3 else pal[1]
            if a>1.25: col=pal[3]
            if a>1.72: col=pal[4]
        else:
            ph=var*2.1
            a=math.sin(x*.4+y*.9+ph)+math.sin(x*.27-y*1.1-ph)+nz(x,y*2)*1.4-.7
            col=pal[2]
            if a>.6: col=pal[3]
            if a>1.45: col=pal[4]
            if a<-.55: col=pal[1]
            if a<-1.3: col=pal[0]
        p[x,y]=col
    def put(x,y,c):
        if 0<=x<32 and 0<=y<16 and p[x,y][3]: p[x,y]=c
    def inner(): 
        while True:
            x,y=rnd.randrange(3,29),rnd.randrange(2,14)
            u,v=uv(x,y)
            if .12<u<.88 and .12<v<.88: return x,y
    if t in "gf":
        for _ in range(13):
            x,y=inner(); put(x,y,pal[4] if rnd.random()<.35 else pal[3]); put(x,y+1,pal[1]); put(x+1,y+1,pal[0] if rnd.random()<.3 else pal[1])
        if var in (1,3):
            fc=C("#fff4f8") if var==1 else C("#ffd848")
            for _ in range(3):
                x,y=inner(); put(x,y,fc); put(x-1,y,fc); put(x,y-1,fc); put(x+1,y,fc); put(x,y,C("#f08838")); put(x,y+1,pal[0])
        if t=="f":
            for _ in range(6):
                x,y=inner(); k=C(rnd.choice(["#b87828","#985c24","#d0a038"])); put(x,y,k); put(x+1,y,k)
    if t in "dn":
        for _ in range(5 if t=="d" else 4):
            x,y=inner()
            if t=="d": put(x,y,pal[4]); put(x+1,y,pal[3]); put(x,y+1,pal[0]); put(x+1,y+1,pal[0])
            else: put(x,y,pal[4]); put(x+1,y,pal[1]); put(x-1,y,pal[1])
    # lit back edges, shaded front edges
    for y in range(16):
        w=diamond_w(y)
        for x in (16-w,16-w+1,16+w-2,16+w-1):
            if t in "wl": continue
            if y<8: put(x,y,pal[3] if t!="n" else pal[4])
            else: put(x,y,pal[1] if t!="n" else pal[1])
    return im

def side(t, left, top, var=0):
    """16x16 cliff face segment: one height step of 8px, skewed."""
    im=Image.new("RGBA",(16,16),(0,0,0,0)); p=im.load()
    rnd=random.Random(ord(t)*7+left*3+top+var*11)
    if t in "gfdbcsn": 
        if t in "gfd": base=["#3c2012","#5e361c","#83502a","#a87040"]
        elif t=="b": base=["#2c180a","#502c10","#74441a","#985e28"]
        elif t=="n": base=["#3c4874","#58689c","#7c90c0","#a4b8dc"]
        else: base=["#34304a","#524e68","#747088","#9c98a8"]
    elif t=="w": base=["#10306c","#1c4c94","#2668b0","#5cb4dc"]
    else: base=["#300c08","#54180c","#7c2410","#c84810"]
    b=[C(c) for c in base]
    if not left: b=[(int(c[0]*.78),int(c[1]*.76),int(c[2]*.84),255) for c in b]
    nz=noise(ord(t)+var+left*5,4)
    stones=[(rnd.randrange(1,13),rnd.randrange(2,7),rnd.randrange(2,4)) for _ in range(2)]
    for x in range(16):
        y0 = x//2 if left else 8-(x+1)//2
        for d in range(8):
            y=y0+d
            n=nz(x,d*1.6)+(BAYER[y&3][x&3]/16-.5)*.25
            col=b[1] if n<.45 else b[2]
            if t in "csn":
                row=d//4; bx=(x+(4 if row else 0))%8
                col=b[2] if n<.66 else b[3]
                if bx==0 or d%4==3: col=b[0]
                elif bx==1 or d%4==0: col=b[3]
                elif bx==7: col=b[1]
            elif t=="b":
                col=b[2] if (x//4)%2 else b[1]
                if x%4==0: col=b[0]
                if x%4==1: col=b[3]
            elif t=="w":
                col=b[1] if d>2 else b[2]
                if (x*3+d*5+var)%17==0: col=b[3]
            elif t=="l":
                col=b[1]
                if n>.66: col=b[2]
                if (x+d*3)%13==0: col=b[3]
            else:
                if d==5 and nz(x,9)>.4: col=b[0]
                if d==6 and nz(x,9)>.4: col=b[3]
                for sx,sd,sw in stones:
                    if sx<=x<sx+sw and sd<=d<sd+2: col=b[3] if d==sd else b[0] if x==sx+sw-1 else C("#98785c") if left else C("#765c4c")
            p[x,y]=col
        if top:
            if t in "gfn":
                pal=[C(c) for c in PAL[t]]
                drip=2+[0,1,2,0,0,1,3,1,0,0,2,1,0,0,1,0][(x+var*5+(0 if left else 7))%16]
                for d in range(drip):
                    col=pal[3] if d==0 else (pal[2] if d<drip-1 else pal[1])
                    if not left and d>0: col=pal[1] if d<drip-1 else pal[0]
                    p[x,y0+d]=col
                p[x,y0+drip]=b[0]
            elif t not in "wl":
                pal=[C(c) for c in PAL[t]]
                p[x,y0]=pal[4] if left else pal[3]; p[x,y0+1]=b[0]
            elif t=="w":
                p[x,y0]=C("#d4f6ff") if (x+var)%5<3 else C("#5cb4dc")
            else:
                p[x,y0]=C("#ffac28")
    # corner shade
    for y in range(16):
        x=0 if left else 15
        if p[x,y][3]:
            c=p[x,y]; k=1.18 if left else .7
            p[x,y]=(min(255,int(c[0]*k)),min(255,int(c[1]*k)),min(255,int(c[2]*k)),255)
    return im

TERR="gfdcsnwlb"
def build_tiles():
    tops=Image.new("RGBA",(32*4,16*len(TERR)),(0,0,0,0))
    sides=Image.new("RGBA",(16*4,16*len(TERR)),(0,0,0,0))
    for r,t in enumerate(TERR):
        for v in range(4): tops.paste(top_tile(t,v),(v*32,r*16))
        for i,(l,tp) in enumerate(((True,True),(True,False),(False,True),(False,False))):
            sides.paste(side(t,l,tp),(i*16,r*16))
    tops.save(OUT+"/tiles.png"); sides.save(OUT+"/sides.png")

# ---------------- props (48x64, base at y=58) ----------------
LEAF=R("#123820","#256a2c","#449a34","#80c440")
PINE=R("#0c2c30","#1a5048","#2c7858","#60a870")
ROCK=R("#2c2a40","#605c74","#8c889c","#bcb8c4")
SNOWR=R("#5870a8","#a8bce0","#e0ecfa","#ffffff")

def pc(): 
    c=Canvas(48,64,1); return c

def p_tree(c, snowy=False):
    c.cap(24,57,24,38,3.2,WOOD); c.cap(24,46,17,38,1.6,WOOD); c.cap(24,44,31,36,1.6,WOOD)
    c.cap(22,56,18,59,1.4,WOOD); c.cap(26,56,31,59,1.4,WOOD)
    for x,y,rx,ry in ((15,33,11,9),(33,32,11,9),(24,36,12,8),(18,22,11,10),(31,21,11,10),(24,15,11,10),(24,27,12,10)):
        c.ell(x,y,rx,ry,LEAF)
    rnd=random.Random(5)
    for _ in range(90):
        x,y=rnd.randrange(8,41),rnd.randrange(8,40)
        if c.px[y*48+x] in LEAF[1:]:
            c.rect(x,y,2,1,LEAF[3] if y<26 else LEAF[2]); c.rect(x+1,y+1,1,1,LEAF[1])
def p_pine(c, snow=False):
    c.cap(24,58,24,46,2.6,WOOD)
    for top,bot,w in ((28,50,17),(18,39,14),(8,28,11),(2,17,7)):
        c.poly([(24,top),(24+w,bot),(24+w*.5,bot-3),(24,bot+2),(24-w*.5,bot-3),(24-w,bot)],PINE)
        if snow: c.poly([(24,top),(24+w*.55,top+(bot-top)*.55),(24+w*.2,top+(bot-top)*.45),(24,top+(bot-top)*.62),(24-w*.25,top+(bot-top)*.45),(24-w*.55,top+(bot-top)*.55)],SNOWR)
def p_snowpine(c): p_pine(c,True)
def p_bush(c):
    for x,y,rx,ry in ((17,52,8,6.5),(31,52,8,6.5),(24,48,9,8)): c.ell(x,y,rx,ry,LEAF)
    for x,y in ((18,50),(27,46),(31,52),(22,54)): c.rect(x,y,2,2,hx("#e83c48")); c.rect(x,y,1,1,hx("#ffb0a0"))
def p_rock(c):
    c.poly([(11,58),(13,47),(20,40),(29,42),(36,49),(37,57),(28,60)],ROCK)
    c.poly([(30,59),(32,52),(39,51),(42,58),(37,60)],ROCK)
    c.cap(20,43,23,50,.5,ROCK); c.ell(16,57,4,2,LEAF)
def p_snowrock(c):
    p_rock(c); c.poly([(13,47),(20,40),(29,42),(34,47),(28,46),(24,49),(19,46)],SNOWR)
def p_crate(c):
    c.poly([(13,42),(27,42),(27,59),(13,59)],WOOD); c.poly([(27,42),(36,37),(36,53),(27,59)],LEATH)
    c.poly([(13,42),(23,37),(36,37),(27,42)],R("#2c180c","#8e602c","#bc8c48","#e0b870"))
    c.cap(14,43,26,58,1,LEATH); c.cap(14,58,26,43,1,LEATH)
def p_barrel(c):
    c.ell(24,51,9,9.5,WOOD); c.rect(16,46,16,2,STEEL[1]); c.rect(16,55,16,2,STEEL[1]); c.ell(24,42,7.4,2.8,LEATH)
def p_lantern(c):
    c.cap(24,58,24,28,1.5,WOOD); c.cap(24,29,31,29,1,WOOD); c.ell(24,58,5,2,ROCK)
    c.poly([(28,31),(36,31),(35,40),(29,40)],FLAME); c.rect(27,30,10,2,BLACK[2]); c.rect(28,40,8,2,BLACK[2]); c.rect(31,33,2,5,hx("#fff8c0"))
def p_pillar(c):
    c.poly([(17,58),(18,22),(23,25),(27,19),(30,23),(31,58)],ROCK)
    c.poly([(14,54),(34,54),(34,60),(14,60)],ROCK)
    c.rect(21,26,1,28,ROCK[1]); c.rect(26,27,1,27,ROCK[1])
    for x,y in ((18,40),(19,44),(18,49),(29,52),(30,48)): c.ell(x,y,2.4,2,LEAF)
def p_banner(c):
    c.cap(19,59,19,14,1.3,WOOD); c.ell(19,13,2.4,2.4,GOLD)
    c.poly([(20,18),(38,20),(37,40),(31,36),(26,42),(20,37)],TEAL)
    c.cap(21,21,36,23,.6,GOLD); c.ell(28.5,29,4,4,GOLD); c.ell(28.5,29,1.6,1.6,TEAL)
def p_crystal(c):
    c.poly([(24,30),(30,44),(27,59),(21,59),(18,44)],AQUA); c.poly([(15,45),(19,52),(18,59),(12,57)],AQUA); c.poly([(34,42),(37,52),(32,59),(29,52)],AQUA)
    c.cap(23,36,21,48,.7,WHITE)
def p_tuft(c):
    for x,h in ((16,6),(19,10),(22,7),(30,8),(33,5)): c.cap(x,59,x+(x-24)*.2,59-h,.8,LEAF)
    for x,y in ((19,48),(30,50)): c.ell(x,y,2.6,2.4,WHITE); c.rect(x-1,y-1,2,2,GOLD[2])

def house(c,wall,roof,sign):
    c.poly([(9,36),(24,42),(24,59),(9,52)],wall); c.poly([(24,42),(40,34),(40,51),(24,59)],R("#4a2c1c","#a8825c","#cca878","#e8cc9c"))
    c.poly([(9,36),(17,22),(24,42)],wall)
    c.poly([(6,37),(17,19),(34,12),(24,44)],roof); c.poly([(17,19),(34,12),(43,34),(24,44)],roof)
    for k in (0,1,2): c.cap(20+k*1.5,24+k*6,36+k*1.8,16+k*6,.5,LEATH)
    c.poly([(13,45),(19,47.5),(19,57),(13,54)],LEATH); c.rect(17,51,1,1,GOLD[3])
    for x,y in ((29,46),(35,43)): c.poly([(x,y),(x+4,y-2),(x+4,y+4),(x,y+6)],GOLD)
    c.ell(16,34,3,3,sign)
def p_inn(c): house(c,CREAM,RED,GOLD)
def p_hall(c):
    house(c,R("#2c2a40","#8c889c","#bcb8c4","#e4e0e8"),BLUE,GOLD)
    c.cap(34,13,34,3,.8,WOOD); c.poly([(34,3),(44,5),(34,9)],RED)
def p_stall(c):
    c.cap(12,58,12,30,1.3,WOOD); c.cap(36,58,36,30,1.3,WOOD)
    c.poly([(10,44),(38,44),(38,58),(10,58)],WOOD); c.poly([(10,44),(14,40),(42,40),(38,44)],CREAM)
    for x,col in ((17,RED),(24,PEA),(31,GOLD)): c.ell(x,41,3,2.6,col)
    for i in range(7):
        x=7+i*5; c.poly([(x,24),(x+5,24),(x+5,34),(x+2.5,37),(x,34)],TEAL if i%2 else CREAM)
PROPS=["tree","pine","snowpine","bush","rock","snowrock","crate","barrel","lantern","pillar","banner","crystal","tuft","inn","stall","hall"]
def build_props():
    sheet=Image.new("RGBA",(48*len(PROPS),64),(0,0,0,0))
    for i,n in enumerate(PROPS):
        c=pc(); globals()["p_"+n](c); sheet.alpha_composite(c.image(),(i*48,0))
    sheet.save(OUT+"/props.png")

# ---------------- painted backdrops 240x420 ----------------
def lerp(a,b,t): return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))+(255,)
def sky(p,W,H,stops):
    n=len(stops)-1
    bands=26
    for y in range(H):
        for x in range(W):
            t=y/(H-1)*bands
            b=int(t)+(1 if (t%1)>(BAYER[y&3][x&3]+.5)/16 else 0)
            f=min(1,b/bands)*n; i=min(n-1,int(f))
            p[x,y]=lerp(C(stops[i]),C(stops[i+1]),f-i)
def cloud(im,cx,cy,s,cols,seed):
    rnd=random.Random(seed)
    lobes=[(cx+rnd.uniform(-1.6,1.6)*s, cy-rnd.uniform(0,.55)*s, rnd.uniform(.45,.9)*s) for _ in range(9)]
    p=im.load(); W,H=im.size
    for y in range(max(0,int(cy-2*s)),min(H,int(cy+s*.35))):
        for x in range(max(0,int(cx-3*s)),min(W,int(cx+3*s))):
            best=None
            for lx,ly,r in lobes:
                if (x-lx)**2+(y-ly)**2<=r*r:
                    v=-((x-lx)*.3+(y-ly)*.95)/r
                    best=v if best is None else max(best,v)
            if best is None: continue
            d=(BAYER[y&3][x&3]/16-.5)*.25
            p[x,y]=C(cols[2] if best+d>.45 else cols[1] if best+d>-.2 else cols[0])
def ridge(im,base,amp,seed,col,hi,trees=None,rough=7):
    rnd=random.Random(seed); W,H=im.size; p=im.load()
    a,b,c=rnd.random()*7,rnd.random()*7,rnd.random()*7
    ys=[]
    for x in range(W):
        y=base-int(amp*(math.sin(x/37+a)*.55+math.sin(x/17+b)*.3+math.sin(x/rough+c)*.15))
        ys.append(y)
        for yy in range(max(0,y),H): 
            p[x,yy]=C(hi) if yy<y+2 else C(col)
    if trees:
        for _ in range(trees[1]):
            x=rnd.randrange(W); y=ys[x]+rnd.randrange(3,30); h=rnd.randrange(5,10)
            for d in range(h):
                for xx in range(x-d//2,x+d//2+1):
                    if 0<=xx<W and 0<=y+d-h<H: p[xx,y+d-h]=C(trees[0])
    return ys
def castle(d,x,y,s,body,lit,roof):
    for dx,w,h in ((-18,8,26),(-8,16,20),(10,8,34),(20,7,18)):
        d.rectangle([x+dx*s,y-h*s,x+(dx+w)*s,y],fill=C(body))
        d.rectangle([x+dx*s,y-h*s,x+(dx+2)*s,y],fill=C(lit))
        d.polygon([(x+(dx-1)*s,y-h*s),(x+(dx+w/2)*s,y-(h+10)*s),(x+(dx+w+1)*s,y-h*s)],fill=C(roof))
        d.rectangle([x+(dx+w/2)*s-1,y-(h-6)*s,x+(dx+w/2)*s,y-(h-9)*s],fill=C("#ffe088"))

THEMES={
 "meadow":dict(sky=["#3c78c8","#6cb0e4","#b4e0ee","#fce8b8"],cl=["#a8c8e8","#e4f0fc","#ffffff"],far="#7ca0c0",farh="#a4c4d8",mid="#5c9468",midh="#8cbc70",tree="#3c7450",near="#3c7438",nearh="#6ca444"),
 "woods":dict(sky=["#2c5c80","#54948c","#a8cc98","#f0e4a0"],cl=["#88b0a0","#c8dcb8","#f4f4d8"],far="#58887c",farh="#7ca890",mid="#346450",midh="#4c845c",tree="#1c4838",near="#1c4430",nearh="#346438"),
 "bridge":dict(sky=["#4c5cb0","#9c84c4","#f0a894","#ffdc9c"],cl=["#b878a8","#f4b4a8","#ffe4c8"],far="#8478a8",farh="#b098b8",mid="#587070",midh="#849484",tree="#385058",near="#38584c",nearh="#5c8054"),
 "snow":dict(sky=["#344c94","#6484c0","#a8c4e4","#e4ecf8"],cl=["#8ca4d0","#c8d8f0","#f4f8ff"],far="#8c9cc4",farh="#ffffff",mid="#a8bcdc",midh="#eef6ff",tree="#3c5c78",near="#c4d8f0",nearh="#ffffff"),
 "ramparts":dict(sky=["#2c2c6c","#6c4c94","#d4707c","#ffc078"],cl=["#7c4884","#d47c88","#ffc4a0"],far="#5c4874",farh="#906488",mid="#44385c",midh="#685070",tree="#2c2844",near="#2c2c40",nearh="#4c4050"),
 "lava":dict(sky=["#180c24","#4c1430","#a42c20","#f88428"],cl=["#2c1428","#54202c","#903428"],far="#4c1c28",farh="#8c2c20",mid="#30101c",midh="#64201c",tree="#180810",near="#1c0a14",nearh="#c84414"),
}
def build_bg(name,T):
    W,H=240,420
    im=Image.new("RGBA",(W,H)); sky(im.load(),W,H,T["sky"]+[T["sky"][-1]])
    for i,(x,y,s) in enumerate(((46,62,19),(196,38,14),(156,112,24),(18,150,13),(210,168,11))):
        cloud(im,x,y,s,T["cl"],i+len(name))
    ridge(im,205,26,3+len(name),T["far"],T["farh"],rough=9)
    d=ImageDraw.Draw(im)
    castle(d,176,200,1.15,T["far"],T["farh"],T["mid"])
    ridge(im,246,20,8+len(name),T["mid"],T["midh"],(T["tree"],90))
    ridge(im,318,22,15+len(name),T["near"],T["nearh"],(T["tree"],130))
    # textured foreground
    p=im.load(); rnd=random.Random(len(name)*9)
    for _ in range(900):
        x=rnd.randrange(W-3); y=rnd.randrange(340,H-3); k=C(T["nearh"] if rnd.random()<.5 else T["tree"])
        p[x,y]=k; p[x+1,y]=k; p[x+1,y-1]=k
    if name=="lava":
        for x in range(W):
            y=384+int(5*math.sin(x/19))
            for yy in range(y,H): p[x,yy]=C("#ffac28" if yy<y+2 else "#e4501c" if (x+yy*3)%23>4 else "#ffac28")
    im.convert("RGB").save(OUT+"/bg_"+name+".png")

def build():
    build_tiles(); build_props()
    for n,T in THEMES.items(): build_bg(n,T)
    # preview
    prev=Image.new("RGBA",(128*5+40+64*5+20, max(16*9*5, 420*1)),hx("#202028"))
    prev.alpha_composite(Image.open(OUT+"/tiles.png").resize((640,16*9*5),Image.NEAREST),(0,0))
    prev.alpha_composite(Image.open(OUT+"/sides.png").resize((320,16*9*5),Image.NEAREST),(660,0))
    prev.save("/tmp/tiles_preview.png")
    pr=Image.open(OUT+"/props.png"); prev=Image.new("RGBA",(48*7*4,64*2*4),hx("#7aa860"))
    big=pr.resize((pr.width*4,256),Image.NEAREST)
    prev.alpha_composite(big.crop((0,0,48*7*4,256)),(0,0)); prev.alpha_composite(big.crop((48*7*4,0,pr.width*4,256)),(0,256)); prev.save("/tmp/props_preview.png")
    s=Image.new("RGB",(240*6,420))
    for i,n in enumerate(THEMES): s.paste(Image.open(OUT+"/bg_"+n+".png"),(i*240,0))
    s.save("/tmp/bg_preview.png")
