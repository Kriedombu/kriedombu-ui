@echo off
chcp 65001 >nul
rem kriedombu-ui gate Steam Deck part + repeated lines. Double-click only.
rem Never needs editing: fetches master and runs scripts/gate-repeat.sh from git each time.
wsl -d Ubuntu -- bash -lic "cd ~/kriedombu-ui && git fetch -q origin && git switch -q --detach origin/master && bash scripts/gate-repeat.sh deck"
pause
