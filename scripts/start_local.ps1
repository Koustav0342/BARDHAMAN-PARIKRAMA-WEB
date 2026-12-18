$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot

Start-Process -FilePath "$root\backend\.venv\Scripts\uvicorn.exe" -ArgumentList "app.main:app", "--host", "127.0.0.1", "--port", "8000" -WorkingDirectory "$root\backend"
Start-Process -FilePath "npm.cmd" -ArgumentList "run", "start", "--", "-p", "3000" -WorkingDirectory "$root\frontend"
Write-Host "Started API at http://localhost:8000 and Web at http://localhost:3000"
