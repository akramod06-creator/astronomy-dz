@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
title تشغيل المستكشف الفلكي الذكي - Astronomy DZ

echo ========================================================
echo    🚀 Astronomy DZ - تشغيل المستكشف الفلكي الذكي
echo ========================================================
echo.
echo جاري فحص وتشغيل السيرفر المحلي وفتح البوت...
echo.

where python >nul 2>nul
if %errorlevel%==0 (
    start "" /b python run-local.py --port 5500 --no-browser
    timeout /t 1 /nobreak >nul
    start "" "http://127.0.0.1:5500/bot.html"
    echo تم فتح البوت بنجاح على: http://127.0.0.1:5500/bot.html
    exit /b 0
)

where py >nul 2>nul
if %errorlevel%==0 (
    start "" /b py -3 run-local.py --port 5500 --no-browser
    timeout /t 1 /nobreak >nul
    start "" "http://127.0.0.1:5500/bot.html"
    echo تم فتح البوت بنجاح على: http://127.0.0.1:5500/bot.html
    exit /b 0
)

echo لم يتم العثور على بايثون، سيتم تشغيل البوت مع تجاوز قيود المتصفح...
set "BROWSER="
for %%B in (
  "%ProgramFiles%\Google\Chrome\Application\chrome.exe"
  "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
  "%LocalAppData%\Google\Chrome\Application\chrome.exe"
  "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
  "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
  "%LocalAppData%\Microsoft\Edge\Application\msedge.exe"
) do (
  if exist %%~B (
    set "BROWSER=%%~B"
    goto :launch_direct
  )
)

start "" "%~dp0bot.html"
exit /b 0

:launch_direct
set "PROFILE_DIR=%TEMP%\astronomy-dz-bot-profile"
if not exist "%PROFILE_DIR%" mkdir "%PROFILE_DIR%" >nul 2>nul
set "BOT_URL=file:///%~dp0bot.html"
set "BOT_URL=%BOT_URL:\=/%"
start "" "%BROWSER%" --user-data-dir="%PROFILE_DIR%" --allow-file-access-from-files --disable-web-security "%BOT_URL%"
exit /b 0
