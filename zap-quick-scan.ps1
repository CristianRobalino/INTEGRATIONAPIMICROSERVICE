# Script para escaneo rápido individual de cada microservicio
# Útil para pruebas rápidas o CI/CD

param(
    [Parameter(Mandatory=$false)]
    [ValidateSet("kong", "clientes", "zone", "tickets", "all")]
    [string]$Service = "all"
)

Write-Host "OWASP ZAP - Escaneo Rápido" -ForegroundColor Cyan
Write-Host ""

$reportsDir = Join-Path $PSScriptRoot "reports"
if (-not (Test-Path $reportsDir)) {
    New-Item -ItemType Directory -Path $reportsDir | Out-Null
}

function Run-ZapScan {
    param(
        [string]$Target,
        [string]$Name
    )
    
    Write-Host "Escaneando $Name..." -ForegroundColor Yellow
    
    docker run --rm `
        -v "$($PSScriptRoot):/zap/wrk:rw" `
        -t zaproxy/zap-stable `
        zap-baseline.py `
        -t $Target `
        -r "reports/zap-report-$Name.html" `
        -J "reports/zap-report-$Name.json" `
        -x "reports/zap-report-$Name.xml"
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  ✓ Completado: $Name" -ForegroundColor Green
    } else {
        Write-Host "  ✗ Error en: $Name" -ForegroundColor Red
    }
    Write-Host ""
}

# Escanear según el parámetro
switch ($Service) {
    "kong" {
        Run-ZapScan "http://host.docker.internal:9000" "kong-gateway"
    }
    "clientes" {
        Run-ZapScan "http://host.docker.internal:8081" "mc-clientes"
    }
    "zone" {
        Run-ZapScan "http://host.docker.internal:8080" "zone-core"
    }
    "tickets" {
        Run-ZapScan "http://host.docker.internal:4000" "ms-tickets"
    }
    "all" {
        Run-ZapScan "http://host.docker.internal:9000" "kong-gateway"
        Run-ZapScan "http://host.docker.internal:8081" "mc-clientes"
        Run-ZapScan "http://host.docker.internal:8080" "zone-core"
        Run-ZapScan "http://host.docker.internal:4000" "ms-tickets"
    }
}

Write-Host "==================================================" -ForegroundColor Green
Write-Host "Reportes disponibles en: $reportsDir" -ForegroundColor Green
Write-Host "==================================================" -ForegroundColor Green
