# 팔레트 판정 화면의 값 — 대런 두 앱(테마.css) + Radix Colors 스케일에서 만든다. 직접 고른 값은 없다(대비가 모자라면 같은 색상 · 채도에서 밝기만 낮춘다)
import json,math,re,sys
R=sys.argv[1]
def rgb(h): h=h.lstrip('#'); return [int(h[i:i+2],16)/255 for i in (0,2,4)]
def lin(c): return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
def gam(c): c=max(0,min(1,c)); return 12.92*c if c<=.0031308 else 1.055*c**(1/2.4)-.055
def Y(h): r,g,b=map(lin,rgb(h)); return .2126*r+.7152*g+.0722*b
def cr(a,b): x,y=Y(a),Y(b); return round((max(x,y)+.05)/(min(x,y)+.05),2)
def lab(r,g,b):
    l=.4122214708*r+.5363325363*g+.0514459083*b;m=.2119034982*r+.6806995451*g+.1073969566*b;s=.0883024619*r+.2817188376*g+.6299787005*b
    l,m,s=[math.copysign(abs(x)**(1/3),x) for x in(l,m,s)]
    return (.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s)
def lch(h): L,a,b=lab(*map(lin,rgb(h))); return L,math.hypot(a,b),math.degrees(math.atan2(b,a))%360
def hexa(L,C,H):
    a=C*math.cos(math.radians(H));b=C*math.sin(math.radians(H))
    l=(L+.3963377774*a+.2158037573*b)**3;m=(L-.1055613458*a-.0638541728*b)**3;s=(L-.0894841775*a-1.291485548*b)**3
    return '#'+''.join('%02x'%round(gam(x)*255) for x in(4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s))
M={'p':[[.152286,1.052583,-.204868],[.114503,.786281,.099216],[-.003882,-.048116,1.051998]],'d':[[.367322,.860646,-.227968],[.280085,.672501,.047413],[-.01182,.04294,.968881]]}
def dist(a,b,k=None):
    def f(h):
        v=list(map(lin,rgb(h)))
        return lab(*v) if not k else lab(*[max(0,min(1,sum(M[k][i][j]*v[j] for j in range(3)))) for i in range(3)])
    return round(100*math.dist(f(a),f(b)),1)
def until(h,bgs,t=4.6,up=False):
    L,C,H=lch(h); x=h
    while min(cr(x,b) for b in bgs)<t: L+=.002 if up else -.002; x=hexa(L,C,H)
    return x
def scale(n,dark=False):
    t=open(f'{R}/{n}{"-dark" if dark else ""}.css').read(); return {int(k):v for k,v in re.findall(r'--%s-(\d+): (#[0-9a-f]{6});'%n,t)}
def shift(h,c=None,hue=None):  # 밝기는 그대로, 채도 배율이나 색상만
    L,C,H=lch(h); return hexa(L,C if c is None else C*c,H if hue is None else hue)
S={(n,d):scale(n,d) for n in ['gray','slate','sage','blue','indigo','green','amber','red'] for d in (False,True)}
# ── 중립 9: 회색 축 3 × 구조 축 3 ──
def neutral(g,kind,dark):
    s=S[g,dark]; an={'gray':'blue','slate':'indigo','sage':'green'}[g]; a=S[an,dark]; card='#ffffff' if not dark else s[2]
    v={'background':s[1],'surface':card,'overlay':card if not dark else s[3],'surface-secondary':s[3],'surface-tertiary':s[4],'default':s[3] if not dark else s[4],'default-foreground':s[12],'foreground':s[12],'muted':s[11],'border':s[6],'separator':s[5],'field-border':s[9],'field-background':card,'field-foreground':s[12],'field-placeholder':s[11],'segment':card if not dark else s[6],'control-line':s[6],'press':s[2] if not dark else s[3],'press-border':s[5],'sel':s[3] if not dark else s[4],'sel-border':s[11],'lite':s[6],'default-soft':s[4],'default-soft-foreground':s[12],'panel':s[3],'band':s[3],'nav-active':s[3],'nav-foreground':s[12],'nav-icon':s[11],'chrome-line':s[6],'th-foreground':s[12]}
    if kind=='mono':
        v.update({'accent':s[12],'accent-foreground':s[1],'accent-hover':s[11],'focus':s[12],'link':s[12],'accent-soft':s[4],'accent-soft-foreground':s[12],'accent-soft-hover':s[5],'action':s[12] if not dark else s[6],'action-foreground':s[1] if not dark else s[12],'action-hover':s[11] if not dark else s[7]})
    else:
        if not dark:
            f=until(a[9] if an=='indigo' else a[11],['#ffffff']); t=until(a[11],[s[1],s[3],a[3]]); v.update({'accent':f,'accent-foreground':'#ffffff','accent-hover':a[12] if an!='indigo' else a[10],'action':f,'action-foreground':'#ffffff','action-hover':until(a[10] if an=='indigo' else a[11],['#ffffff'],5.6)})
        else:
            t=a[11]; v.update({'accent':a[11],'accent-foreground':s[1],'accent-hover':a[12],'action':a[5],'action-foreground':a[12],'action-hover':a[6]})
        v.update({'focus':v['accent'],'link':t,'accent-soft':a[3],'accent-soft-foreground':t,'accent-soft-hover':a[4]})
        if kind=='band': v.update({'bandbg':a[2] if not dark else a[2],'nav-active':a[3],'page':a[2]})
    st={}
    for k,n in [('success','green'),('warning','amber'),('danger','red'),('info','blue')]:
        c=S[n,dark]; st[k+'-soft']=c[3]; st[k+'-soft-foreground']=until(c[11],[c[3],s[3],card],4.6,dark)
        st[k]=until(c[11],['#ffffff']) if not dark else c[11]; st[k+'-foreground']='#ffffff' if not dark else s[1]
    if not dark: st['warning-soft-foreground']=until(S['amber',False][11],[S['amber',False][3]],6.3)
    st['info-fg']=st['info-soft-foreground']; v.update(st); v.setdefault('page',s[2] if not dark else s[1]); return v
NM={'mono':'단색','accent':'강조 하나','band':'연한 밴드'}; GN={'gray':'무채(gray)','slate':'청회(slate)','sage':'녹회(sage)'}; AN={'gray':'파랑','slate':'남색','sage':'초록'}
neut=[{'id':f'N{i*3+j+1}','t':f'{GN[g]} · {NM[k]}'+('' if k=='mono' else f'({AN[g]})'),'light':neutral(g,k,False),'dark':neutral(g,k,True)} for i,g in enumerate(['gray','slate','sage']) for j,k in enumerate(['mono','accent','band'])]
# ── 대런 맞춤 ──
fix={'web-light':{'default-soft':'#e8e8e8','control-line':'#dcdcdc','success-soft':'#dcf7e8','danger-soft':'#f6ddde','link':until('#577a15',['#f0f0f0','#f4f4f4']),'success':'#1d7744','success-foreground':'#ffffff'},
 'web-dark':{'control-line':'#32362f','success-soft':'#1d3522','success':'#6fd59a','success-foreground':'#111214'},
 'admin-light':{'link':until('#56771c',['#edf2f9','#f0f0f0']),'success-soft-foreground':until('#038148',['#edf2f9']),'danger-soft-foreground':until('#d22c1f',['#edf2f9']),'warning-soft-foreground':until('#b75602',['#edf2f9']),'success-foreground':'#ffffff'},
 'admin-dark':{'action':'#3b4d23','action-foreground':'#d9e7cb','action-hover':'#47582e'}}
A=lambda H=None,c=None:{k:shift(x,c,H) for k,x in {'page':'#edf2f9','separator':'#edf2f9','chrome-line':'#e4e7ec','band':'#f9fafd','surface-secondary':'#f9fafd','surface-tertiary':'#f2f4f7','border':'#e4e7ec','default':'#f2f4f7','default-soft':'#f2f4f7','field-border':'#828b9b','control-line':'#d0d5dd','foreground':'#1d2939','default-foreground':'#1d2939','muted':'#5e6e82','field-placeholder':'#5e6e82','default-soft-foreground':'#5e6e82','nav-foreground':'#344054','nav-icon':'#667085','th-foreground':'#344050','control-bg-hover':'#f9fafb','control-bg-pressed':'#f2f4f7'}.items()}
AD=lambda H=None,c=None:{k:shift(x,c,H) for k,x in {'page':'#0e1218','background':'#161b23','surface':'#161b23','overlay':'#1e2530','band':'#1b212a','surface-secondary':'#1b212a','surface-tertiary':'#222a34','separator':'#222a34','border':'#2a323d','chrome-line':'#2a323d','default':'#262e39','default-soft':'#262e39','field-background':'#10151c','field-border':'#6b7788','control-line':'#3a4452','foreground':'#e6ebf1','default-foreground':'#e6ebf1','muted':'#9ba7b6','field-placeholder':'#9ba7b6','default-soft-foreground':'#9ba7b6','nav-foreground':'#c8d1dc','nav-icon':'#8d99a8','th-foreground':'#c8d1dc','control-bg-hover':'#1f2630','control-bg-pressed':'#262e39'}.items()}
WD=lambda c:{k:shift(x,c) for k,x in {'background':'#12140f','surface':'#1e211a','overlay':'#1e211a','field-background':'#1e211a','surface-secondary':'#282b24','surface-tertiary':'#2e312b','default':'#32362f','border':'#32362f','separator':'#242720','segment':'#444841','panel':'#21261b','band':'#21261b','foreground':'#dfe4db','default-foreground':'#dfe4db','muted':'#a9aca5','field-border':'#757971'}.items()}
G=lambda tint,dark:{k:(shift(x,None) if tint is None else hexa(lch(x)[0],tint[0],tint[1])) for k,x in ({'press':'#222222','press-border':'#313131','sel':'#2a2a2a','sel-border':'#b4b4b4','lite':'#3a3a3a'} if dark else {'press':'#f9f9f9','press-border':'#e0e0e0','sel':'#f0f0f0','sel-border':'#646464','lite':'#d9d9d9'}).items()}
def tinted(t): return {'web-light':{}, 'web-dark':G((.012,127),True),'admin-light':G((.008,257),False),'admin-dark':G((.015,258),True)}[t]
def fillmid():
    L,C,H=lch('#4a6129')
    while min(cr(hexa(L,C,H),b) for b in['#12140f','#1e211a','#0e1218','#161b23'])<3: L+=.002
    return hexa(L,C,H)
fm=fillmid()
Q={'warn':{'B':{'web-light':{'warning-soft-foreground':'#8f662b'},'admin-light':{'danger-soft-foreground':'#b40000','danger':'#b40000'}},
           'C':{'web-light':{'warning-soft-foreground':'#8f662b','danger-soft-foreground':'#9e1a16','danger':'#9e1a16'},'admin-light':{'danger-soft-foreground':'#aa0000','danger':'#aa0000'}}},
 'info':{'web-light':{'info-soft':S['blue',False][3],'info-fg':until(S['blue',False][11],[S['blue',False][3]])},'web-dark':{'info-soft':S['blue',True][3],'info-fg':S['blue',True][11]},'admin-light':{'info-soft':S['blue',False][3],'info-fg':until(S['blue',False][11],[S['blue',False][3]])},'admin-dark':{'info-soft':S['blue',True][3],'info-fg':S['blue',True][11]}},
 'adm':{'B':{'admin-light':A(None,0),'admin-dark':AD(None,0)},'C':{'admin-light':A(128),'admin-dark':AD(128)}},
 'wd':{'B':WD(.5),'C':WD(0)},
 'fill':{'B':{'action':fm,'action-foreground':until('#eef6e4',[fm],4.6,True),'action-hover':hexa(lch(fm)[0]+.03,lch(fm)[1],lch(fm)[2])},'C':{'action':'#5d811e','action-foreground':'#ffffff','action-hover':'#506f19'}},
 'page':{'B':{'background':'#fcfcfc'}},'tint':{t:tinted(t) for t in['web-light','web-dark','admin-light','admin-dark']}}
D=lambda w,d:[dist(w,d),dist(w,d,'p'),dist(w,d,'d')]
num={'warn':{k:{'웹':D(w1,d1),'어드민':D(w2,d2)} for k,w1,d1,w2,d2 in [('A','#7a5212','#a3201b',fix['admin-light']['warning-soft-foreground'],fix['admin-light']['danger-soft-foreground']),('B','#8f662b','#a3201b',fix['admin-light']['warning-soft-foreground'],'#b40000'),('C','#8f662b','#9e1a16',fix['admin-light']['warning-soft-foreground'],'#aa0000')]},
 'acc':{'웹 강조-성공':D('#55673d','#1d7744'),'웹 파랑-성공':D(Q['info']['web-light']['info-fg'],'#1d7744')},'fill':{k:[cr(f,'#12140f'),cr(f,'#1e211a'),cr(f,'#0e1218'),cr(f,'#161b23'),cr(f,t)] for k,f,t in[('A','#3b4d23','#d9e7cb'),('B',fm,Q['fill']['B']['action-foreground']),('C','#5d811e','#ffffff')]},
 'fix':[['웹 링크 · 선택한 줄(#f0f0f0) 위','#577a15',fix['web-light']['link'],cr('#577a15','#f0f0f0'),cr(fix['web-light']['link'],'#f0f0f0')],['어드민 링크 · 회색 쪽 바탕 위','#56771c',fix['admin-light']['link'],min(cr('#56771c','#edf2f9'),cr('#56771c','#f0f0f0')),min(cr(fix['admin-light']['link'],b) for b in('#edf2f9','#f0f0f0'))]]+[['어드민 '+n+' 글 · 회색 쪽 바탕 위',o,fix['admin-light'][k],cr(o,'#edf2f9'),cr(fix['admin-light'][k],'#edf2f9')] for n,o,k in[('성공','#038148','success-soft-foreground'),('주의','#b75602','warning-soft-foreground'),('위험','#d22c1f','danger-soft-foreground')]]+[['웹 성공 채움(HeroUI 기본이 남아 있던 곳 → 대런 배지 값)','#17c964','#1d7744',cr('#17c964','#18181b'),cr('#1d7744','#ffffff')]]}
import os
# ── 판정(2026-11-25 「1번 3 6 9 · 2C · 3A · 4C · 5A · 6A · 7A · 8A」)을 모은 마지막 값
FIN={t:dict(fix[t]) for t in ['web-light','web-dark','admin-light','admin-dark']}
for t in ('web-light','admin-light'): FIN[t].update({k:x for k,x in Q['warn']['C'][t].items() if k!='danger'})  # 2C는 글자 — 채움(삭제 버튼 · 오류 필드 선)은 대런 값 그대로
FIN['admin-light'].update(Q['adm']['C']['admin-light']); FIN['admin-dark'].update(Q['adm']['C']['admin-dark'])
for t in FIN: FIN[t].update(G(None,t.endswith('dark')))
json.dump({'neut':neut,'fix':fix,'Q':Q,'num':num,'fin':FIN},open('팔레트-값.json','w'),ensure_ascii=False,indent=0)
print(json.dumps(num,ensure_ascii=False,indent=0)); print(fm,Q['fill']['B'],Q['warn'])
