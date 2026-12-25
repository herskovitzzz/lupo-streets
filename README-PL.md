# Lupo Streets — klient desktopowy

Projekt zamienia obecną grę HTML w aplikację desktopową Electron dla Windows i dodaje launcher z aktualizacjami.

## Co już jest przygotowane
- Gra uruchamiana jako aplikacja desktopowa, bez karty przeglądarki.
- Launcher sprawdza aktualizacje przy starcie.
- Gdy jest nowa wersja, zamiast `PLAY` pojawia się `UPDATE`.
- Pobieranie pokazuje postęp.
- Po pobraniu przycisk zmienia się na `ZAINSTALUJ I GRAJ`; klient instaluje aktualizację i uruchamia się ponownie.
- Gdy serwer aktualizacji jest niedostępny, można uruchomić grę offline.

## Ważne: jednorazowa konfiguracja publikacji aktualizacji

Automatyczne aktualizacje wymagają repozytorium GitHub i publikowania instalatorów jako GitHub Releases. Nie da się bezpiecznie skonfigurować tego za Ciebie bez dostępu do Twojego konta GitHub.

1. Utwórz prywatne lub publiczne repozytorium GitHub o nazwie `lupo-streets`.
2. W `package.json` dodaj konfigurację `build.publish` (przykład poniżej), wpisując swój login GitHub jako `owner`:

```json
"build": {
  "appId": "com.lupostreets.game",
  "asar": true,
  "directories": { "output": "dist" },
  "files": ["src/**/*", "game/**/*", "launcher.html", "package.json"],
  "win": { "target": [{ "target": "nsis", "arch": ["x64"] }] },
  "nsis": {
    "oneClick": false,
    "allowToChangeInstallationDirectory": true,
    "createDesktopShortcut": true,
    "createStartMenuShortcut": true
  },
  "publish": [{ "provider": "github", "owner": "TWOJ_LOGIN_GITHUB", "repo": "lupo-streets" }]
}
```

3. Wstaw tę sekcję jako pole najwyższego poziomu w `package.json`.
4. Zainstaluj Node.js LTS.
5. W terminalu, w folderze projektu, wykonaj:

```bash
npm install
npm run dist:win
```

Instalator znajdziesz w `dist/`.

## Jak wydać aktualizację później

1. Zmień pliki gry w `game/`.
2. Zwiększ `version` w `package.json`, np. `1.0.0` → `1.0.1`.
3. Zbuduj i opublikuj nowy release. Najprościej użyć GitHub Actions lub `electron-builder` z tokenem GitHub:

```bash
GH_TOKEN=TWÓJ_TOKEN_GITHUB npm run publish:win
```

Na Windows PowerShell:
```powershell
$env:GH_TOKEN="TWÓJ_TOKEN_GITHUB"
npm run publish:win
```

Każdy nowy release musi zawierać pliki aktualizatora wygenerowane przez electron-builder, w tym `latest.yml`. Klient pobiera metadane i instalator z GitHub Releases. W paczce jest też workflow GitHub Actions (`.github/workflows/release.yml`): po wypchnięciu taga `v1.0.1` GitHub automatycznie zbuduje i opublikuje instalator. Wersja w `package.json` musi być zgodna z tagiem.

## Ograniczenia i uwagi
- Ten projekt jest przygotowany jako kod źródłowy/build do Windows x64; nie jest jeszcze podpisany certyfikatem code-signing. Windows może wyświetlić ostrzeżenie SmartScreen.
- Automatyczne aktualizacje działają dla zainstalowanej aplikacji (instalator NSIS), nie dla wersji uruchamianej z ZIP/portable.
- Obecna gra korzysta z Three.js i PeerJS z CDN oraz z Google Fonts, więc do pełnego działania tych elementów potrzebny jest internet.
- Multiplayer w grze nadal korzysta z dotychczasowej infrastruktury PeerJS; ten pakiet nie tworzy własnych serwerów multiplayer.
- Nie podano jeszcze własnej ikony gry ani danych wydawcy — można je dodać przed pierwszym publicznym wydaniem.
