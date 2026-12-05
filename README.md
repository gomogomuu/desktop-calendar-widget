# Desktop Calendar Widget

A lightning-fast, offline-first desktop calendar and quick reminder widget built with Electron. Designed for zero input delay and absolute privacy.

## Features

- **No Bullshit, Just Quick Reminders:** Clean, distraction-free calendar grid with instant event adding and deleting.
- **100% Offline & Local:** No internet connection required, no telemetry, no cloud sync. Your data stays entirely on your machine.
- **Zero Input Delay:** Optimized asynchronous disk persistence with debounced writes ensures your typing is never blocked by I/O overhead.
- **Cross-Platform Tray Integration:** 
  - **macOS:** Native template tray icon with retina support (`@2x`) and dark/light mode adaptation.
  - **Windows/Linux:** Custom green taskbar tray icon with instant left-click toggle.
- **Data Persistence:** Events are safely stored in your OS user data directory (`~/Library/Application Support/desktop-calendar` on macOS, `%APPDATA%\desktop-calendar` on Windows), preventing data loss during app updates.
- **Startup Option:** Optional "Run at Login" checkbox directly controllable from the tray menu.

## Tech Stack

- **Runtime:** Electron (v43)
- **Frontend:** Plain HTML, CSS, and Vanilla JavaScript (No heavy framework bloat, direct DOM manipulation for maximum speed)
- **Storage:** Local JSON file via Node.js `fs` module

## Development Progress & Fixes

1. **Architecture & Performance:**
   - Retained native HTML/CSS parsing via Chromium for instant startup.
   - Replaced synchronous file writes (`fs.writeFileSync`) with background async debounced writes to eliminate typing lag.
   - Eliminated full calendar re-renders on event changes; uses targeted DOM class toggling.
2. **Compatibility & Bugs:**
   - Fixed UTC vs. Local date offset bug (`toISOString` replacement).
   - Downgraded Electron to v43 for macOS Monterey (12.x) compatibility (`_OBJC_CLASS_$_SMAppService` fix).
   - Implemented per-platform tray icons and window toggle behaviors.
   - Added robust login item options for Windows and macOS.

## Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/gomogomuu/desktop-calendar-widget.git
   cd desktop-calendar-widget
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the app:
   ```bash
   npm start
   ```
