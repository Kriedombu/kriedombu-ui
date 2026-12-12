import { createRequire } from "node:module"
import fs from "node:fs"
const { chromium } = createRequire("/Users/clarko/Documents/외주/ddd/b2b-order/ddd-b2b-order-web/package.json")("playwright")
const P="/Users/clarko/Documents/외주/kriedombu-ui/research/데모/"
const { make, hex, lch, dE, cr } = await import(P+"생성.mjs"); const RX=JSON.parse(fs.readFileSync(P+"radix-스케일.json")); const V=JSON.parse(fs.readFileSync(P+"팔레트-값.json"))
const roles=Object.keys(make("#2d76c5","light",2,true,"darren").vars)
const b=await chromium.launch(),p=await b.newPage();await p.goto("file:///Users/clarko/Documents/외주/kriedombu-ui/컴포넌트-데모.html");await p.waitForTimeout(1200)
const out={},rep={},NM={rowh:'row-hover','info-fg':'info-foreground',bandbg:'band-bg','danger-fill-fg':'danger-fill-foreground'}
for(const t of ["web-light","web-dark","admin-light","admin-dark"]){const dk=t.endsWith("dark"),m=dk?"dark":"light"
 const raw=await p.evaluate(([t,m,fin,roles])=>{const r=document.documentElement;r.removeAttribute("style");r.dataset.tm=t;r.dataset.theme=m;r.className=m;for(const[k,v]of Object.entries(fin))r.style.setProperty("--"+k,v);const d=document.createElement("i");document.body.append(d);const c=document.createElement("canvas");c.width=c.height=1;const x=c.getContext("2d",{willReadFrequently:true});const o={};for(const k of roles){d.style.color="";d.style.color="var(--"+k+",rgb(1,2,3))";const s=getComputedStyle(d).color;if(s==="rgb(1, 2, 3)"||!s)continue;x.clearRect(0,0,1,1);x.fillStyle=s;x.fillRect(0,0,1,1);const a=[...x.getImageData(0,0,1,1).data];o[k]={h:"#"+a.slice(0,3).map(v=>v.toString(16).padStart(2,"0")).join(""),a:a[3],s}}d.remove();return o},[t,m,V.fin[t],roles])
 const v={};for(const k of roles)if(raw[k])v[k]=raw[k].h
 v.page=v.page&&t.startsWith("admin")?v.page:v.background; v.bandbg=v.surface
 // 투명한 값(보조 서피스)은 패널 위에 겹친 색으로
 const al=k=>raw[k]&&raw[k].a<255
 const over=(k)=>{const s=raw[k].s;return s}
 for(const k of roles)if(al(k)){const a=raw[k].a/255,f=[1,3,5].map(i=>parseInt(raw[k].h.slice(i,i+2),16)),g=[1,3,5].map(i=>parseInt(v.surface.slice(i,i+2),16));v[k]="#"+f.map((x,i)=>Math.round(x*a+g[i]*(1-a)).toString(16).padStart(2,"0")).join("")}
 const [,tc,th]=lch(v[t.startsWith("admin")?"page":(dk?"background":"surface")]); const H=t==="web-light"?0:128,C=t==="web-light"?0:dk?lch(v.surface)[1]:lch(v.page)[1]*.6
 const gr=RX.gray[m].map(x=>hex(lch(x)[0],C,H)),pick=(i0,g,min)=>{for(let i=i0;i<9;i++)if(g.every(q=>dE(gr[i],q)>=min))return gr[i];return gr[8]}
 const pg=v.page,cd=v.surface,sc=v["surface-secondary"]
 v.press=pick(dk?2:1,[pg],1.2);v["press-border"]=gr[4];v.sel=pick(dk?3:2,[pg,cd],2);v["sel-border"]=gr[10];v.lite=gr[5];v.hover=pick(dk?3:2,[pg,cd,sc],2);v.rowh=pick(dk?2:1,[cd],1.2)
 v["danger-fill"]=v.danger;v["danger-fill-fg"]=v["danger-foreground"];const [dl,dc,dh]=lch(v.danger);v["danger-fill-hover"]=hex(dl+(dk?.04:-.05),dc,dh)
 v["info-soft"]=v["accent-soft"];v["info-fg"]=v["accent-soft-foreground"]
 v["control-bg"]=v.surface; if(!v["control-line"])v["control-line"]=v.border
 v["field-foreground"]=v.foreground; if(dk)v.segment=gr[5]
 const u0=(h,bs,mn)=>{let [L,C,H]=lch(h),x=h;for(let i=0;i<400&&Math.min(...bs.map(q=>cr(x,q)))<mn;i++){L+=.002;x=hex(L,C,H)}return x};if(dk)v['control-line']=u0(v['control-line'],[cd,pg],2.2)
 const until=(h,bs,mn)=>{let [L,C,H]=lch(h),x=h;for(let i=0;i<400&&Math.min(...bs.map(q=>cr(x,q)))<mn;i++){L+=dk?.002:-.002;x=hex(L,C,H)}return x}
 for(const k of['muted','link','field-placeholder','default-soft-foreground'])if(v[k])v[k]=until(v[k],[pg,cd,sc,v.sel],4.6)
 v['nav-foreground']??=v.foreground;v['th-foreground']??=v.foreground;v['nav-icon']??=v.muted;v['chrome-line']??=v.border;v['nav-active']??=v['accent-soft'];v.panel??=sc;v.band??=sc
 out[t]=Object.fromEntries(roles.map(k=>[NM[k]??k,v[k]]))
 const miss=roles.filter(k=>!v[k]);const pr=[]
 for(const[f,g,n,mn]of[["foreground","page","본문",4.5],["muted","page","보조",4.5],["muted","sel","보조/선택",4.5],["link","page","링크",4.5],["link","sel","링크/선택",4.5],["action-foreground","action","버튼",4.5],["action-foreground","action-hover","버튼 올림",4.5],["info-fg","info-soft","진행",4.5],["danger-fill-fg","danger-fill","삭제",4.5],["danger-fill-fg","danger-fill-hover","삭제 올림",4.5],["success-soft-foreground","success-soft","성공",4.5],["warning-soft-foreground","warning-soft","주의",4.5],["danger-soft-foreground","danger-soft","위험",4.5],["success-soft-foreground","page","성공/페이지",4.5],["warning-soft-foreground","page","주의/쪽",4.5],["danger-soft-foreground","page","위험/쪽",4.5],["default-soft-foreground","default-soft","무채 배지",4.5],["field-border","surface","입력 선",3],["field-border","page","입력 선/쪽",3],["focus","page","포커스",3],["danger","surface","오류 선",3],["success-foreground","success","성공 채움",4.5],["danger-foreground","danger","위험 채움",4.5]]){const x=cr(v[f],v[g]);if(x<mn)pr.push(n+" "+x.toFixed(2)+" "+v[f]+"/"+v[g])}
 for(const[k,g,mn]of[["hover","page",2],["hover","surface",2],["hover","surface-secondary",2],["sel","page",2],["sel","surface",2],["press","page",1.2]])if(dE(v[k],v[g])<mn)pr.push(k+"/"+g+" "+dE(v[k],v[g]).toFixed(1))
 console.log(t,"빠짐",miss.join(","),"| 걸림",pr.join(" · "))}
await b.close()
fs.writeFileSync(process.argv[2],JSON.stringify(out,null,1))
