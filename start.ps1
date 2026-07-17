Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  ONGWAAEH ACADEMY - School Management System" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# Seed database
Write-Host "[1/3] Seeding database..." -ForegroundColor Yellow
Set-Location "backend"
node seed.js
Set-Location ".."

# Start backend
Write-Host ""
Write-Host "[2/3] Starting server on port 5000..." -ForegroundColor Yellow
$backendProcess = Start-Process -FilePath "node" -ArgumentList "index.js" -WorkingDirectory "backend" -PassThru -WindowStyle Minimized

# Start frontend
Write-Host ""
Write-Host "[3/3] Starting frontend on port 3000..." -ForegroundColor Yellow
Start-Sleep -Seconds 2
Start-Process -FilePath "cmd" -ArgumentList "/c npx vite" -WorkingDirectory "frontend"

Write-Host ""
Write-Host "============================================" -ForegroundColor Green
Write-Host "  Server:   http://localhost:5000" -ForegroundColor Green
Write-Host "  Frontend: http://localhost:3000" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Green
Write-Host ""
Write-Host "  Demo Login: admin / password123" -ForegroundColor White
Write-Host "============================================" -ForegroundColor Green
Write-Host ""
Write-Host "Press any key to stop servers..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

# Cleanup
Stop-Process -Id $backendProcess.Id -Force -ErrorAction SilentlyContinue
Write-Host "Servers stopped." -ForegroundColor Yellow
