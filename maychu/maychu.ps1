# MVTC AI: bat, tat may chu tren may nay. File nay chi dung chu khong dau de PowerShell 5.1 doc dung.
param([ValidateSet('mo', 'chay', 'tat', 'tudong', 'huytudong')][string]$Viec = 'mo', [int]$Port = 7788, [string]$Data = '')
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
if (-not $Data) { $Data = Join-Path $root 'dulieu' }
$url = "http://localhost:$Port/"
$evName = "Local\MVTC-AI-$Port"
$lnk = Join-Path ([Environment]::GetFolderPath('Startup')) 'MVTC AI.lnk'

function Test-Running { $e = $null; if ([Threading.EventWaitHandle]::TryOpenExisting($evName, [ref]$e)) { $e.Dispose(); $true } else { $false } }
function Get-RunArgs { "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$PSCommandPath`" -Viec chay -Port $Port -Data `"$Data`"" }

switch ($Viec) {
  'chay' {
    $made = $false
    $stop = New-Object Threading.EventWaitHandle($false, [Threading.EventResetMode]::ManualReset, $evName, [ref]$made)
    if (-not $made) { 'May chu dang chay roi.'; exit 0 }
    New-Item -ItemType Directory -Force $Data | Out-Null
    try {
      # Chi tai khoan Windows dang dung duoc mo thu muc du lieu
      $sid = [Security.Principal.WindowsIdentity]::GetCurrent().User.Value
      & icacls.exe $Data /inheritance:r /grant:r "*${sid}:(OI)(CI)F" /Q | Out-Null
      if ($LASTEXITCODE -ne 0) { throw "icacls $LASTEXITCODE" }
      Add-Type -Path (Join-Path $PSScriptRoot 'server.cs') -ReferencedAssemblies 'System.Web.Extensions'
      "MVTC AI dang chay tai $url"
      (New-Object Mvtc.Server $root, $Data, $Port).Run($stop)
    } catch {
      "$(Get-Date -Format s) $($_.Exception.Message)" | Add-Content (Join-Path $Data 'loi-khoi-dong.txt') -Encoding UTF8
      throw
    }
  }
  'mo' {
    if (-not (Test-Running)) {
      Start-Process powershell.exe -WindowStyle Hidden -ArgumentList (Get-RunArgs)
      $ok = $false
      foreach ($i in 1..40) { Start-Sleep -Milliseconds 250; try { Invoke-WebRequest $url -UseBasicParsing -TimeoutSec 2 | Out-Null; $ok = $true; break } catch {} }
      if (-not $ok) { "Khong bat duoc may chu. Xem file: $(Join-Path $Data 'loi-khoi-dong.txt')"; exit 1 }
    }
    Start-Process $url
  }
  'tat' {
    $e = $null
    if ([Threading.EventWaitHandle]::TryOpenExisting($evName, [ref]$e)) { [void]$e.Set(); $e.Dispose(); 'Da tat may chu.' } else { 'May chu khong chay.' }
  }
  'tudong' {
    $s = (New-Object -ComObject WScript.Shell).CreateShortcut($lnk)
    $s.TargetPath = (Get-Command powershell.exe).Source; $s.Arguments = Get-RunArgs; $s.WorkingDirectory = $root; $s.WindowStyle = 7; $s.Save()
    'Da bat: may chu tu chay moi khi ban dang nhap Windows.'
  }
  'huytudong' { if (Test-Path $lnk) { Remove-Item $lnk -Confirm:$false }; 'Da tat tu chay cung Windows.' }
}
