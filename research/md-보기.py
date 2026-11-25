# md(원본) → 정적 HTML 한 장(C-019). 쓰는 법: python3 research/md-보기.py docs/이름.md 이름.html
import sys, re, html
src, out = sys.argv[1:3]
def inl(s):
    s = html.escape(s, quote=False)
    s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
    return re.sub(r"\*\*([^*]+)\*\*", r"<b>\1</b>", s)
L = open(src, encoding="utf-8").read().splitlines(); o = []; i = 0; title = ""
while i < len(L):
    l = L[i]
    if m := re.match(r"(#{1,4}) (.+)", l):
        n = len(m[1]); title = title or m[2]; o.append(f"<h{n}>{inl(m[2])}</h{n}>"); i += 1
    elif l.startswith("|"):
        rows = []
        while i < len(L) and L[i].startswith("|"): rows.append([c.strip() for c in L[i].strip().strip("|").split("|")]); i += 1
        head = rows[0]; body = rows[2:]
        o.append('<div class="t" role="region" tabindex="0" aria-label="표"><table><thead><tr>' + "".join(f'<th scope="col">{inl(c)}</th>' for c in head) + "</tr></thead><tbody>" + "".join("<tr>" + "".join(f"<td>{inl(c)}</td>" for c in r) + "</tr>" for r in body) + "</tbody></table></div>")
    elif re.match(r"(- |\d+\. )", l):
        tag = "ul" if l.startswith("- ") else "ol"; o.append(f"<{tag}>")
        while i < len(L) and re.match(r"(- |\d+\. )", L[i]): o.append("<li>" + inl(re.sub(r"^(- |\d+\. )", "", L[i])) + "</li>"); i += 1
        o.append(f"</{tag}>")
    elif l.strip(): o.append(f"<p>{inl(l)}</p>"); i += 1
    else: i += 1
css = "body{margin:0 auto;max-width:1200px;padding:24px 16px 80px;font:15px/1.6 Pretendard,-apple-system,'Apple SD Gothic Neo',sans-serif;color:#1c1f1c;background:#fff;word-break:keep-all;overflow-wrap:anywhere}h1{font-size:26px}h2{margin-top:44px;font-size:20px;border-top:2px solid #1c1f1c;padding-top:12px}h3{margin-top:28px;font-size:17px}.t{overflow-x:auto;margin:12px 0}table{border-collapse:collapse;width:100%;min-width:760px;font-size:14px}th,td{border:1px solid #d8dbd5;padding:8px 10px;vertical-align:top;text-align:left}th{background:#f1f2ef;white-space:nowrap}code{background:#f1f2ef;padding:1px 4px;border-radius:3px;font-size:.92em}:focus-visible{outline:2px solid #5d811e}"
open(out, "w", encoding="utf-8").write(f'<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{html.escape(title)}</title><style>{css}</style></head><body><main>' + "\n".join(o) + "</main></body></html>")
