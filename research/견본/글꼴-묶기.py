import sys,subprocess,base64,glob,os
d=os.path.dirname(os.path.abspath(__file__));os.chdir(d)
src=open('/Users/clarko/Documents/외주/kriedombu-ui/research/견본/비교5.jsx').read()
txt=''.join(sorted(set(c for c in src if ord(c)>31)|set(map(chr,range(32,127)))))
open('t.txt','w').write(txt);css=''
F=[('C-Pretendard','pretendard/package/dist/web/variable/woff2/PretendardVariable.woff2','45 920'),('C-SUIT','_sun-typeface_suit/package/fonts/variable/woff2/SUIT-Variable.woff2','100 900'),('C-Wanted','wanted-sans/package/fonts/webfonts/variable/complete/woff2/WantedSansVariable.woff2','400 1000')]
for w,n in((400,'Regular'),(500,'Medium'),(600,'SemiBold'),(700,'Bold')): F.append(('C-Plex',f'_ibm_plex-sans-kr/package/fonts/complete/woff2/hinted/IBMPlexSansKR-{n}.woff2',str(w)))
def go(fam,p,w,extra=''):
    o='o.woff2';subprocess.run(['v/bin/pyftsubset',p,'--text-file=t.txt','--flavor=woff2','--layout-features=*','--output-file='+o],check=True,capture_output=True)
    return f'@font-face{{font-family:"{fam}";src:url(data:font/woff2;base64,{base64.b64encode(open(o,"rb").read()).decode()}) format("woff2");font-weight:{w}{extra}}}'
for f in F: css+=go(*f)
import re
from fontTools.ttLib import TTFont
need=set(map(ord,txt))
for p in glob.glob('_fontsource-variable_noto-sans-kr/package/files/*wght-normal.woff2'):
    cm=set(TTFont(p).getBestCmap())&need
    if cm: css+=go('C-Noto',p,'100 900',';unicode-range:'+','.join('U+%X'%c for c in sorted(cm)))
open('/Users/clarko/Documents/외주/kriedombu-ui/research/견본/.글꼴.css','w').write(css);print(len(css)//1024,'KB')
