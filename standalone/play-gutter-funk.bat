@echo off
setlocal
set "GAME=%~dp0gutter-funk.html"
if not exist "%GAME%" goto missing

set "BROWSER=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if exist "%BROWSER%" goto app
set "BROWSER=%LocalAppData%\Google\Chrome\Application\chrome.exe"
if exist "%BROWSER%" goto app
set "BROWSER=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if exist "%BROWSER%" goto app
start "" "%GAME%"
exit /b

:app
set "URL=file:///%GAME:\=/%"
start "" "%BROWSER%" --app="%URL%" --start-maximized
exit /b

:missing
echo Put this file in the same folder as gutter-funk.html
pause
