from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
SRC="/root/.claude/uploads/59bfa84a-0ae3-595d-b887-9f9b47070ae1/d697e611-image.png"
OUT="/home/user/music2026-site/cover/"
F="fonts/"
def mont(sz,w=b"Black"):
    f=ImageFont.truetype(F+"Montserrat%5Bwght%5D.ttf",sz); f.set_variation_by_name(w); return f
def play(sz,w=b"Bold"):
    f=ImageFont.truetype(F+"PlayfairDisplay%5Bwght%5D.ttf",sz); f.set_variation_by_name(w); return f
def script(sz): return ImageFont.truetype(F+"GreatVibes-Regular.ttf",sz)
src=Image.open(SRC).convert("RGB")
# soften the over-saturated look slightly
src=ImageEnhance.Color(src).enhance(0.92)

def glow_text(base,xy,text,font,fill,glow=(0,0,0),r=12,anchor="la",stroke=0,sc=None):
    layer=Image.new("RGBA",base.size,(0,0,0,0)); d=ImageDraw.Draw(layer)
    d.text(xy,text,font=font,fill=glow+(230,),anchor=anchor,stroke_width=max(stroke,4),stroke_fill=glow+(230,))
    layer=layer.filter(ImageFilter.GaussianBlur(r)); base.alpha_composite(layer)
    ImageDraw.Draw(base).text(xy,text,font=font,fill=fill,anchor=anchor,stroke_width=stroke,stroke_fill=sc)

# ---------- YouTube preview 1280x720 ----------
W,H=1280,720
bg=src.resize((W,int(src.height*W/src.width)),Image.LANCZOS).crop((0,300,W,300+H))
bg=bg.filter(ImageFilter.GaussianBlur(18)); bg=ImageEnhance.Brightness(bg).enhance(0.45)
canvas=bg.convert("RGBA")
# person crop: x 300-940, y 270-1010 (face to hips), scaled to 720 high
pc=src.crop((410,270,1086,1010)); s=H/pc.height
pc=pc.resize((int(pc.width*s),H),Image.LANCZOS).convert("RGBA")
mask=Image.new("L",pc.size,255); md=ImageDraw.Draw(mask)
fe=70
for x in range(fe): md.line([(x,0),(x,H)],fill=int(255*(x/fe)**1.4))
pc.putalpha(mask)
canvas.alpha_composite(pc,(W-pc.width,0))
# left dark gradient for text legibility
g=Image.new("RGBA",(W,H),(0,0,0,0)); gd=ImageDraw.Draw(g)
for x in range(700): gd.line([(x,0),(x,H)],fill=(5,8,30,int(170*(1-x/700))))
canvas.alpha_composite(g)
glow_text(canvas,(50,170),"АРМАНДАР",mont(92),(255,255,255),glow=(40,90,255),r=16)
glow_text(canvas,(60,300),"орындалады",script(128),(255,70,80),glow=(120,0,20),r=14)
d=ImageDraw.Draw(canvas)
d.rounded_rectangle((64,520,470,590),radius=35,fill=(200,20,40))
d.text((267,555),"ЖАҢА ЖЫЛДЫҚ ӘН",font=mont(36,b"ExtraBold"),fill="white",anchor="mm")
canvas.convert("RGB").save(OUT+"preview_youtube_1280x720.jpg",quality=95)

# ---------- Square cover 3000x3000 ----------
S=1086
S=760
sq=src.crop((326,280,326+S,280+S)).resize((3000,3000),Image.LANCZOS).filter(ImageFilter.UnsharpMask(2,60,2))
cv=sq.convert("RGBA")
bl=sq.filter(ImageFilter.GaussianBlur(60))
bl=ImageEnhance.Brightness(bl).enhance(0.55).convert("RGBA"); m=Image.new("L",cv.size,0); mdd=ImageDraw.Draw(m)
for x in range(1000): mdd.line([(x,0),(x,3000)],fill=int(255*min(1,(1-x/1000)*1.6)))
bl.putalpha(m); cv.alpha_composite(bl)
g=Image.new("RGBA",cv.size,(0,0,0,0)); gd=ImageDraw.Draw(g)
for y in range(1100): gd.line([(0,3000-y),(3000,3000-y)],fill=(5,8,30,int(215*(1-y/1100)**1.2)))
cv.alpha_composite(g)
glow_text(cv,(1500,2440),"АРМАНДАР",play(300,b"Black"),(255,255,255),glow=(40,90,255),r=30,anchor="mm")
glow_text(cv,(1500,2730),"орындалады",script(330),(255,80,90),glow=(100,0,20),r=26,anchor="mm")
ImageDraw.Draw(cv).text((1500,2920),"ЖАҢА ЖЫЛДЫҚ ӘН · 2027",font=mont(80,b"SemiBold"),fill=(235,235,255),anchor="mm")
cv.convert("RGB").save(OUT+"cover_3000x3000.jpg",quality=93)
cv.convert("RGB").resize((800,800),Image.LANCZOS).save("cover_check.jpg")
