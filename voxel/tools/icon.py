# Draws the page's icon: a card back as a thick block with a raised D. python3 voxel/tools/icon.py
import os
from PIL import Image
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','')
N=16;ICE=(219,230,255);ICE2=(186,204,246);LOW=(141,155,240);BLUE=(91,110,225);SIDE=(55,67,155);DEEP=(37,46,112);RIM=(141,155,240)
D=['#####..','######.','##..###','##...##','##...##','##...##','##..###','######.','#####..']
g={}
for y in range(N):
  for x in range(N):
    if (x in(0,N-1)) and (y in(0,N-1,N-2)):continue
    g[x,y]=BLUE if y<N-3 else SIDE if y<N-1 else DEEP
for x in range(1,N-1):g[x,0]=RIM
for y in range(1,N-3):g[0,y]=RIM
for j,r in enumerate(D):
  for i,c in enumerate(r):
    if c=='#':g[i+4,j+2+1]=LOW
for j,r in enumerate(D):
  for i,c in enumerate(r):
    if c=='#':g[i+4,j+2]=ICE if (i*7+j*3)%5 else ICE2
def draw(s):
  im=Image.new('RGBA',(N*s,N*s))
  for(x,y),c in g.items():
    for a in range(s):
      for b in range(s):
        e=max(1,s//10);k=1.1 if s>5 and(a<e or b<e) else .88 if s>5 and(a>=s-e or b>=s-e) else 1
        im.putpixel((x*s+a,y*s+b),tuple(min(255,int(v*k)) for v in c)+(255,))
  return im
draw(2).save(OUT+'icon-32.png');draw(12).save(OUT+'icon-192.png')
