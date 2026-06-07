# Windows PowerShell setup script (use this instead of && chains in PowerShell 5.1)
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

Write-Host "Installing dependencies..."
npm run install:all

Write-Host "Setting up database..."
Set-Location server
npx prisma migrate dev --name init
npx prisma db seed
Set-Location ..

Write-Host ""
Write-Host "Setup complete! Start the app with:"
Write-Host "  npm run dev"
Write-Host ""
Write-Host "Then open http://localhost:5173"
Write-Host "Login: alice@ajaia.com / password123"
