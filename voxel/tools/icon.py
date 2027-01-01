# Draws the page's icon: a card of the game as a thick block. python3 voxel/tools/icon.py
import os
from PIL import Image
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','')
N=16;ICE=(219,230,255);ICE2=(200,215,250);INK=(91,110,225);SIDE2=(101,116,205);DARK=(55,67,155)
SPADE=['...#...','..###..','.#####.','#######','#######','##.#.##','..###..']
g={}
def card(x0,y0,w,h,face,rim,side):
  for y in range(h+len(side)):
    for x in range(w):
      if x in(0,w-1) and (y==0 or y==h+len(side)-1):continue
      g[x0+x,y0+y]=side[y-h] if y>=h else rim if x in(0,w-1) or y in(0,h-1) else face
card(2,0,11,14,ICE,INK,[SIDE2,DARK])
for x,y in[(4,11),(10,2),(11,10),(8,12),(4,5)]:g[x,y]=ICE2
g[4,2]=g[10,11]=INK # the marks in the corners
for j,r in enumerate(SPADE):
  for i,c in enumerate(r):
    if c=='#':g[i+4,j+3]=INK
def draw(s):
  im=Image.new('RGBA',(N*s,N*s))
  for(x,y),c in g.items():
    for a in range(s):
      for b in range(s):
        e=max(1,s//10);k=1.1 if s>5 and(a<e or b<e) else .88 if s>5 and(a>=s-e or b>=s-e) else 1
        im.putpixel((x*s+a,y*s+b),tuple(min(255,int(v*k)) for v in c)+(255,))
  return im
draw(2).save(OUT+'card-32.png');draw(12).save(OUT+'card-192.png')
