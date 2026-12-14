<div align="center">

# 🪙 Treasure Hunter

**A local multiplayer arcade game (2–4 players) — born as a 10th-grade Greenfoot school project and reborn for the browser and desktop.**

![License: MIT](https://img.shields.io/badge/Code%20License-MIT-e8c15a.svg?style=flat-square)
![Engine: Phaser 3](https://img.shields.io/badge/Web%20Port-Phaser%203-2c7be5.svg?style=flat-square)
![Desktop: Electron](https://img.shields.io/badge/Desktop%20Port-Electron-47848f.svg?style=flat-square)
![Original: Greenfoot](https://img.shields.io/badge/Original-Java%20%2F%20Greenfoot-4caf50.svg?style=flat-square)
![Players: 2-4 Local](https://img.shields.io/badge/Players-2%E2%80%934%20Local-ff7043.svg?style=flat-square)

</div>

---

## 📖 About the Project

**Treasure Hunter** (*Schatzkammer*) is a fast-paced local multiplayer chase game originally developed in **2019/2020** as a 10th-grade computer science project in **Greenfoot (Java)** together with [@Freddy0](https://github.com/Freddy-0), who also published the original version on his profile.

Years later, the project was ported to **HTML5 / Phaser 3** and packaged as a standalone **Electron Desktop App** (with the assistance of **Antigravity**) to make it playable directly in any modern web browser or offline on PC without requiring a Java runtime or Greenfoot installation.

---

## 🗂️ Repository Structure

This repository serves as an archive and multi-platform home for the game:

```text
treasure-hunter/
├── greenfoot-original/   # Original 2019/2020 Java / Greenfoot school project
├── web-port/             # Playable HTML5 / Phaser 3 browser port
└── desktop-port/         # Standalone Electron PC / Desktop version
```

---

## 🎮 Gameplay & Rules

Two opposing teams face off in a randomly generated chamber filled with obstacles and gold coins:

- **🧭 Adventurers (1–2 Players):** Collect **every coin** on the map to win. The treasure chest in the top-left corner fills up as you get closer to victory.
- **🛡️ Guards (1–2 Players):** Catch **all adventurers** before they can clear the chamber.

### Features of the Web & Desktop Ports
- **Dynamic Viewport & Responsive Grid:** Automatically adapts to any screen resolution with crisp pixel-art rendering for characters and tiles.
- **Guaranteed Reachability:** Uses Breadth-First Search (BFS) during map generation so every spawned coin is guaranteed to be reachable.
- **Standalone Offline Desktop Build:** Bundles Phaser 3 and all assets locally for zero-setup play on Windows (`desktop-port/`).
- **Fullscreen & Audio Controls:** Toggle fullscreen directly in the menu (or via `F11` on desktop) and mute/unmute audio anytime.

---

## ⌨️ Controls

All 2–4 players share a single keyboard:

| Role | Up | Left | Down | Right |
| :--- | :---: | :---: | :---: | :---: |
| **Player 1 — Adventurer 1** | `W` | `A` | `S` | `D` |
| **Player 2 — Guard 1** | `↑` | `←` | `↓` | `→` |
| **Player 3 — Adventurer 2** | `8` *(Num/Digit)* | `4` | `5` | `6` |
| **Player 4 — Guard 2** | `I` / `T` | `J` / `F` | `K` / `G` | `L` / `H` |

### Menu & Global Shortcuts
- `Enter` — Start game / proceed from welcome screen
- `2` / `3` / `4` — Select player count on the start screen
- `Esc` — Open settings / return to the start screen
- `M` — Mute / unmute background music and sound effects
- `F11` — Toggle native fullscreen *(Desktop Port)*

---

## 🚀 How to Run

### Desktop Port (`desktop-port/`)
**Option 1 — Download Pre-built Executable (Windows):**
1. Go to the [Releases](../../releases) page of this repository.
2. Download the portable `Treasure Hunter 1.0.0.exe` (no installation required) or the `Treasure Hunter Setup 1.0.0.exe` installer and run it.

**Option 2 — Run or Build from Source (requires [Node.js](https://nodejs.org/)):**
```bash
cd desktop-port
npm install

# Run directly in Electron
npm start

# Package standalone Windows executables into desktop-port/dist/
npm run build
```

### Web Port (`web-port/`)
Because browsers block local asset loading via `file://` (CORS), serve the `web-port/` directory with any local HTTP server:

```bash
# Using Python 3
cd web-port
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.  
*(Alternatively, use the VS Code **Live Server** extension or host it directly via **GitHub Pages**.)*

### Greenfoot Original (`greenfoot-original/`)
1. Install [Greenfoot](https://www.greenfoot.org/).
2. Open the `greenfoot-original/` folder in Greenfoot and press **Run**.

---

## 📜 License & Credits

This repository is a non-commercial archive and port of a 10th-grade school project (*Treasure Hunter*, originally created around 2019/2020 in Greenfoot together with [@Freddy0](https://github.com/Freddy-0)) and was later ported to the web and desktop with the assistance of Antigravity.

- **Source Code:** Licensed under the [MIT License](LICENSE).
- **Third-Party Frameworks & Runtimes:**
  - **Phaser 3:** Licensed under the MIT License (Photon Storm Ltd.).
  - **Electron & Chromium:** Bundled in compiled desktop releases under their respective open-source licenses (MIT / BSD / Chromium).
- **Third-Party Media Assets:** Excluded from the MIT License; all rights remain with their respective creators:
  - **Music & Sound Effects:** *"In Search of Adventures"* by Jam Morgan — Royalty free music and sound effects from [Fesliyan Studios](https://fesliyanstudios.com) (non-commercial use).
  - **Sand Texture:** *"Rippled sand texture ground surface beach"* by TextureX / [DeviantArt](https://deviantart.com) ([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)).
  - **UI Icons:** Resolution and settings icons by [Icons8](https://icons8.com).
  - **Fonts:** *JF Jungle Rock* by Jester Font Studio & decorative title font (Freeware / Personal Use).
  - **Sprites & Backgrounds:** Character sprites, treasure chests, jungle backdrop, and low-res textures sourced from free web and community archives during the original 2019/2020 development.

> **Copyright / Attribution Notice:** If you are the copyright holder of any asset used in this non-commercial educational project and would like proper attribution added or the asset removed, please open a [GitHub Issue](../../issues) and it will be addressed promptly.