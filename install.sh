#!/usr/bin/env sh
set -eu

echo "Installing Horizon Offline Launcher..."
npm install
npm run build
echo "Done! Run 'npm start' to launch Horizon Offline Launcher."
