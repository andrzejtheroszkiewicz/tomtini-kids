import sys, numpy as np
from PIL import Image, ImageFilter, ImageEnhance
B='/home/claude/tomtini-kids/werkstatt/bild/'
src=Image.open(__file__.rsplit('/',1)[0]+'/mimi-fertig.png').convert('RGBA')
# Verstecke: Zimmer, Mitte x %, Boden y % (Auflagepunkt), Breite %, Spiegeln
V=[('dachkammer',41.8,62.0,6.6,False),
   ('wohnzimmer',76.4,64.6,4.6,True),
   ('schlafzimmer',46.0,58.6,4.8,False),
   ('vorratskammer',63.2,45.6,4.0,False),
   ('kueche',83.6,45.4,3.8,True)]
sel=sys.argv[1:] or [v[0] for v in V]
for room,cx,by,w,fl in V:
  if room not in sel: continue
  bg=Image.open(B+room+'-1600.webp').convert('RGB'); W,H=bg.size
  m=src.transpose(Image.FLIP_LEFT_RIGHT) if fl else src
  sw=int(W*w/100*2); sh=int(m.height*sw/m.width)       # Sprite in doppelter Auflösung
  m=m.resize((sw,sh),Image.LANCZOS)
  # Umgebungslicht: mittlere Farbe rund um die Stelle
  x0,y0=int(W*cx/100),int(H*by/100)
  reg=np.asarray(bg.crop((x0-sw//2,y0-sh,x0+sw//2,y0+sh//3))).reshape(-1,3).astype(float)
  amb=reg.mean(0); lum=amb.mean()
  a=np.asarray(m).astype(float); rgb=a[...,:3]/255
  tint=np.clip(amb/amb.max(),0.55,1)            # Farbton des Raumlichts
  k=np.clip(lum/140,0.66,0.9)                   # Helligkeit des Raums
  grau=rgb.mean(-1,keepdims=True); rgb=grau+(rgb-grau)*0.85
  rgb=rgb*(0.3+0.7*tint)*k
  # Licht von oben: unten etwas dunkler
  g=np.linspace(1.05,0.78,sh)[:,None,None]; rgb=np.clip(rgb*g,0,1)
  a[...,:3]=rgb*255
  mm=Image.fromarray(a.astype('uint8'),'RGBA')
  pad=int(sw*0.12); cw,chh=sw+2*pad,sh
  can=Image.new('RGBA',(cw,chh),(0,0,0,0))
  # Kontaktschatten: weiche Ellipse am Boden
  sch=Image.new('L',(cw,chh),0); from PIL import ImageDraw
  d=ImageDraw.Draw(sch); d.ellipse((pad+sw*0.12,sh*0.80,pad+sw*0.96,sh*0.91),fill=170)
  sch=sch.filter(ImageFilter.GaussianBlur(sw*0.035))
  dark=Image.new('RGBA',(cw,chh),(30,18,10,0)); dark.putalpha(sch)
  can.alpha_composite(dark); can.alpha_composite(mm,(pad,0))
  can.save(room+'.png')
  # Lage im Bild: linke obere Ecke in % (für das SVG)
  L=(cx-w/2)-(pad/2)/W*100; T=by-(sh*0.86/2)/H*100
  print(room, 'x=%.2f y=%.2f w=%.2f h=%.2f'%(L,T,cw/2/W*100,chh/2/H*100), 'amb',amb.round(), 'k',round(k,2))
  # Vorschau
  pv=bg.convert('RGBA'); sp=can.resize((cw//2,chh//2),Image.LANCZOS)
  pv.alpha_composite(sp,(int(W*L/100),int(H*T/100)))
  pv=pv.convert('RGB'); pv.save(room+'-voll.jpg',quality=88)
  pv.crop((max(0,x0-260),max(0,y0-200),min(W,x0+260),min(H,y0+120))).resize((780,480)).save(room+'-nah.jpg',quality=90)
