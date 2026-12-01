# Horizon Offline Launcher

**A sleek, offline-first Minecraft launcher inspired by [Horizon Offline Launcher](https://github.com/gerdaroot/Horizon-Offline-launcher) — plays without a Microsoft account and lets you pick your own jar.**

[![Download Latest Release](https://img.shields.io/badge/Download-Latest%20Release-10B981?style=for-the-badge&logo=github&logoColor=white)](https://github.com/tojikhan1235-cmd/depop-automation/releases/latest)
[![Download for Windows](https://img.shields.io/badge/Download%20for%20Windows-ZIP-6C4AE0?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/tojikhan1235-cmd/depop-automation/releases/latest/download/Horizon-Offline-Launcher-Windows.zip)
[![Download Source](https://img.shields.io/badge/Download-Source%20ZIP-2A2470?style=for-the-badge&logo=files&logoColor=white)](https://github.com/tojikhan1235-cmd/depop-automation/archive/refs/heads/main.zip)

![Minecraft Java 26.3](https://img.shields.io/badge/Minecraft-Java%2026.3-5D9C3F)
![Windows | Linux | macOS](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-2A2470)
![MIT License](https://img.shields.io/badge/license-MIT-3B2F7E)

---

## Features

- **No Microsoft account required** — Launches completely offline under your chosen username with a deterministic Minecraft v3 offline UUID (`OfflinePlayer:<name>`).
- **Custom Skin & Cape PNGs** — Upload your own skin PNG (Classic or Slim arms) and cape PNG in **Settings → Account & Skin**.
- **Custom Jar Picker & Auto-Detection** — Press **Choose jar…** to pick any `26.3.jar` from anywhere, or **Auto-detect** to scan Official, TLauncher, Prism, MultiMC, Modrinth, AstralRinth, ATLauncher, GDLauncher, Dawn, and SKLauncher directories.
- **One-Click Resource Preparation** — Verify client jar SHA-256 checksums and prepare textures & sounds with live progress.
- **Instances, Mods, Resource Packs & Shaders** — Create isolated instances with custom RAM/JVM flags, toggle or import `.jar`/`.zip` add-ons.
- **Offline Servers & Friends** — Manage `online-mode=false` servers, generate/join friend invite codes, and toggle LAN broadcast.
- **Live Game Console** — Real-time stdout/stderr log streaming via SSE with instant Start/Stop controls.
- **Bilingual UI** — Built-in English (`EN`) and Russian (`RU`) interface toggle.

## Install & Run

### Option 1: Download from the buttons above
1. Click **Download for Windows** (or **Download Source ZIP**) above and extract the archive.
2. Open a terminal in the extracted folder and run:
   - **Windows (PowerShell):** `.\install.ps1` then `npm start`
   - **Linux / macOS:** `./install.sh` then `npm start`
3. Open `http://localhost:3001` in your browser.

### Option 2: Development Mode
```bash
npm install
npm run dev
```

- Frontend UI: `http://localhost:5173`
- Backend API: `http://localhost:3001`

> Unofficial. Not affiliated with Mojang, Microsoft, or the Horizon authors. No copyrighted Minecraft files are included — bring your own Minecraft client jar.
