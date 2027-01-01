# Makes voxel/index.html from the live game: python3 voxel/tools/build.py
# Rules, AI, texts, accounts, shop and every panel are the live game's own code, word for word.
# Only Phaser and its scenes are left out; table.js and scenes.js take their place.
# Run again after any change to the live index.html. Do not edit voxel/index.html by hand.
# --release puts the voxel game on the front page: the classic game moves to classic.html, and index.html becomes the voxel page.
import json,os,re,sys
from collections import Counter
from PIL import Image # needs Pillow
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','')
OLD=R+'classic.html' if os.path.exists(R+'classic.html') else R+'index.html' # after a release the classic page is the source
classic=s=open(OLD,encoding='utf-8').read()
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
# The rules and the shop show the cards with the redrawn ranks as well (made at the end of this file).
s,n=re.subn(r'''(src ?= ?["'])assets/cards/(\d[\w-]*\.png)''',r'\1voxel/cards/\2',s);assert n>15,n
# "Last update" on the home screen is the day of the build, in Belgium.
import datetime,zoneinfo
s,n=re.subn(r'const LAST_UPDATE = "[^"]*"','const LAST_UPDATE = "'+datetime.datetime.now(zoneinfo.ZoneInfo('Europe/Brussels')).strftime('%d/%m/%Y')+'"',s);assert n==1,n
open(R+'voxel/index.html','w',encoding='utf-8').write(s)
print('voxel/index.html',s.count('\n'),'lines')
if '--release' in sys.argv:
  open(R+'classic.html','w',encoding='utf-8').write(classic)
  front=s.replace('<base href="../">\n',"<script>window.CLASSIC='classic.html'</script>\n").replace('<title>Danisz Voxel (test)</title>','<title>Danisz</title>')
  assert front.count('CLASSIC')==1 and '(test)' not in front;open(R+'index.html','w',encoding='utf-8').write(front);print('released: index.html is the voxel game, classic.html the old one')

# The card drawings become text: a few colours per card, then runs of pixels. The page then needs one small file per deck,
# and never has to read a picture, which can hang or be refused on a phone.
def hexes(c):return c[0]<<16|c[1]<<8|c[2]
# The ranks in the corners of the default deck, redrawn as one family: strokes of 3 pixels, all 15 high.
F,BO,IN='##########','.########.','####..####';T=[BO,F,IN];E=T[::-1];B,LE,RI='###....###','###.......','.......###'
SIX=T+[B,LE,LE,'#########.',F,IN,B,B,B]+E;KAY=['###....###','###...####','###..####.','###.####..','#######...','######....','#####.....']
RANK={'2':T+[B,RI,'......####','.....####.','....####..','...####...','..####....','.####.....','####......',F,F,F],
 '3':T+[B,RI,RI,'...######.','...######.','...######.',RI,RI,B]+E,
 '4':['.....####.','....#####.','...######.','..###.###.','..###.###.','.###..###.','.###..###.','###...###.','###...###.',F,F,F]+['......###.']*3,
 '5':[F,F,F,LE,LE,'#########.',F,'###...####',RI,RI,RI,B]+E,
 '6':SIX,'9':[r[::-1] for r in SIX[::-1]],
 '7':[F,F,F,'......####','......###.','.....####.','.....###..','....####..','....###...','...####...']+['...###....']*5,
 '8':T+[B]*3+[BO]*3+[B]*3+E,
 '10':[a+'.'+b for a,b in zip(['.###','####','####']+['.###']*12,['.#####.','#######']+['###.###']*11+['#######','.#####.'])],
 'J':['...#######']*3+['......###.']*6+['###...###.']*3+['####.####.','#########.','.#######..'],
 'Q':T+[B]*6+['###.##.###','###.######','###..#####','####..###.','##########','.######.##'],
 'K':KAY+['#####.....']+KAY[::-1],'A':T+[B]*4+[F]*3+[B]*5}
assert all(len(r)==15 and len({len(x) for x in r})==1 for r in RANK.values())
def ranked(path,r):
  im=Image.open(path).convert('RGBA');px=im.load();n=Counter(c for _,c in [(0,px[x,y]) for x in range(80) for y in range(110)] if c[3]>250).most_common(2);paper,ink=n[0][0],n[1][0]
  if sum(paper)<sum(ink):paper,ink=ink,paper
  for turned in(0,1):
    at=lambda x,y:(79-x,109-y) if turned else (x,y)
    for y in range(14,33):
      for x in range(1,13):px[at(x,y)]=paper
    for y,row in enumerate(RANK[r]):
      for x,v in enumerate(row):
        if v=='#':px[at(x+(1 if r=='10' else 2),y+16)]=ink
  return im
def card(path):
  im=path if isinstance(path,Image.Image) else Image.open(path).convert('RGBA')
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
os.makedirs(R+'voxel/cards',exist_ok=True)
for r,f in FILES.items():ranked(C+f,r).save(R+'voxel/cards/'+f)
deck={'back':card(C+'back.png'),**{r:card(ranked(C+f,r)) for r,f in FILES.items()}}
open(R+'voxel/decks/default.js','w').write('// Made by voxel/tools/build.py from assets/cards. Do not edit by hand.\nconst DEFAULT_DECK='+json.dumps(deck,separators=(',',':'))+';\n')
for d in catalog:
  one={'back':card(C+f'decks/{d}/back.png'),**{r+l:card(C+f'decks/{d}/{l}/{f}') for l in LETTER.values() for r,f in FILES.items()}}
  open(R+f'voxel/decks/{d}.json','w').write(json.dumps(one,separators=(',',':')))
print('decks: default',*catalog)
