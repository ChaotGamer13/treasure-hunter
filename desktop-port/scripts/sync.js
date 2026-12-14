'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT_DIR = path.resolve(__dirname, '..');
const SOURCE_DIR = path.resolve(ROOT_DIR, '..', 'web-port');
const TARGET_DIR = path.join(ROOT_DIR, 'app');
const BRIDGE_SRC = path.join(ROOT_DIR, 'desktop-bridge.js');

const SYNC_ENTRIES = ['index.html', 'css', 'js', 'lib', 'assets'];

const OFFLINE_CSP_META = [
  '  <meta http-equiv="Content-Security-Policy"',
  '        content="default-src \'self\'; script-src \'self\'; style-src \'self\' \'unsafe-inline\'; img-src \'self\' data: blob:; media-src \'self\' data: blob:; connect-src \'self\' data: blob:;" />'
].join('\n');

function syncWebPort() {
  if (!fs.existsSync(SOURCE_DIR)) {
    throw new Error(`Quellordner nicht gefunden: ${SOURCE_DIR}`);
  }

  fs.rmSync(TARGET_DIR, { recursive: true, force: true });
  fs.mkdirSync(TARGET_DIR, { recursive: true });

  for (const entry of SYNC_ENTRIES) {
    const srcPath = path.join(SOURCE_DIR, entry);
    const dstPath = path.join(TARGET_DIR, entry);
    if (!fs.existsSync(srcPath)) {
      throw new Error(`Erwarteter Eintrag fehlt in web-port/: ${entry}`);
    }
    fs.cpSync(srcPath, dstPath, { recursive: true });
  }

  if (fs.existsSync(BRIDGE_SRC)) {
    fs.copyFileSync(BRIDGE_SRC, path.join(TARGET_DIR, 'desktop-bridge.js'));
  }

  patchDesktopIndexHtml(path.join(TARGET_DIR, 'index.html'));
  console.log(`[sync] web-port/ erfolgreich nach desktop-port/app/ synchronisiert.`);
}

function patchDesktopIndexHtml(indexPath) {
  let html = fs.readFileSync(indexPath, 'utf8');

  if (!html.includes('Content-Security-Policy')) {
    html = html.replace(
      /(<meta\s+charset="UTF-8"\s*\/?>)/i,
      `$1\n${OFFLINE_CSP_META}`
    );
  }

  if (!html.includes('desktop-bridge.js')) {
    html = html.replace(
      /(<script\s+src="lib\/phaser\.min\.js"><\/script>)/i,
      '$1\n  <script src="desktop-bridge.js"></script>'
    );
  }

  fs.writeFileSync(indexPath, html, 'utf8');
}

try {
  syncWebPort();
} catch (err) {
  console.error('[sync] Fehler:', err.message);
  process.exit(1);
}
