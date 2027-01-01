# Makes the block lettering: python3 -I voxel/tools/font.py <silkscreen-latin.woff2> <jersey-latin.woff2> <jersey-latin-ext.woff2> [<OFL licence files>...]
# Input: the npm packages @fontsource/silkscreen and @fontsource/jersey-15. Needs Pillow, fonttools and brotli.
# Output in voxel/fonts: glyphs.js (letters as pixels, for the 3D blocks), danisz-blocks.woff2 (the same letters as a font) and the text font.
# The letters are Silkscreen (SIL Open Font License) plus the Polish letters and signs it lacks, so the result has its own name.
import io,json,os,shutil,sys
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from PIL import Image,ImageDraw,ImageFont
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','fonts','')
silk,pix,pixext,*legal=sys.argv[1:]
t=TTFont(silk);t.flavor=None;b=io.BytesIO();t.save(b);b.seek(0);F=ImageFont.truetype(b,8);cmap=t.getBestCmap()
TOP,ROWS=4,11 # rows above the capitals, rows in all
G={}
for c in map(chr,[*range(33,97),*range(123,127),*map(ord,'ÀÂÄÇÈÉÊËÎÏÔÖÙÛÜÁÍÓÚÑ·–’“”…°×€™«»')]):
  if ord(c) not in cmap:continue
  im=Image.new('1',(16,16));d=ImageDraw.Draw(im);d.fontmode='1';d.text((2,2),c,font=F,fill=1)
  px=[(x,y-6+TOP) for y in range(16) for x in range(16) if im.getpixel((x,y))]
  if not px:continue
  x0=min(x for x,_ in px);G[c]={(x-x0,y) for x,y in px if 0<=y<ROWS}
def draw(rows,top=0):return{(x,y+TOP+top) for y,r in enumerate(rows.split()) for x,v in enumerate(r) if v=='#'}
# a more open C and G, which are easy to take for an O in the original
G['C']=draw('.### #... #... #... .###');G['G']=draw('.### #... #.## #..# .###');G['Ç']=G['C']|{(2,TOP+5),(1,TOP+6)}
ACUTE=draw('.# #.',-3)
for base,c in zip('CNSZ','ĆŃŚŹ'):G[c]=G[base]|{(x+1,y) for x,y in ACUTE}
G['Ż']=G['Z']|{(1,TOP-2)};G['Ą']=G['A']|{(3,TOP+5),(4,TOP+6)};G['Ę']=G['E']|{(1,TOP+5),(2,TOP+6)}
G['Ł']=draw('.#.. .##. ##.. .#.. .###');G['Œ']=draw('.##### #..#.. #..### #..#.. .#####')
G['≤']=draw('..# .#. #.. .#. ..# ... ###',-1);G['←']=draw('..#.. .#... ##### .#... ..#..');G['→']=draw('..#.. ...#. ##### ...#. ..#..')
G['…']=draw('..... ..... ..... ..... #.#.#');G['‹']=G['<'];G['›']=G['>'];G['–']=draw('... ... ### ... ...');G['’']=G["'"]
wid={c:max(x for x,_ in p)+1 for c,p in G.items()}
# one text per letter: its rows from top to bottom, without the empty ones, and where they start
def pack(c):
  p=G[c];a=min(y for _,y in p);z=max(y for _,y in p)
  return str(a)+':'+' '.join(''.join('1' if (x,y) in p else '0' for x in range(wid[c])) for y in range(a,z+1))
open(OUT+'glyphs.js','w',encoding='utf-8').write('// Made by voxel/tools/font.py. Do not edit by hand.\nconst GLYPHS='+json.dumps({c:pack(c) for c in sorted(G)},ensure_ascii=False,separators=(',',':'))+';\n')
# the same letters as a font
U=125;names={c:f'u{ord(c):04X}' for c in G};order=['.notdef','space',*names.values()];cm={32:'space',0xa0:'space',**{ord(c):n for c,n in names.items()}}
for c in G:
  l=c.lower()
  if len(l)==1 and l!=c:cm[ord(l)]=names[c]
gl={};adv={'.notdef':(500,0),'space':(3*U,0)};e=TTGlyphPen(None).glyph();gl['.notdef']=e;gl['space']=e
for c,p in G.items():
  pen=TTGlyphPen(None)
  for y in range(ROWS):
    x=0
    while x<wid[c]:
      if (x,y) in p:
        s=x
        while (x,y) in p:x+=1
        b0=(TOP+5-y-1)*U;pen.moveTo((s*U,b0));pen.lineTo((s*U,b0+U));pen.lineTo((x*U,b0+U));pen.lineTo((x*U,b0));pen.closePath()
      else:x+=1
  gl[names[c]]=pen.glyph();adv[names[c]]=((wid[c]+1)*U,0)
f=FontBuilder(1000,isTTF=True);f.setupGlyphOrder(order);f.setupCharacterMap(cm);f.setupGlyf(gl)
f.setupHorizontalMetrics({n:(a,gl[n].xMin if gl[n].numberOfContours else 0) for n,(a,_) in adv.items()})
f.setupHorizontalHeader(ascent=1000,descent=-250);f.setupNameTable({'familyName':'Danisz Blocks','styleName':'Regular','licenseDescription':'SIL Open Font License 1.1. Based on Silkscreen.'})
f.setupOS2(sTypoAscender=1000,sTypoDescender=-250,usWinAscent=1000,usWinDescent=250);f.setupPost();f.font.flavor='woff2';f.save(OUT+'danisz-blocks.woff2')
shutil.copy(pix,OUT+'jersey-15.woff2');shutil.copy(pixext,OUT+'jersey-15-ext.woff2')
with open(OUT+'LICENSE.txt','w',encoding='utf-8') as o:
  o.write('danisz-blocks.woff2 and glyphs.js are based on Silkscreen. jersey-15*.woff2 is Jersey 15, unchanged.\nBoth are under the SIL Open Font License 1.1:\n\n'+'\n\n'.join(open(x,encoding='utf-8').read() for x in legal))
print(len(G),'letters',{n:os.path.getsize(OUT+n) for n in os.listdir(OUT)})
