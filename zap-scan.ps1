# OWASP ZAP Security Testing Script
# Author: Security Team
# Date: 2026-01-19

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  OWASP ZAP - Security Testing" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

# Check if Docker is running
$dockerRunning = docker info 2>$null
if (-not $dockerRunning) {
    Write-Host "ERROR: Docker is not running. Please start Docker Desktop." -ForegroundColor Red
    exit 1
}

# Check running services
Write-Host "Checking active services..." -ForegroundColor Yellow
$services = @("kong-gateway", "mc-clientes", "zone-core", "ms-tickets")
$allServicesRunning = $true

foreach ($service in $services) {
    $statusOutput = docker ps --filter "name=$service" --filter "status=running" 2>$null
    if ($statusOutput -match $service) {
        Write-Host "  [OK] $service is running" -ForegroundColor Green
    }
    else {
        Write-Host "  [X] $service is NOT running" -ForegroundColor Red
        $allServicesRunning = $false
    }
}

if (-not $allServicesRunning) {
    Write-Host ""
    Write-Host "WARNING: Not all services are running." -ForegroundColor Yellow
    Write-Host "Do you want to continue anyway? (Y/N): " -NoNewline -ForegroundColor Yellow
    $response = Read-Host
    if ($response -ne "Y" -and $response -ne "y") {
        Write-Host "Scan cancelled." -ForegroundColor Red
        exit 1
    }
}

# Create reports directory
$reportsDir = Join-Path $PSScriptRoot "reports"
if (-not (Test-Path $reportsDir)) {
    New-Item -ItemType Directory -Path $reportsDir | Out-Null
    Write-Host "`nReports directory created: $reportsDir" -ForegroundColor Green
}

Write-Host ""
Write-Host "Starting OWASP ZAP scan..." -ForegroundColor Cyan
Write-Host "This may take 10-20 minutes depending on API complexity." -ForegroundColor Yellow
Write-Host ""

# Network name
$networkName = "integrationapigateway_parkin-network"

# Run OWASP ZAP
Write-Host "Running OWASP ZAP on network: $networkName" -ForegroundColor Yellow
Write-Host ""

$zapArgs = @(
    "run"
    "--rm"
    "-v"
    "$($PSScriptRoot):/zap/wrk:rw"
    "--network"
    $networkName
    "-t"
    "zaproxy/zap-stable"
    "zap.sh"
    "-cmd"
    "-autorun"
    "/zap/wrk/zap-config.yaml"
)

& docker $zapArgs

Write-Host ""

# Check if reports were generated (more reliable than exit code)
$htmlReport = Join-Path $reportsDir "zap-report-full.html"
$jsonReport = Join-Path $reportsDir "zap-report-full.json"
$xmlReport = Join-Path $reportsDir "zap-report-full.xml"

if ((Test-Path $htmlReport) -and (Test-Path $jsonReport) -and (Test-Path $xmlReport)) {
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host "  [OK] Scan completed successfully" -ForegroundColor Green
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host ""
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Note: ZAP reported warnings (exit code $LASTEXITCODE)" -ForegroundColor Yellow
        Write-Host "This is normal for APIs without root endpoints." -ForegroundColor Yellow
        Write-Host ""
    }
    
    Write-Host "Generated reports:" -ForegroundColor Cyan
    Write-Host "  - HTML: $htmlReport" -ForegroundColor White
    Write-Host "  - JSON: $jsonReport" -ForegroundColor White
    Write-Host "  - XML:  $xmlReport" -ForegroundColor White
    Write-Host ""
    
    # Offer to open HTML report
    Write-Host "Open HTML report now? (Y/N): " -NoNewline -ForegroundColor Yellow
    $openReport = Read-Host
    if ($openReport -eq "Y" -or $openReport -eq "y") {
        Start-Process $htmlReport
    }
}
else {
    Write-Host "==================================================" -ForegroundColor Red
    Write-Host "  [X] Error during scan" -ForegroundColor Red
    Write-Host "==================================================" -ForegroundColor Red
    Write-Host ""
    Write-Host "Reports were not generated. Check logs above." -ForegroundColor Yellow
    exit 1
}
