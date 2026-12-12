# 컴포넌트 목록 · 업계 대조 · 나머지 기초 · 팔레트 재료를 판정용 웹페이지 한 페이지로(C-019). 고른 것은 글로 모아 복사한다
import json,html,re
from build import C,D,left
E=lambda s: html.escape(str(s))
ind={x['ko']:x for x in json.load(open('industry.json'))['components']}
J=json.load(open('industry.json'));F=json.load(open('foundation.json'));P=json.load(open('palette.json'))
REC={ # 규칙 권고 — 레퍼런스 가운데 하나를 고르고 이유를 적는다(판정은 사람)
'버튼 위계':('carbon','화면에 primary 버튼 하나(Carbon · SEED가 같음)'),'버튼 글':('carbon','구체적인 동작으로(Carbon · SEED)'),'아이콘 버튼 라벨':('carbon','라벨 필수 + 툴팁(Carbon · antd)'),'버튼 로딩':('heroui','누르기를 막고 스피너(Radix · HeroUI) — 흐리지 않음'),'오류 문구 위치':('seed','필드 아래, 도움말 대신(SEED · HeroUI)'),'라벨 위치':('carbon','필드 위(Carbon · SEED · HeroUI)'),'도움말 글과 자리 표시자 글':('carbon','형식은 도움말에, 자리 표시자로만 알리지 않음'),'필수 표시':('seed','2/3 이상 필수면 「선택」, 아니면 *'),'폼 검증 시점':('seed','제출 때 전체, 형식만 필드를 떠날 때'),'제출 버튼을 미리 막는가':('seed','항상 누를 수 있게 두고 오류로 알림'),'확인 다이얼로그 버튼 순서':('radix','취소 → 확인(다섯이 같음)'),'페이지 본문 버튼 순서':('seed','보조 왼쪽 · 주 오른쪽 — 다이얼로그와 같은 순서'),'다이얼로그 닫기(바깥 클릭 · Esc)':('heroui','확인 다이얼로그는 버튼으로만, 보통 다이얼로그는 Esc · 바깥도'),'파괴 동작(삭제)':('carbon','영향 3단계: 복원하면 안 묻고 · 못 되돌리면 확인 · 크면 이름을 치게'),'토스트 시간 · 개수':('heroui','4초 · 3개(웹 4초와 같음, SEED도 4초)'),'토스트 위치':('heroui','아래(HeroUI · SEED)'),'토스트를 쓰지 않는 때':('seed','결정이 필요하거나 계속 보여야 하는 것에는 쓰지 않음'),'본문 얼럿과 닫기':('seed','경고 · 오류에는 닫기 없음'),'빈 화면':('seed','가운데 · 무엇을 하면 되는지(다음 액션)'),'로딩: 스켈레톤과 스피너':('seed','1초 안은 표시 없음 · 1-4초 원 · 4초 넘으면 스켈레톤'),'표 행 높이':('radix','36 · 44 · 48(토큰과 같음)'),'표 정렬(sort)':('carbon','정렬된 열에만 아이콘'),'표 글 맞춤 · 숫자':('antd','숫자는 오른쪽'),'표의 빈 셀 값':('antd','대시 하나. 어드민은 「—」를 씀'),'페이지네이션과 행 수 고르기':('seed','표 아래, 10 · 25 · 50'),'긴 글 자르기':('carbon','제목 · 라벨 · 오류 · 알림은 자르지 않음. 표 셀만 자르고 툴팁'),'날짜 표기':('antd','YYYY-MM-DD, 구간은 하이픈(물결은 쓰지 않음)'),'금액 · 숫자 표기':('seed','1,234,567원'),'disabled와 read-only':('carbon','읽어야 하면 읽기 전용, 잠깐 못 쓰면 비활성'),'고르기 컴포넌트 고르는 기준':('seed','5개 이상이면 고르기 필드, 그 아래는 라디오 · 스위치는 즉시 적용일 때만'),'색만으로 알리지 않기':('carbon','색 · 아이콘 · 글 가운데 둘 이상을 함께'),'터치 영역 크기':('seed','최소 24, 폰에서는 44'),'문체 · 마침표':('seed','버튼 · 라벨에 마침표 없음. 문체는 해요체가 아니라 합니다체(C-039)'),'작성 중 나갈 때':('seed','바뀐 값이 있을 때만 확인 다이얼로그'),'좁은 화면에서 다이얼로그':('seed','768 아래에서 시트로')}
NM={'radix':'Radix','carbon':'Carbon','seed':'SEED','antd':'Ant Design','heroui':'HeroUI'}
def dk(s): # 쓰지 않기로 한 정부 기준을 근거에서 뺀다
    s=str(s); s=re.sub(r'\(KRDS · Carbon\)','(Carbon 16 · 20 · 실측 24)',s); s=re.sub(r'KRDS\s*[·,]\s*|\s*[·,]\s*KRDS|= KRDS\s*[^,)]*|KRDS[^,·)]*','',s); return s
def opt(name,opts,default):
    return ''.join(f'<label><input type=radio name="{name}" value="{E(v)}"{" checked" if v==default else ""}>{E(t)}</label>' for v,t in opts)
def src(it,a,n): 
    L=it[a+'_items']
    if not L: return f'<span class=no>{n} 없음</span>'
    u=sum((D[a][k]['uses'] or 0) if isinstance(D[a][k]['uses'],int) else 0 for k in L); z=sum(D[a][k]['zero_use'] for k in L)
    return f'<span>{n} <b>{len(L)}</b>개 · 쓰는 곳 {u}'+(f' · 쓰는 곳 0: {z}' if z else '')+'</span>'
def det(it):
    o=''
    for a,n in(('web','웹'),('admin','어드민'),('sake','사케')):
        for k in it[a+'_items']:
            x=D[a][k]; o+=f"<tr><td>{n}</td><td>{E(x['name'])}<br><small>{E(x['ko'])}</small></td><td>{E(str(x['uses']))}</td><td>{E(str(x['sizes'])[:160])}</td><td><small>{E(' / '.join(x['files'][:2]))}</small></td></tr>"
    r=[q for a in D for k in it[a+'_items'] for q in D[a][k].get('rulings',[])][:6]
    return f"<details><summary>근거 보기</summary><table><tr><th>앱</th><th>이름</th><th>쓰는 곳</th><th>크기</th><th>파일</th></tr>{o}</table>"+(f"<p><b>판정 원문</b></p><ul>{''.join(f'<li>{E(str(q)[:220])}</li>' for q in r)}</ul>" if r else '')+"</details>" if o else ''
OPTS=[('합침','합침(하나로)'),('남김','남김'),('옵션','옵션(모양 둘)'),('새로','새로 만듦'),('빼기','빼기'),('보류','보류')]
secs=''
gs=list(dict.fromkeys(i['group'] for i in C))
for g in gs:
    secs+=f'<h3 id="g{gs.index(g)}">{g}</h3>'
    for it in [i for i in C if i['group']==g]:
        ic=ind.get(it['ind']); p=it['prop']; d=None if p=='판정' else p
        ops=OPTS+([('해당 없음','해당 없음')] if p=='해당 없음' else [])
        secs+=f"<div class=it><div class=hd><b>{it['n']}. {E(it['ko'])}</b> <code>{E(it['en'])}</code>{' <em>판정 필요 — 쓰는 곳 0</em>' if p=='판정' else ''}</div><div class=meta>{src(it,'web','웹')}{src(it,'admin','어드민')}{src(it,'sake','사케')}"+(f"<span>업계 {ic['count']}</span>" if ic else '')+f"</div>"+(f"<p>{E(it['memo'])}</p>" if it['memo'] else '')+f"<div class=op>{opt('c%d'%it['n'],ops,d)}<input class=memo data-k='c{it['n']}' placeholder='메모' aria-label='{E(it['ko'])} 메모'></div>{det(it)}</div>"
rs=''
for i,r in enumerate(J['rules'],1):
    rec,why=REC.get(r['topic'],('',''))
    cells=''.join(f"<tr><th>{NM[k]}</th><td>{E(r[k])}</td></tr>" for k in NM if r[k] and not str(r[k]).startswith('없음'))
    rs+=f"<div class=it><div class=hd><b>규칙 {i}. {E(r['topic'])}</b></div><p>권고: {NM.get(rec,'')} — {E(why)}</p><div class=op>{opt('r%d'%i,[('권고','권고대로')]+[(NM[k],NM[k]) for k in NM if r[k] and not str(r[k]).startswith(('없음','확인 못')) and k!=rec]+[('다르게','다르게(메모)')],'권고')}<input class=memo data-k='r{i}' placeholder='메모' aria-label='{E(r['topic'])} 메모'></div><details><summary>다섯 곳의 글</summary><table>{cells}</table></details></div>"
fs=''
for i,t in enumerate(F['topics'],1):
    os_=[o for o in t['options'] if 'KRDS' not in o['name'] or 'Carbon' in o['name'] or 'Radix' in o['name']]
    os_=[o for o in os_ if not o['name'].startswith('KRDS')]
    name=lambda o: dk(o['name']).replace(' + 쪽','').strip() or o['name']
    df=next((o for o in os_ if t['default'].startswith(o['name'][:6])),os_[0])
    fs+=f"<div class=it><div class=hd><b>기초 {i}. {E(t['topic'])}</b></div><p>{E(dk(t['default']))}</p><div class=op>{opt('f%d'%i,[(name(o),name(o)) for o in os_]+[('다르게','다르게(메모)')],name(df))}<input class=memo data-k='f{i}' placeholder='메모' aria-label='{E(t['topic'])} 메모'></div><details><summary>값과 근거</summary><table>{''.join(f'<tr><th>{E(name(o))}</th><td>{E(dk(json.dumps(o[chr(118)+chr(97)+chr(108)+chr(117)+chr(101)],ensure_ascii=False) if not isinstance(o[chr(118)+chr(97)+chr(108)+chr(117)+chr(101)],str) else o[chr(118)+chr(97)+chr(108)+chr(117)+chr(101)])[:500])}</td></tr>' for o in os_)}<tr><th>우리 값</th><td>{E(json.dumps(t['ours'],ensure_ascii=False)[:500])}</td></tr><tr><th>근거 없음 · 여쭘</th><td>{E(dk(t['unsure']))}</td></tr></table></details></div>"
hx=lambda v: f"<i class=sw style='background:{E(v)}'></i>{E(v)}" if re.match(r'#[0-9a-fA-F]{3,8}$',str(v)) else E(str(v)[:40])
pr=''.join(f"<tr><th>{E(r['role'])}</th><td>{hx(r['webLight'])}</td><td>{hx(r['webDark'])}</td><td>{hx(r['adminLight'])}</td><td>{hx(r['adminDark'])}</td></tr>" for r in P['roles'])
nt=''.join(f"<div class=it><b>{E(n['name'])}</b> <small>{E(n['source'])}</small><p>{E(n['why'])}</p></div>" for n in P['neutral_theme'])
lf=''.join(f"<h4>{n}({len(left[a])})</h4><ul class=lf>{''.join(f'<li>{E(x[chr(110)+chr(97)+chr(109)+chr(101)])} <small>{E(x[chr(107)+chr(111)])}'+(f' — 안의 일반: {E(str(x.get(chr(103)+chr(101)+chr(110)+chr(101)+chr(114)+chr(105)+chr(99),chr(32)))[:70])}' if x['domain'].startswith('도메인(') else '')+'</small></li>' for k,x in left[a])}</ul>" for a,n in(('web','대런 웹'),('admin','대런 어드민'),('sake','사케')))
css='''*{box-sizing:border-box}body{margin:0 auto;max-width:1120px;padding:24px 16px 160px;font:14px/20px "Pretendard Variable",Pretendard,-apple-system,"Apple SD Gothic Neo",sans-serif;color:#1a1f1e;background:#fff;word-break:keep-all;overflow-wrap:anywhere}h1{font-size:24px;line-height:30px;margin:0 0 8px}h2{font-size:20px;line-height:28px;margin:48px 0 8px;padding-top:16px;border-top:2px solid #1a1f1e}h3{font-size:16px;line-height:24px;margin:32px 0 8px}p{margin:4px 0;max-width:72ch}nav a{margin-right:12px;color:#1d4f8f}.it{border-bottom:1px solid #dfe3e1;padding:12px 0}.hd b{font-size:16px}code{font:12px ui-monospace,Menlo,monospace;color:#5b6461}em{font-style:normal;color:#a3201b;font-size:12px}.meta{display:flex;flex-wrap:wrap;gap:4px 16px;color:#5b6461;font-size:12px}.no{color:#767d7a}.op{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;margin-top:8px}.op label{display:inline-flex;gap:4px;align-items:center;min-height:24px}.memo{height:32px;border:1px solid #949493;border-radius:4px;padding:0 8px;flex:1;min-width:160px;font:inherit}details{margin-top:4px}summary{cursor:pointer;color:#1d4f8f;font-size:12px}table{border-collapse:collapse;width:100%;margin:8px 0;font-size:12px;line-height:16px}td,th{border-bottom:1px solid #ececec;padding:4px 8px 4px 0;text-align:left;vertical-align:top}.sw{display:inline-block;width:16px;height:16px;border:1px solid #bfc3c1;vertical-align:middle;margin-right:4px}.lf{columns:2;font-size:12px}.bar{position:fixed;left:0;right:0;bottom:0;background:#fff;border-top:1px solid #949493;padding:8px 16px;display:flex;gap:12px;align-items:center;justify-content:center;flex-wrap:wrap}.bar button{height:40px;padding:0 16px;border:0;border-radius:6px;background:#1a1f1e;color:#fff;font:inherit;cursor:pointer}textarea{width:100%;height:160px;font:12px/18px ui-monospace,Menlo,monospace}.wide{overflow-x:auto}@media(max-width:640px){.lf{columns:1}}'''
open('../../컴포넌트-판정.html','w').write(f"""<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>컴포넌트 · 규칙 판정</title><style>{css}</style>
<h1>컴포넌트 · 규칙 · 기초 판정</h1><p>대런 웹 256개 · 어드민 254개 · 사케 100개를 정규 컴포넌트 {len(C)}개로 묶었습니다. 기본값은 제안이고 하나씩 바꾸실 수 있습니다. 「판정 필요」는 쓰는 곳이 0이라 기본값을 두지 않았습니다. 다 고르신 뒤 아래 「고른 것 모으기」를 눌러 나온 글을 대화에 붙이시면 됩니다.</p><nav>{' '.join(f'<a href="#{i}">{t}</a>' for i,t in(('p1','컴포넌트'),('p2','규칙'),('p3','나머지 기초'),('p4','팔레트 재료'),('p5','프로젝트에 남는 것'),('p6','샘플 화면')))}</nav>
<h2 id=p1>1. 컴포넌트 {len(C)}개</h2><p>{' '.join(f'<a href="#g{gs.index(g)}">{g}</a> ·' for g in gs)}</p>{secs}
<h2 id=p2>2. 다른 디자인 시스템과 엇갈리는 규칙 {len(J['rules'])}개</h2>{rs}
<h2 id=p3>3. 나머지 기초 {len(F['topics'])}가지</h2><p>정부 디자인 기준은 쓰지 않기로 하셔서 근거에서 뺐습니다.</p>{fs}
<h2 id=p4>4. 팔레트 재료(판정은 컴포넌트 다음)</h2><p>강조색 면적(데모 밴드 제외 · 1280 라이트): 웹 4.4% · 어드민 0.9%. 적록 색각에서 주의와 위험의 옅은 글자가 거의 같아 보입니다(아이콘과 글 필수). 「근거 없음」인 기준은 면적 비율 · 채도 상한입니다. 여기서는 고르시지 않아도 됩니다.</p><div class=wide><table><tr><th>역할</th><th>웹 라이트</th><th>웹 다크</th><th>어드민 라이트</th><th>어드민 다크</th></tr>{pr}</table></div><h3>중립 테마 후보 셋(Radix 회색 그대로)</h3><p>셋 모두 라이트 29쌍 가운데 12쌍, 다크 7쌍이 AA에 못 미칩니다(입력 경계 · 포커스 · 자리 표시자 · 상태색 글자). 같은 스케일의 더 진한 단계로 올릴지는 팔레트 판정에서 정합니다.</p>{nt}
<h2 id=p5>5. 프로젝트에 남는 것(업무 컴포넌트 · 검토 도구)</h2><p>정규 컴포넌트로 옮기지 않는 것입니다. 잘못 들어간 것이 있으면 메모해 주십시오.</p><input class=memo data-k=left placeholder="패키지로 옮길 것" aria-label="패키지로 옮길 것">{lf}
<h2 id=p6>6. 샘플 화면</h2><p>컴포넌트를 세워 볼 화면 10개입니다: 컴포넌트 데모 · 상품 목록 · 어드민 목록 · 상세 · 어드민 상세 · 주문서 · 설정 · 로그인 · 대시보드 · 오류 화면. 자세한 것은 docs/화면-정리.md입니다.</p><div class=it><div class=hd><b>화면 1. 기준 화면(먼저 만들어 모양을 정할 것)</b></div><p>제안: 상품 목록 · 어드민 목록 · 주문서(카드 · 표 · 폼이 컴포넌트를 가장 많이 씁니다)</p><div class=op>{opt('s1',[('제안','제안대로'),('다르게','다르게(메모)')],'제안')}<input class=memo data-k=s1 placeholder=메모 aria-label="기준 화면 메모"></div></div><div class=it><div class=hd><b>화면 2. 가정</b></div><p>A1 가격 규칙 · 상태 이름 · 사진 주소 같은 업무 값은 앱이 넣습니다. A2 헤더 · 사이드바 · 푸터는 프로젝트에 남고 패키지는 뼈대 동작만 줍니다. A3 문구는 패키지 한 파일에서 받고 앱이 바꿉니다(합니다체).</p><div class=op>{opt('s2',[('유지','셋 다 유지'),('다르게','다르게(메모)')],'유지')}<input class=memo data-k=s2 placeholder=메모 aria-label="가정 메모"></div></div>
<div class=bar><button id=go>고른 것 모으기</button><span id=msg>아직 고르지 않은 「판정 필요」: <b id=cnt></b></span></div><dialog id=dlg style="width:min(720px,92vw)"><p>복사해서 대화에 붙여 주십시오.</p><textarea id=out readonly></textarea><p><button id=cp>복사</button> <button id=cl>닫기</button></p></dialog>
<script>
const $=s=>document.querySelector(s),K="kui-judge-1";const all=()=>[...document.querySelectorAll("input[type=radio]:checked")],memos=()=>[...document.querySelectorAll(".memo")].filter(x=>x.value.trim())
function names(){{return[...new Set([...document.querySelectorAll("input[type=radio]")].map(x=>x.name))]}}
function cnt(){{const m=names().filter(n=>!document.querySelector(`input[name="${{n}}"]:checked`));$("#cnt").textContent=m.length+"개"}}
try{{const o=JSON.parse(localStorage.getItem(K)||"{{}}");for(const[n,v]of Object.entries(o.r||{{}}))for(const e of document.getElementsByName(n))e.checked=e.value===v;for(const[k,v]of Object.entries(o.m||{{}})){{const e=document.querySelector(`.memo[data-k="${{k}}"]`);if(e)e.value=v}}}}catch(e){{}}
document.addEventListener("input",()=>{{cnt();try{{localStorage.setItem(K,JSON.stringify({{r:Object.fromEntries(all().map(x=>[x.name,x.value])),m:Object.fromEntries(memos().map(x=>[x.dataset.k,x.value]))}}))}}catch(e){{}}}});cnt()
$("#go").onclick=()=>{{const g={{}};for(const x of all()){{const t=x.name[0];(g[t+x.value]??=[]).push(x.name)}}const L={{c:"컴포넌트",r:"규칙",f:"기초",s:"화면"}};const bits=Object.entries(g).map(([k,v])=>L[k[0]]+" "+k.slice(1)+": "+v.map(n=>n.slice(1)).join(" "));const miss=names().filter(n=>!document.querySelector(`input[name="${{n}}"]:checked`));$("#out").value="컴포넌트 · 규칙 · 기초 판정\\n"+bits.join("\\n")+(miss.length?"\\n아직 안 고름: "+miss.join(" "):"")+(memos().length?"\\n메모\\n"+memos().map(x=>x.dataset.k+": "+x.value).join("\\n"):"");$("#dlg").showModal()}};$("#cp").onclick=()=>{{$("#out").select();document.execCommand("copy")}};$("#cl").onclick=()=>$("#dlg").close()
</script></html>""")
print('OK',len(C),len(J['rules']),len(F['topics']))
