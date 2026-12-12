#!/bin/bash
# 실제 컴포넌트를 HTML 한 파일로 — 인터넷 없이 열린다
cd "$(dirname "$0")"
npx esbuild 데모.jsx --bundle --minify --format=iife --jsx=automatic --define:process.env.NODE_ENV='"production"' --outfile=.out.js --log-level=error || exit 1
{ printf '@import "tailwindcss" source(none);\n@import "@heroui/styles";\n'; cat ../s0/미리보기/테마.css ../s0/미리보기/토큰.css 컴포넌트.css; } > .in.css
npx @tailwindcss/cli -i .in.css -o .out.css --minify >/dev/null 2>.css.log || { cat .css.log; exit 1; }
python3 - <<'P'
js=open('.out.js').read().replace('</script','<\\/script');css=open('.out.css').read()
open('../../컴포넌트-데모.html','w').write(f'<!doctype html><html lang="ko" data-ref="radix" data-d="2" data-tm="web-light" data-theme="light" class="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>디자인 시스템 컴포넌트 데모</title><style>{css}</style></head><body><div id="r"></div><script>{js}</script></body></html>')
P
ls -la ../../컴포넌트-데모.html
