# Starts the exe the way a player does, and checks that it serves the game and opens a window.
param([string]$Exe)
$ErrorActionPreference = 'Stop'
$p = Start-Process -FilePath (Resolve-Path $Exe) -PassThru
Start-Sleep 12
$home_ = Invoke-WebRequest -UseBasicParsing http://127.0.0.1:47813/
if ($home_.Content -notmatch 'GUTTER FUNK') { throw 'the game is not served' }
if ($home_.Content -match 'cdn\.jsdelivr\.net') { throw 'the game still wants the internet' }
$lib = Invoke-WebRequest -UseBasicParsing 'http://127.0.0.1:47813/cdn/npm/three@0.170.0/build/three.module.js'
if ($lib.RawContentLength -lt 500000) { throw 'the 3D library is missing' }
$win = Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -match '--app=http://127\.0\.0\.1:47813' }
if (-not $win) { throw 'no game window was opened' }
"Game: $($home_.RawContentLength) bytes, window: $($win[0].Name)"
$win | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
Start-Sleep 4
if (-not $p.HasExited) { Stop-Process -Id $p.Id -Force; 'note: closed by the test' } else { 'closing the window also stops the exe' }
