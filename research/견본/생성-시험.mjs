import { make, hex, lch } from "./생성.mjs"
let n=0,bad=0,c={},ex={};const seen=new Set()
for(let h=0;h<360;h+=10)for(const[L,C]of[[.3,.06],[.42,.1],[.5,.14],[.58,.18],[.66,.16],[.74,.12],[.84,.15],[.9,.08],[.55,.045]]){const s=hex(L,C,h);if(seen.has(s))continue;seen.add(s);for(const m of["light","dark"]){n++;const p=make(s,m,2,true).problems;if(p.length)bad++;for(const x of p){const k=m+" "+x[0]+" "+x[1].replace(/[\d.]+/g,"#");c[k]=(c[k]||0)+1;(ex[k]??=[]).length<4&&ex[k].push(s+" H"+h+" L"+L+" "+x[1].match(/[\d.]+/g))}}}
console.log(seen.size,"색",n,"벌 어색한 벌",bad);for(const k in c)console.log(c[k],k,ex[k])
