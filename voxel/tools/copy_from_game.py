# Run again after changing the rules, texts or card drawings of the game: python3 voxel/tools/copy_from_game.py (needs Pillow).
# Takes the rules, AI and texts from the live game word for word, and turns the card drawings into text.
from PIL import Image
import json,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','');O=R+'voxel/'
L=open(R+'index.html').read().split('\n')
def find(s,a=0):return next(i for i in range(a,len(L)) if L[i].startswith(s))
def upto(a,s):return L[a:find(s,a)]
a=find('const SUITS');i=find('const I18N');f=find('function t(key');b=find('function buildDeck');ai=find('function aiTakeTurn')
end=next(k for k in range(ai,len(L)) if L[k]=='}')+1
i18end=next(k for k in range(i,len(L)) if L[k]=='};')+1
out=["// Rules, AI and texts of Danisz, copied word for word from index.html in the repository.","// Do not edit here: change the game, then copy again.",
"let difficulty='normal';","let lang=(navigator.language||'en').slice(0,2);"]+L[a:a+3]+['']+L[i:i18end]+["if(!I18N[lang]) lang='en';",""]+L[f:b]+L[b:end]
open(O+'rules.js','w').write('\n'.join(out)+'\n')
files={'back':'back','2':'2','3':'3','4':'4','5':'5','6':'6','7':'7','8':'8','9':'9','10':'10','J':'11-J','Q':'12-Q','K':'13-K','A':'14-A'}
m={(0,0,0,0):'0',(203,219,252,255):'1',(91,110,225,255):'2'}
F={}
for k,n in files.items():
  im=Image.open(R+f'assets/cards/{n}.png').convert('RGBA');assert im.size==(80,110)
  odd=set(im.getpixel((x,y)) for x in range(80) for y in range(110))-set(m)
  if odd:print(k,'other colours',odd)
  near=lambda c:m.get(c) or ('0' if c[3]<128 else min((('1',(203,219,252)),('2',(91,110,225))),key=lambda q:sum((p-r)**2 for p,r in zip(q[1],c)))[0])
  F[k]=[''.join(near(im.getpixel((x,y))) for x in range(80)) for y in range(110)]
open(O+'cards.js','w').write('// The card drawings, one character per pixel: 0 empty, 1 light, 2 blue.\nconst FACES={\n'+',\n'.join(json.dumps(k)+':[\n'+',\n'.join(json.dumps(r) for r in v)+']' for k,v in F.items())+'};\n')
