# Puts a "W196 paint shop" shortcut on the desktop and in the Start menu. Delete the shortcuts to undo.
param([string[]]$Folders = @([Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs')))
$ErrorActionPreference = 'Stop'
$shell = New-Object -ComObject WScript.Shell
foreach ($folder in $Folders) {
  $s = $shell.CreateShortcut((Join-Path $folder 'W196 paint shop.lnk'))
  $s.TargetPath = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
  $s.Arguments = '-NoProfile -ExecutionPolicy Bypass -File "' + (Join-Path $PSScriptRoot 'start.ps1') + '"'
  $s.WorkingDirectory = $PSScriptRoot; $s.IconLocation = (Join-Path $PSScriptRoot 'paint-shop.ico') + ',0'
  $s.WindowStyle = 7; $s.Description = 'Start the W196 paint shop'; $s.Save()
  Write-Host "Added: $folder"
}
Write-Host 'To keep it on the taskbar, right-click the shortcut and choose Pin to taskbar.'
