# Script para reiniciar backend e frontend do IDAL

Write-Host "🔄 Reiniciando serviços do IDAL..." -ForegroundColor Cyan

# Parar processos existentes
Write-Host "`n⏹️  Parando processos existentes..." -ForegroundColor Yellow

# Parar processos uvicorn (backend)
$uvicornProcesses = Get-Process | Where-Object { 
    $_.CommandLine -like "*uvicorn*" -or 
    ($_.ProcessName -eq "python" -and (Get-WmiObject Win32_Process -Filter "ProcessId = $($_.Id)").CommandLine -like "*uvicorn*")
} -ErrorAction SilentlyContinue

if ($uvicornProcesses) {
    $uvicornProcesses | ForEach-Object {
        Write-Host "Parando processo uvicorn (PID: $($_.Id))..." -ForegroundColor Gray
        Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue
    }
}

# Parar processos Next.js (frontend) na porta 3000
$nextProcesses = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue | 
    Select-Object -ExpandProperty OwningProcess -Unique

if ($nextProcesses) {
    $nextProcesses | ForEach-Object {
        $proc = Get-Process -Id $_ -ErrorAction SilentlyContinue
        if ($proc) {
            Write-Host "Parando processo Next.js (PID: $($_.Id))..." -ForegroundColor Gray
            Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue
        }
    }
}

# Aguardar um momento para garantir que os processos foram encerrados
Start-Sleep -Seconds 2

# Reiniciar Backend
Write-Host "`n🚀 Iniciando Backend (FastAPI/Uvicorn)..." -ForegroundColor Green
$backendPath = Join-Path $PSScriptRoot "backend"
Set-Location $backendPath

# Tentar usar py launcher primeiro, depois python
$pythonCmd = if (Get-Command py -ErrorAction SilentlyContinue) { "py" } else { "python" }

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backendPath'; $pythonCmd -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000" -WindowStyle Normal
Set-Location $PSScriptRoot

# Aguardar um momento antes de iniciar o frontend
Start-Sleep -Seconds 3

# Reiniciar Frontend
Write-Host "`n🚀 Iniciando Frontend (Next.js)..." -ForegroundColor Green
$frontendPath = Join-Path $PSScriptRoot "apps\web"
Set-Location $frontendPath
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$frontendPath'; npm run dev" -WindowStyle Normal
Set-Location $PSScriptRoot

Write-Host "`n✅ Serviços reiniciados!" -ForegroundColor Green
Write-Host "`n📝 Se o erro persistir, limpe o token do localStorage:" -ForegroundColor Yellow
Write-Host "   1. Abra o DevTools (F12)" -ForegroundColor Gray
Write-Host "   2. Vá em Application > Local Storage" -ForegroundColor Gray
Write-Host "   3. Remova a chave 'idal-auth'" -ForegroundColor Gray
Write-Host "   4. Faça login novamente" -ForegroundColor Gray
