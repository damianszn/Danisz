# Makes voxel/index.html from the live game: python3 voxel/tools/build.py
# Rules, AI, texts, accounts, shop and every panel are the live game's own code, word for word.
# Only Phaser and its scenes are left out; table.js and scenes.js take their place.
# Run again after any change to the live index.html. Do not edit voxel/index.html by hand.
import os,re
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
cut('class MenuScene extends Phaser.Scene','let __resizeSettleTimer = null;','</script>\n<script src="voxel/table.js"></script>\n<script src="voxel/scenes.js"></script>\n<script>\n')
# Three colour helpers of the game use one Phaser function, so give them the same one.
swap('<script src="js/account.js">',"<script>const Phaser={Display:{Color:{HexStringToColor(h){const n=parseInt(h.slice(1),16);return{red:n>>16,green:n>>8&255,blue:n&255,color:n}}}}};</script>\n<script src=\"js/account.js\">")
left=set(re.findall(r'Phaser\.(?!js)[A-Z]\w*(?:\.\w+)*',re.sub(r'(?m)^\s*//.*$','',s)))-{'Phaser.Display.Color.HexStringToColor'}
assert not left and 'extends Phaser' not in s,left
open(R+'voxel/index.html','w',encoding='utf-8').write(s)
print('voxel/index.html',s.count('\n'),'lines')
