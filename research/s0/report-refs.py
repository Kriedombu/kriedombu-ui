# 레퍼런스 후보 3곳 실측 → 후보-비교.html (radix · seed · carbon json + 우리 앱 json)
import json,re
R={'radix':dict(n='Radix Themes 3.2.1',size=[12,14,16,18,20,24,28,35,60],gap=[4,8,12,16,24,32,40,48,64],ctl=[24,32,40,48],radius=[3,4,6,8,12,16]),
'seed':dict(n='SEED 3.4.0(당근)',size=[11,12,13,14,16,18,20,22,24,26,28,32,40,48],gap=[2,4,6,8,10,12,14,16,18,20,24,28,32,36,40,48,52,56,64],ctl=[32,36,40,52],radius=[2,4,6,8,10,12,14,16,20,24]),
'carbon':dict(n='Carbon 11(styles 1.120)',size=[12,14,16,20,28,32,42,54],gap=[2,4,8,12,16,24,32,40,48,64,80,96,160],ctl=[24,32,40,48,64,80],radius=[0])}
NAME=dict(web='대런 웹',admin='대런 어드민',sake='사케')
KL=dict(size='글자 크기',gap='컴포넌트 사이',pad='안쪽 여백',ctl='누르는 것 높이',radius='radius');KS=list(KL)
def rows(a): return [r for r in json.load(open(a+'.json'))['rows'] if not r.get('missing')]
def ref(c,k): return R[c]['gap'] if k=='pad' else R[c][k]
def off(rs,k,f):
    m={}
    for r in rs:
        for x,n in r[k].items():
            if x!='둥근 끝': m[float(x)]=m.get(float(x),0)+n
    t=sum(m.values())
    return (round(sum(n for x,n in m.items() if x not in f)/t*100,1),t) if t else None
def fmt(v): return '—' if v is None else f'{v[0]}% <small>({v[1]})</small>'
own={};app={}
for c in R:
    rs=[r for r in rows(c) if '/docs/' not in r['page']]
    own[c]={k:off(rs,k,ref(c,k)) for k in KS}
    own[c]['bold']=round(sum(r['bold'] for r in rs)/sum(r['chars'] for r in rs)*100,1)
    own[c]['over']=[r['page'].split('components-')[-1] for r in rs if r['vw']==360 and r['over']]
app={a:{c:{k:off(rows(a),k,ref(c,k)) for k in KS} for c in R} for a in NAME}
dash=lambda L:' '.join(map(str,L))
doc=''.join(f"<tr><th>{l}</th>"+''.join(f"<td>{f[c]}</td>" for c in R)+"</tr>" for l,f in [
('글자 단계',{c:dash(R[c]['size']) for c in R}),('본문',{'radix':'14/20 또는 16/24','seed':'16/22','carbon':'14/20'}),('작은 글',{'radix':'12/16','seed':'12/16 · 13/18','carbon':'12/16'}),
('간격',{c:dash(R[c]['gap']) for c in R}),('버튼 높이',{c:dash(R[c]['ctl']) for c in R}),('radius',{'radix':dash(R['radix']['radius'])+' · 필','seed':dash(R['seed']['radius'])+' · 필','carbon':'기본 0(태그 등은 둥금)'}),
('밀도 조절',{'radix':'배율 90-110%(글자 · 간격 · 높이가 함께)','seed':'글자 배율(clamp)','carbon':'컴포넌트마다 크기 단계(xs-2xl)'}),
('한글 화면',{'radix':'영어 데모','seed':'한글 실서비스','carbon':'영어 데모'}),('라이선스',{'radix':'MIT','seed':'Apache-2.0','carbon':'Apache-2.0'}),
('맡기기로 한 일',{'radix':'크기 값의 시작값(승인된 원칙 2)','seed':'첫 사이클 S0에서 고른 곳(사용자 판단 전)','carbon':'쓰는 규칙(승인된 원칙 2)'})])
fid=''.join(f"<tr><th>{KL[k]}</th>"+''.join(f"<td>{fmt(own[c][k])}</td>" for c in R)+"</tr>" for k in KS)+"<tr><th>굵은 글 비</th>"+''.join(f"<td>{own[c]['bold']}%</td>" for c in R)+"</tr><tr><th>360 가로 넘침</th>"+''.join(f"<td>{'있음('+', '.join(own[c]['over'])+')' if own[c]['over'] else '없음'}</td>" for c in R)+"</tr>"
d2=''.join(f"<tr><th>{NAME[a]}</th><td>{KL[k]}</td>"+''.join(f"<td>{fmt(app[a][c][k])}</td>" for c in R)+"</tr>" for a in NAME for k in KS)
shots=''
for c in R:
    rs=rows(c); shots+=f"<h3>{R[c]['n']}</h3><div class='shots'>"
    for r in [x for x in rs if x['vw']==1280]:
        s3=next((x for x in rs if x['vw']==360 and x['as']==r['as']),None)
        shots+=f"<figure><div class='pair'><img loading='lazy' src='{r['shot']}' alt=''>"+(f"<img loading='lazy' src='{s3['shot']}' alt=''>" if s3 else '')+f"</div><figcaption>{r['page'].split('id=components-')[-1]}</figcaption></figure>"
    shots+='</div>'
css=re.search(r'<style>(.*?)</style>',open('전수-점검.html').read(),re.S)[1]+'th{white-space:nowrap}td{vertical-align:top}small{color:#5b6461}.note{border-left:3px solid #1a6b6b;padding:4px 12px;margin:8px 0 16px}'
hd='<tr><th></th>'+''.join(f"<th>{R[c]['n']}</th>" for c in R)+'</tr>'
open('후보-비교.html','w').write(f"""<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>S0 레퍼런스 후보</title><style>{css}</style>
<h1>S0 주 레퍼런스 고르기 — 후보 3곳</h1>
<p>사이클 워크플로 :21의 「후보 3곳 360/1280 캡처 · 여백 · 글자 · radius · 컴포넌트 크기 실측(공개 문서가 있으면 문서값과 대조)」입니다. 고르시면 그 한 곳에서 글자 · 간격 · 높이 · radius 값을 가져와 토큰 미리보기를 만듭니다.</p>
<h2>문서값</h2><p>공개 패키지에서 뽑은 값입니다.</p><div class="wrap"><table>{hd}{doc}</table></div>
<h2>실제 화면이 자기 단계를 지키는가</h2><p>자기 단계 밖에 있는 비율입니다. 낮을수록 문서대로입니다. 괄호는 측정한 수입니다.</p><div class="wrap"><table>{hd}{fid}</table></div>
<p class="note">Radix는 데모(playground)와 소개 페이지, SEED는 당근 중고거래 목록과 상세, Carbon은 컴포넌트 데모 15개를 측정했습니다. Carbon은 측정한 수가 적어(높이 63개) 비율을 그대로 믿기 어렵습니다. Radix 데모는 모든 크기를 늘어놓은 데다 체크 상자 · 스위치 같은 작은 버튼이 섞여 높이 비율이 높게 나옵니다. Radix 데모와 Carbon 일부는 데모 자체의 너비 때문에 360에서 가로로 넘칩니다. Radix 문서 페이지는 코드 글자(13.3)가 많아 이 표에서 뺐습니다.</p>
<h2>우리 앱이 각 후보의 단계 밖에 있는 비율</h2><p>낮을수록 지금 화면이 덜 바뀝니다. 값은 시스템이 정하고 화면이 따르므로(원칙 1) 고르는 기준이 아니라 바뀌는 크기를 알려 주는 참고입니다. SEED는 2부터 20까지 2 간격으로 거의 모든 값을 갖고 있어 0%가 나오기 쉽습니다.</p><div class="wrap"><table><tr><th>앱</th><th>항목</th>{''.join(f"<th>{R[c]['n']}</th>" for c in R)}</tr>{d2}</table></div>
<h2>캡처</h2><p>왼쪽 1280, 오른쪽 360입니다. 상자 안에서 세로로 넘겨 봅니다.</p>{shots}</html>""")
for c in R: print(c,{k:own[c][k] for k in KS},own[c]['bold'],own[c]['over'])
