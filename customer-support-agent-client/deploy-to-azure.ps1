# Azure Static Web Apps Deployment Script
param(
    [string]$DeploymentToken = "7f1b94573054f100ff63e50093989fe2dd52ed730413fd3b73b01e153116caef03-d209e743-5a0b-48e4-b6b4-96de9416f130Bf311805be11d18f"
)

Write-Host "Starting deployment to Azure Static Web Apps..." -ForegroundColor Green

# Set paths
$projectRoot = "c:\Projects\AgentApp\customer-support-agent-client"
$distPath = "$projectRoot\dist\customer-support-agent-client\browser"

# Check if build exists
if (-not (Test-Path $distPath)) {
    Write-Host "Build not found. Running npm build..." -ForegroundColor Yellow
    Set-Location $projectRoot
    npm run build
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Build failed!" -ForegroundColor Red
        exit 1
    }
}

# Navigate to dist folder
Set-Location $distPath
Write-Host "Deploying from: $distPath" -ForegroundColor Cyan

# Try deployment with different flags
Write-Host "Attempting deployment..." -ForegroundColor Yellow

# Method 1: Simple deploy
$env:SWA_CLI_DEPLOYMENT_TOKEN = $DeploymentToken
swa deploy . --env production --no-use-keychain

if ($LASTEXITCODE -eq 0) {
    Write-Host "`nDeployment successful!" -ForegroundColor Green
    Write-Host "Your app should be available at: https://zealous-rock-05be1d10f3.azurestaticapps.net" -ForegroundColor Cyan
} else {
    Write-Host "`nDeployment encountered issues. Check the output above." -ForegroundColor Red
}
