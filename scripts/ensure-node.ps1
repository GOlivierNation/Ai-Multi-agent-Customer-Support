# Ensure Node.js is on PATH (run after installing Node.js from https://nodejs.org)
$nodePath = "C:\Program Files\nodejs"
$npmPath = "$env:APPDATA\npm"
if (Test-Path "$nodePath\node.exe") {
    $env:Path = "$nodePath;$npmPath;$env:Path"
    Write-Host "Node.js found. npm should work in this session. Try: npm --version" -ForegroundColor Green
} else {
    Write-Host "Node.js not found at $nodePath" -ForegroundColor Yellow
    Write-Host "Install from: https://nodejs.org (LTS). Then close and reopen this terminal." -ForegroundColor Yellow
}
