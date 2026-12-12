import json,collections,re
exec(open('catalog.py').read())
D={a:json.load(open(a+'.json')) for a in('web','admin','sake')}
D['sake']=[x for x in D['sake'] if not re.search('시안|검토',str(x.get('area','')))]
used={a:{} for a in D}
for it in C:
    for a in D:
        hit=[]
        for p in it[a]:
            for k,x in enumerate(D[a]):
                if x['name'].startswith(p) and (k not in used[a] or p==x['name']):
                    # 더 긴(정확한) 시작 글이 이긴다
                    if k in used[a] and len(used[a][k][1])>=len(p): continue
                    used[a][k]=(it['n'],p)
for it in C:
    for a in D: it[a+'_items']=[k for k,v in used[a].items() if v[0]==it['n']]
# 이름이 같은 Wrap 둘은 그룹으로 가른다
for k,x in enumerate(D['admin']):
    if x['name']=='Wrap' and k not in used['admin']:
        t=next(i for i in C if i['en']==('ChartFrame · Bars' if x['group']=='배치' else 'Truncate · Wrap')); used['admin'][k]=(t['n'],'Wrap'); t['admin_items'].append(k)
left={a:[(k,x) for k,x in enumerate(D[a]) if k not in used[a]] for a in D}
if __name__=='__main__':
    for a in D:
        print(a,len(D[a]),'묶임',len(used[a]),'남음',len(left[a]))
        for k,x in left[a]:
            if x['domain']=='일반': print('  일반 남음:',x['name'],x['ko'],x['group'])
    ids=set(i['ko'] for i in json.load(open('industry.json'))['components'])
    print('업계 이름 안 맞음',[i['ind'] for i in C if i['ind'] and i['ind'] not in ids])
    bad=[(it['ko'],p,a) for it in C for a in D for p in it[a] if not any(x['name'].startswith(p) for x in D[a])]
    print('안 맞는 시작 글',bad)
    got=set(i['ind'] for i in C);ic=json.load(open('industry.json'))['components']
    print('목록에 없는 업계(3곳 이상)',[(x['ko'],x['count']) for x in ic if x['ko'] not in got and int(x['count'][0])>=3])
    print(len(C),collections.Counter(i['prop'] for i in C))
