<#
  Portable MySQL for local development. Keeps everything in .mysql/ inside
  the project (git-ignored). No admin rights or Windows service needed.

    .\scripts\mysql.ps1 install   # download MySQL 8.4 and initialise a data folder
    .\scripts\mysql.ps1 start     # start the server (127.0.0.1:3306) in a new window
    .\scripts\mysql.ps1 stop      # shut it down
    .\scripts\mysql.ps1 shell     # open the mysql client as root

  Skip this script if you already have MySQL 8 installed.
#>
param(
  [Parameter(Mandatory)][ValidateSet('install', 'start', 'stop', 'shell')]
  [string]$Command
)

$ErrorActionPreference = 'Stop'
$Version = '8.4.11'
$Root    = Resolve-Path (Join-Path $PSScriptRoot '..')
$Dir     = Join-Path $Root '.mysql'
$Server  = Join-Path $Dir 'server'
$Ini     = Join-Path $Dir 'my.ini'
$Bin     = Join-Path $Server 'bin'

switch ($Command) {
  'install' {
    if (Test-Path $Server) { Write-Host "MySQL already installed in $Server"; break }
    New-Item -ItemType Directory -Force $Dir | Out-Null
    $zip = Join-Path $Dir 'mysql.zip'
    $url = "https://cdn.mysql.com/Downloads/MySQL-8.4/mysql-$Version-winx64.zip"
    Write-Host "Downloading $url ..."
    Invoke-WebRequest $url -OutFile $zip
    Expand-Archive $zip -DestinationPath $Dir
    Rename-Item (Join-Path $Dir "mysql-$Version-winx64") 'server'
    Remove-Item $zip

    $base = $Server -replace '\\', '/'
    $data = (Join-Path $Dir 'data') -replace '\\', '/'
    @"
[mysqld]
basedir=$base
datadir=$data
port=3306
bind-address=127.0.0.1
mysqlx=OFF
character-set-server=utf8mb4

[client]
port=3306
"@ | Set-Content -Encoding ascii $Ini

    # Root has no password; the server only listens on 127.0.0.1.
    & (Join-Path $Bin 'mysqld.exe') --defaults-file="$Ini" --initialize-insecure --console
    Write-Host "Installed. Next: .\scripts\mysql.ps1 start"
  }
  'start' {
    Start-Process (Join-Path $Bin 'mysqld.exe') -ArgumentList "--defaults-file=`"$Ini`"", '--console'
    Write-Host 'MySQL starting on 127.0.0.1:3306 (close its window or run "stop" to end it).'
  }
  'stop' {
    & (Join-Path $Bin 'mysqladmin.exe') -uroot -h127.0.0.1 shutdown
    Write-Host 'MySQL stopped.'
  }
  'shell' {
    & (Join-Path $Bin 'mysql.exe') -uroot -h127.0.0.1
  }
}
