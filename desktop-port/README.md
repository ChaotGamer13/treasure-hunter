# Treasure Hunter — Desktop Port

Eigenständige, komplett offline lauffähige Desktop-Version von **Treasure Hunter** (*Schatzmeister*), basierend auf dem bestehenden Phaser-3-Spiel aus [`../web-port/`](../web-port/) und verpackt mit **Electron**.

## Features

- **100 % Offline:** Alle Skripte (inkl. Phaser 3), Sprites und Sounds liegen lokal in `app/`. Externe HTTP/HTTPS-Anfragen und Popups werden im Electron-Main-Prozess blockiert.
- **Natives Desktop-Fenster:** Startet ohne Browser-Menüleiste (`1280x800`, Mindestgröße `960x600`, dunkler Hintergrund `#0b0e14` gegen weißes Aufblitzen) mit Schatztruhen-Icon.
- **Echtes Desktop-Fullscreen:** Sowohl `F11` als auch der Fullscreen-Button im Spielmenü (Startbildschirm & Einstellungen) steuern direkt das native Electron-Fenster (`win.setFullScreen`).
- **Sicherheits-Best-Practices:** `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, strikte Offline-CSP und Navigation-Lock auf das lokale `app/`-Verzeichnis.
- **Sauberer Sync mit `web-port/`:** Änderungen im Web-Port lassen sich jederzeit per `npm run sync` übernehmen, ohne `web-port/` zu verändern.

## Voraussetzungen

- [Node.js](https://nodejs.org/) (LTS, inkl. `npm`)

## Entwicklung & Start

```bash
cd desktop-port
npm install
npm start
```

### Änderungen aus `web-port/` übernehmen

Wenn im Ordner `web-port/` Code oder Assets angepasst wurden:

```bash
npm run sync
```

Das Script kopiert `index.html`, `css/`, `js/`, `lib/` und `assets/` aus `../web-port/` nach `app/` und bindet dort automatisch die Desktop-Fullscreen-Bridge (`desktop-bridge.js`) sowie die Offline-CSP ein.

## Packaging (Windows / Linux / macOS)

Vor jedem Build wird automatisch `npm run sync` (`prebuild`) ausgeführt. Die fertigen Pakete landen in `dist/`.

```bash
# Build für das aktuelle Betriebssystem
npm run build

# Zielspezifische Builds
npm run build:win     # Windows Installer (NSIS .exe) & Portable .exe
npm run build:linux   # Linux AppImage
npm run build:mac     # macOS .dmg
```

## Desktop-Tastenkürzel

| Taste | Funktion |
| :--- | :--- |
| `F11` | Vollbild umschalten (alternativ über das Auflösungs-Icon im Menü) |
| `M` | Musik & Soundeffekte stummschalten |
| `Esc` | Einstellungen öffnen / zurück ins Startmenü |
| `Strg + Q` / `Alt + F4` | App beenden |

## Projektstruktur

```text
desktop-port/
├── package.json        # Scripts (start, sync, build) & electron-builder-Konfiguration
├── main.js             # Electron Main-Prozess (Fenster, Offline-Security, Fullscreen-IPC)
├── preload.js          # Isolierte ContextBridge-Schnittstelle (sandbox: true)
├── desktop-bridge.js   # Verknüpft Phaser-Fullscreen-Buttons mit Electron-Fullscreen
├── scripts/
│   └── sync.js         # Synchronisiert ../web-port/ sauber nach ./app/
├── build/
│   └── icon.png        # 512x512 App-Icon (erstellt aus assets/images/chest_full.png)
├── app/                # Lokale Spieldateien (aus web-port/ synchronisiert)
└── README.md
```
