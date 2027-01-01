# Makes voxel/index.html from the live game: python3 voxel/tools/build.py
# Rules, AI, texts, accounts, shop and every panel are the live game's own code, word for word.
# Only Phaser and its scenes are left out; table.js and scenes.js take their place.
# Run again after any change to the live index.html. Do not edit voxel/index.html by hand.
import json,os,re
from collections import Counter
from PIL import Image # needs Pillow
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','')
s=open(R+'index.html',encoding='utf-8').read()
def swap(a,b):
  global s
  assert s.count(a)==1,(s.count(a),a);s=s.replace(a,b)
def cut(a,b,new,keep_b=True):
  global s
  assert s.count(a)==1 and s.count(b)==1,(s.count(a),s.count(b),a,b)
  i=s.index(a);j=s.index(b,i);s=s[:i]+new+s[j+(0 if keep_b else len(b)):]
# The page lives one folder below the game, so every path of the game starts from the folder above.
swap('<head>\n','<head>\n<!-- Made by voxel/tools/build.py from the live index.html. Do not edit by hand. -->\n<base href="../">\n')
swap('<title>Danisz</title>','<title>Danisz Voxel (test)</title>')
cut('<!-- crossorigin : sans ca','<script src="js/account.js">','<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>\n')
# The voxel table also fits an upright phone, so nobody has to turn it.
cut('  @media (orientation:portrait) and (pointer:coarse){\n    #rotate-overlay','</style>\n</head>','')
swap('</style>\n</head>','</style>\n<link rel="stylesheet" href="voxel/voxel.css">\n</head>')
cut('class MenuScene extends Phaser.Scene','let __resizeSettleTimer = null;','</script>\n<script src="voxel/decks/default.js"></script>\n<script src="voxel/fonts/glyphs.js"></script>\n<script src="voxel/blocks.js"></script>\n<script src="voxel/table.js"></script>\n<script src="voxel/scenes.js"></script>\n<script>\n')
# Three colour helpers of the game use one Phaser function, so give them the same one.
swap('<script src="js/account.js">',"<script>const Phaser={Display:{Color:{HexStringToColor(h){const n=parseInt(h.slice(1),16);return{red:n>>16,green:n>>8&255,blue:n&255,color:n}}}}};</script>\n<script src=\"js/account.js\">")
# The voxel version brings its own two fonts.
s,n=re.subn(r'<link[^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*>\n?','',s);assert n,'fonts'
left=set(re.findall(r'Phaser\.(?!js)[A-Z]\w*(?:\.\w+)*',re.sub(r'(?m)^\s*//.*$','',s)))-{'Phaser.Display.Color.HexStringToColor'}
assert not left and 'extends Phaser' not in s,left
open(R+'voxel/index.html','w',encoding='utf-8').write(s)
print('voxel/index.html',s.count('\n'),'lines')

# The card drawings become text: a few colours per card, then runs of pixels. The page then needs one small file per deck,
# and never has to read a picture, which can hang or be refused on a phone.
def hexes(c):return c[0]<<16|c[1]<<8|c[2]
def card(path):
  im=Image.open(path).convert('RGBA')
  if im.size!=(80,110):im=im.resize((80,110),Image.NEAREST)
  px=[im.getpixel((x,y)) for y in range(110) for x in range(80)];felt=(46,73,40);dist=lambda a,b:sum(abs(p-q) for p,q in zip(a,b))
  solid=Counter(p[:3] for p in px if p[3]>=250);main=[c for c,_ in solid.most_common(24)];paper=main[0];many=len(solid)>40
  near={c:min(main,key=lambda m:dist(c,m)) if many else c for c in solid};pal=[];out=[]
  for p in px:
    if p[3]<31:k=None
    elif p[3]>=250:c=near[p[:3]];k=(hexes(c),int(dist(c,paper)>110))
    else:a=p[3]/255;k=(hexes([min(255,round((p[i]*a+felt[i]*(1-a))/24)*24) for i in range(3)]),0)
    if k is None:v='.'
    else:
      if k not in pal:pal.append(k)
      v=chr(65+pal.index(k))
    if out and out[-1][0]==v:out[-1][1]+=1
    else:out.append([v,1])
  assert len(pal)<=58,(path,len(pal))
  return[hexes(paper),[c*2+i for c,i in pal],''.join(v+(str(n) if n>1 else '') for v,n in out)]
FILES=dict(re.findall(r"'?(\w+)'?\s*:\s*'([\w-]+\.png)'",re.search(r'const RANK_TO_FILE\s*=\s*\{(.*?)\}',s,re.S).group(1)));assert len(FILES)==13,FILES
LETTER=dict(re.findall(r"'?([^\s':,{]+)'?\s*:\s*'(\w)'",re.search(r'const SUIT_LETTER\s*=\s*\{(.*?)\}',s,re.S).group(1)));assert len(LETTER)==4,LETTER
catalog=re.findall(r"(?m)^\s*\{\s*id:'(\w+)',\s*nameKey:'deckName",s);os.makedirs(R+'voxel/decks',exist_ok=True)
C=R+'assets/cards/'
deck={'back':card(C+'back.png'),**{r:card(C+f) for r,f in FILES.items()}}
open(R+'voxel/decks/default.js','w').write('// Made by voxel/tools/build.py from assets/cards. Do not edit by hand.\nconst DEFAULT_DECK='+json.dumps(deck,separators=(',',':'))+';\n')
for d in catalog:
  one={'back':card(C+f'decks/{d}/back.png'),**{r+l:card(C+f'decks/{d}/{l}/{f}') for l in LETTER.values() for r,f in FILES.items()}}
  open(R+f'voxel/decks/{d}.json','w').write(json.dumps(one,separators=(',',':')))
print('decks: default',*catalog)
