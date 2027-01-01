# Run after changing a card drawing or the list of decks in the shop, and before every release: python3 voxel/tools/build.py
# RUN IT LAST, after every change to a file of the game: it also marks the files, see the end.
# Bakes the card drawings of assets/cards into voxel/decks and voxel/cards, and puts today's date on the home screen.
# index.html itself is edited by hand: rules, AI, texts, accounts, shop and panels. The table, menus and effects are in voxel/.
import datetime,hashlib,json,os,re,zoneinfo
from collections import Counter
from PIL import Image # needs Pillow
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','')
s=open(R+'index.html',encoding='utf-8').read()
# "Last update" on the home screen is the day of the build, in Belgium.
s,n=re.subn(r'const LAST_UPDATE = "[^"]*"','const LAST_UPDATE = "'+datetime.datetime.now(zoneinfo.ZoneInfo('Europe/Brussels')).strftime('%d/%m/%Y')+'"',s);assert n==1,n
open(R+'index.html','w',encoding='utf-8').write(s)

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
# The green deck is the default one in other inks: cream paper, bottle green drawings and a thin gold frame. No glow, so nothing bleeds.
CREAM,GREEN,GOLD=(240,238,220),(27,88,60),(184,146,74)
def green(im,back=False):
  im=im.copy();px=im.load();light=lambda c:sum(c[:3])>560;rank=lambda x,y:x<14 and 13<y<33
  for y in range(110):
    for x in range(80):
      c=px[x,y]
      if c[3]<128:px[x,y]=(0,0,0,0);continue
      edge=min(x,79-x,y,109-y);frame=edge<11 and not(rank(x,y) or rank(79-x,109-y))
      if back:v=(CREAM if edge<3 else GOLD if edge<7 else CREAM) if light(c) else GREEN
      else:v=CREAM if light(c) else GOLD if frame and edge<7 else GREEN
      px[x,y]=v+(255,)
  return im
for d in catalog:
  if d=='defaultgreen':
    flat={r:green(ranked(C+f,r)) for r,f in FILES.items()};one={'back':card(green(Image.open(C+'back.png').convert('RGBA'),True)),**{r+l:card(flat[r]) for l in LETTER.values() for r in FILES}};queen=flat['Q']
  else:queen=Image.open(C+f'decks/{d}/S/12-Q.png').convert('RGBA');one={'back':card(C+f'decks/{d}/back.png'),**{r+l:card(C+f'decks/{d}/{l}/{f}') for l in LETTER.values() for r,f in FILES.items()}}
  queen.save(R+f'voxel/decks/{d}.png') # the flat picture in the shop, until the 3D card is there
  open(R+f'voxel/decks/{d}.json','w').write(json.dumps(one,separators=(',',':')))
open(R+'voxel/decks/default.js','a').write('const DECK_MARK='+json.dumps({d:hashlib.md5(open(R+f'voxel/decks/{d}.json','rb').read()).hexdigest()[:8] for d in catalog})+';\n')
print('decks: default',*catalog)

# Every file in index.html gets a mark that changes with its content. Without it a browser can mix the new page with files it kept
# from the version before, for up to ten minutes after a release, and then parts of the game do not open.
s=open(R+'index.html',encoding='utf-8').read()
def mark(m):return f'{m[1]}{m[2]}?v={hashlib.md5(open(R+m[2],"rb").read()).hexdigest()[:8]}"'
s,n=re.subn(r'((?:src|href)=")((?:voxel|js)/[^"?]+)(?:\?v=\w+)?"',mark,s);assert n>8,n
open(R+'index.html','w',encoding='utf-8').write(s);print(n,'files marked')
