$ErrorActionPreference = "Stop"
Write-Host "Installing Horizon Offline Launcher..."
npm install
npm run build
Write-Host "Done! Run 'npm start' to launch Horizon Offline Launcher."
