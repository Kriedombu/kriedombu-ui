#!/usr/bin/env bash
# Discord 알림 시험(결정 136) — 스팀덱 scripts/notify-test.bat이 부른다. 시험 알림 하나를 보내고 어디까지 됐는지 찍는다
# 주소 파일은 있는지만 본다(-f) — 내용은 열지 않는다. 보낸 결과는 알림 스크립트의 기록(주소 · 본문 없음)에서 읽는다
# 몸 전체를 { … }로 감싼다(scripts/gate-run.test.mjs — 도는 중 파일이 바뀌어도 끝까지 읽은 판으로 돎)
{
hook="$HOME/.claude/hooks/discord-notify.sh"
url_file="$HOME/.claude/discord_webhook_url"
log="$HOME/.claude/discord-notify.log"
ok() { echo "  [됨] $1"; }
no() { echo "  [안 됨] $1"; }

echo "1. 알림 스크립트 $hook"
if [ -x "$hook" ]; then ok "있음 · 실행 가능"; else no "없음 또는 실행 권한 없음 — 맥의 ~/.claude/hooks/discord-notify.sh를 다시 복사해야 함"; exit 1; fi

# 없으면 LocalSend로 받은 자리(받은 파일 · dev 폴더)에서 옮겨 옴 — 내용은 읽지 않고 mv(Windows 쪽에 비밀이 남지 않게 원본은 사라짐)
win_root="${WIN_ROOT:-/mnt/c/Users}"
fetch() {
  local name="$1" dest="$HOME/.claude/$1" d
  [ -f "$dest" ] && return 0
  for d in "$win_root"/*/Downloads "$win_root"/*/OneDrive/문서/dev "$win_root"/*/OneDrive/Documents/dev "$win_root"/*/Documents/dev; do
    if [ -f "$d/$name" ]; then
      mkdir -p "$HOME/.claude" && mv "$d/$name" "$dest" && chmod 600 "$dest" && echo "  [옮김] $name — ${d}에서 가져옴(Windows 쪽 원본은 지움)"
      return 0
    fi
  done
}
fetch discord_webhook_url
fetch discord_user_id

echo "2. 알림 주소 파일 $url_file"
if [ -f "$url_file" ]; then ok "있음(내용은 열지 않음)"; else no "없음 — 맥의 /Users/clarko/.claude/discord_webhook_url을 LocalSend로 보낸 뒤(받은 파일 폴더 그대로) 이 파일을 다시 더블클릭"; exit 1; fi

echo "3. Discord 서버까지 길(주소 없이 공개 주소로)"
code=$(curl -sS -o /dev/null -w '%{http_code}' --max-time 15 https://discord.com/api/v10/gateway 2>/dev/null || echo 000)
if [ "$code" = 200 ]; then ok "응답 $code"; else no "응답 $code — 인터넷 · 방화벽 확인"; fi

echo "4. 시험 알림 보내기"
before=$( [ -f "$log" ] && wc -l < "$log" || echo 0 )
printf '{"hook_event_name":"Stop","cwd":"%s","message":"스팀덱 알림 시험 — 이 알림이 보이면 게이트 끝 알림도 옵니다(%s)"}' \
  "$HOME/kriedombu-ui" "$(date '+%F %T')" | "$hook"
echo "  알림 스크립트 종료 $?"
if [ -f "$log" ] && [ "$(wc -l < "$log")" -gt "$before" ]; then
  last=$(tail -1 "$log")
  case "$last" in
    *보냄*) ok "Discord가 받음 — ${last%% cwd=*}" ;;
    *) no "보내기 실패 — $last" ;;
  esac
else
  echo "  (알림 기록이 없는 옛 스크립트 — Discord에 「스팀덱 알림 시험」이 왔는지 직접 보기)"
fi
exit
}
