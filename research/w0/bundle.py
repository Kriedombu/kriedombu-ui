# 로컬 파일을 못 보는 검토자에게 줄 묶음 — 외부검토/부품-판정.html + 외부검토/검토-묶음.md (경로 · 내부 정보 뺌)
import json,re,os,subprocess
from build import C,D,left
from page import ind,J,F,P,REC,NM,dk
R='../../'; O=R+'외부검토/'; os.makedirs(O,exist_ok=True)
def clean(s):
    s=re.sub(r'/Users/[^/\s]+/Documents/외주/ddd/b2b-order/ddd-b2b-order-','대런-',s); s=re.sub(r'/Users/[^\s)|`\'"]*','(로컬 경로)',s); s=re.sub(r'/private/tmp/[^\s)|`\'"]*','(임시 경로)',s)
    s=re.sub(r'ddd-b2b-order-(web|admin|backend)',r'대런-\1',s); s=re.sub(r'[\w.+-]+@(?!media|apply|keyframes|layer|theme)[\w-]+\.[\w.]+','(메일)',s); s=re.sub(r'01[016-9]-?\d{3,4}-?\d{4}','(전화)',s)
    return '\n'.join(l for l in s.splitlines() if not re.search(r'_internal|크몽|드라이런|금고|비즈머니|kmong',l))
doc=lambda n: clean(open(R+'docs/'+n).read())
sh=lambda t,b: f'\n\n# {t}\n\n{b}\n'
g=subprocess.run(['git','-C','/Users/clarko/Documents/외주/위시켓/데모/사케-셀렉트숍/sake-shop-web','show','86e5cc2:docs/디자인-시스템-문제.md'],capture_output=True,text=True).stdout
out='# 검토 묶음 — 디자인 시스템 kriedombu-ui 부품 목록\n\n이 파일은 로컬 파일을 볼 수 없는 검토자를 위해 문서와 근거를 한 파일에 모은 것이다. 원본 코드는 들어 있지 않고, 부품마다 이름 · 크기 · 쓰는 곳 수 · 파일:줄만 있다.\n'
ap=doc('액션플랜.md'); i=ap.index('## 원칙'); k=ap.index('## 훅 · 원문 단계와의 짝'); m=ap.index('## 풀어야 할 문제'); n=ap.index('## 지시문 「할 일」')
out+=sh('1. 원칙 · 과정 20 · 검증 · 문제 14',ap[i:k]+ap[m:n])
out+=sh('2. 사케 문제 원본',clean(g))
out+=sh('3. S0 기준(글자 · 간격 · 높이 · 모서리 · 명암비)',doc('S0-기준.md'))
out+=sh('4. 토큰(DTCG 꼴)','```json\n'+open(R+'research/s0/토큰.json').read()+'```')
for t,nm in (('5. 부품 목록','부품-목록.md'),('6. 화면 정리','화면-정리.md'),('7. 업계 대조','업계-대조.md'),('8. 나머지 기초','기초-나머지.md'),('9. 팔레트 재료','팔레트.md')): out+=sh(t,doc(nm))
b=''
for it in C:
    rows=[(a,D[a][k]) for a in('web','admin','sake') for k in it[a+'_items']]
    if not rows: continue
    b+=f"\n## {it['n']}. {it['ko']} ({it['en']}) — {it['prop']}\n"
    for a,x in rows: b+=f"- {a} | {x['name']} | {x['ko']} | 쓰는 곳 {x['uses']} | {str(x['sizes'])[:140]} | 변형 {str(x['variants'])[:90]} | {', '.join(x['files'][:2])}{' | 쓰는 곳 0' if x['zero_use'] else ''}\n"
out+=sh('10. 정규 부품마다 묶인 것(파일:줄은 앱 폴더 기준)',clean(b))
out+=sh('11. 프로젝트에 남긴 것',clean('\n'.join(f"- {a} | {x['name']} | {x['ko']} | {x['domain']} | 안의 일반: {str(x.get('generic',''))[:120]}" for a in D for k,x in left[a])))
out+=sh('12. 다섯 시스템의 부품 있음 · 없음','| 부품 | Radix | Carbon | SEED | Ant Design | HeroUI | 수 | 근거 |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n'+'\n'.join('| '+' | '.join(str(x[k]).replace('|','/') for k in('ko','radix','carbon','seed','antd','heroui','count'))+' | '+clean(' '.join(x['evidence'][:3])).replace('|','/')+' |' for x in J['components']))
out+=sh('13. 규칙 35 — 다섯 시스템의 글과 권고',clean('\n'.join(f"\n## 규칙 {i}. {r['topic']}\n권고: {NM[REC[r['topic']][0]]} — {REC[r['topic']][1]}\n"+'\n'.join(f'- {NM[k]}: {r[k]}' for k in NM)+'\n- 근거: '+' '.join(r['evidence'][:6]) for i,r in enumerate(J['rules'],1))))
out+=sh('14. 나머지 기초 12 — 선택지 · 출처',clean(dk('\n'.join(f"\n## 기초 {i}. {t['topic']}\n권고: {t['default']}\n모름: {t['unsure']}\n우리 값: {json.dumps(t['ours'],ensure_ascii=False)}\n"+'\n'.join(f"- 선택지 {o['name']}: {json.dumps(o['value'],ensure_ascii=False)} / 출처 {o['source']}" for o in t['options'] if not o['name'].startswith('KRDS'))+'\n'+'\n'.join(f"- 레퍼런스 {x['who']}: {x['value']} ({x['evidence']})" for x in t['refs'] if 'KRDS' not in x['who']) for i,t in enumerate(F['topics'],1)))))
out+=sh('15. 팔레트 역할 · 면적 · 중립 후보 · 검사',clean('```json\n'+json.dumps({k:P[k] for k in('roles','area','neutral_theme','generation','checks','dark_fill_button')},ensure_ascii=False,indent=0)+'\n```'))
open(O+'검토-묶음.md','w').write(out)
h=clean(open(R+'부품-판정.html').read()); open(O+'부품-판정.html','w').write(h)
print(len(out.encode())//1024,'KB',len(h.encode())//1024,'KB')
