@echo off
cd /d C:\Users\vibha\looproute
echo Publishing LoopRoute to GitHub...
git rm --cached -r --ignore-unmatch .appstudio
git add .
git commit -m "Save LoopRoute data in Serverpod database"
git push
echo.
echo ===== Finished. Check the lines above for errors, then close this window =====
pause
