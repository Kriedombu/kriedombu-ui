#!/bin/bash
cd "$(dirname "$0")"
npx esbuild 팔레트2.jsx --bundle --minify --format=iife --jsx=automatic --loader:.json=json --define:process.env.NODE_ENV='"production"' --outfile=.out5.js --log-level=error || exit 1
python3 - <<'P'
import re
t=open('../s0/미리보기/토큰.css').read();t=re.sub(r':root\[data-ref=radix\]\[data-d="(\d)"\]',r':root[data-ref=radix][data-d="\1"],.d\1',t)
m=re.sub(r':root\[data-tm=([\w-]+)\]',r':root[data-tm=\1],.tm-\1',open('../s0/미리보기/테마.css').read())
b=re.sub(r':root\[data-tm=(admin-\w+)\]\{',r':root[data-tm=\1],.tm-\1{',open('컴포넌트.css').read()).replace(':where(:root[data-tm=web-light],.tm-web-light) .chip--default.chip--soft{background:#e8e8e8}','')
open('.in5.css','w').write('@import "tailwindcss" source(none);\n@import "@heroui/styles";\n'+m+t+b+open('비교.css').read()+open('팔레트.css').read())
P
npx @tailwindcss/cli -i .in5.css -o .out5.css --minify >/dev/null 2>.css.log || { cat .css.log; exit 1; }
mkdir -p ../../app/design/palette
python3 - <<'P'
js=open('.out5.js').read().replace('</script','<\\/script');css=open('.out5.css').read()
open('../../app/design/palette/대런-마지막.html','w').write(f'<!doctype html><html lang="ko" data-ref="radix" data-d="1" data-r="up" data-tm="web-light" data-theme="light" class="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>팔레트 마지막</title><style>{css}</style></head><body><div id="r"></div><script>{js}</script></body></html>')
P
ls -la ../../app/design/palette/대런-마지막.html
