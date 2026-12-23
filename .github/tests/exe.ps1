# Starts the exe the way a player does, and checks that it serves the game and opens a window.
param([string]$Exe)
$ErrorActionPreference = 'Stop'
$p = Start-Process -FilePath (Resolve-Path $Exe).Path -PassThru
'started'
$page = $null
# The test machines sometimes stall for half a minute, so wait for things instead of guessing how long they take
function Until([scriptblock]$Ok, [int]$Seconds) { $end = (Get-Date).AddSeconds($Seconds); while (-not (& $Ok)) { if ((Get-Date) -gt $end) { return $false }; Start-Sleep 1 }; $true }
foreach ($i in 1..4) { Start-Sleep 1; try { $page = Invoke-WebRequest -UseBasicParsing -TimeoutSec 10 http://127.0.0.1:47813/; break } catch { "waiting: $($_.Exception.Message)" } }
if (-not $page) {
  "exe has exited: $($p.HasExited)"
  Get-CimInstance Win32_Process | Where-Object { $_.Name -match 'Gutter|WerFault|chrome|msedge' } | Select-Object -First 6 Name, CommandLine | Format-List | Out-String -Width 400
  Get-WinEvent -FilterHashtable @{ LogName = 'Application'; Level = 2 } -MaxEvents 4 -ErrorAction SilentlyContinue | Format-List ProviderName, Message | Out-String -Width 400
}
if (-not $page -or $page.Content -notmatch 'GUTTER FUNK') { Get-Process chrome, msedge, brave -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue; throw 'the game is not served' }
if ($page.Content -match 'cdn\.jsdelivr\.net') { throw 'the game still wants the internet' }
"game served, $($page.RawContentLength) bytes"
Start-Sleep 5
$win = @(Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -match '--app=http://127\.0\.0\.1:47813' })
if (-not $win.Count) { throw 'no game window was opened' }
"window opened with $($win[0].Name)"
$second = Start-Process -FilePath (Resolve-Path $Exe).Path -PassThru
if (-not (Until { $second.HasExited } 45)) { throw 'a second start should hand over to the running game' }
if ($p.HasExited) { throw 'a second start stopped the first game' }
if (-not (Until { try { (Invoke-WebRequest -UseBasicParsing -TimeoutSec 20 http://127.0.0.1:47813/).StatusCode -eq 200 } catch { $false } } 60)) { throw 'the game stopped answering after a second start' }
'a second start is fine too'
Get-Process chrome, msedge, brave -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
if (Until { $p.HasExited } 45) { 'closing the window also stops the exe' } else { Stop-Process -Id $p.Id -Force; throw 'the exe kept running after its window closed' }
