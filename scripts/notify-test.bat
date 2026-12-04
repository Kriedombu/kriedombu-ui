@echo off
chcp 65001 >nul
rem kriedombu-ui - Discord notification test on Steam Deck (decision 136). Double-click only.
wsl -d Ubuntu -- bash -lic "cd ~/kriedombu-ui && git fetch -q origin && git switch -q --detach origin/master && bash scripts/notify-test.sh"
pause
