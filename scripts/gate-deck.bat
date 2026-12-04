@echo off
chcp 65001 >nul
rem kriedombu-ui gate - Steam Deck part (decisions 133, 136). Double-click only.
rem Never needs editing: it fetches master and runs scripts/gate-deck.sh from git each time.
wsl -d Ubuntu -- bash -lic "cd ~/kriedombu-ui && git fetch -q origin && git switch -q --detach origin/master && bash scripts/gate-deck.sh"
pause
