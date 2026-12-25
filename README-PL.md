# Lupo Streets — klient desktopowy

Projekt opakowuje grę HTML jako aplikację Electron dla Windows x64 i dodaje launcher z kontrolą aktualizacji.

## Struktura

- `game/index.html` — plik gry.
- `launcher.html` — ekran startowy PLAY / UPDATE.
- `src/main.js` i `src/preload.js` — aplikacja Electron i bezpieczna komunikacja.
- `.github/workflows/release.yml` — automatyczne budowanie instalatora po wypchnięciu taga `v*`.

## Budowanie lokalne

Wymagany Node.js LTS oraz Windows (dla instalatora Windows):

```powershell
npm install
npm run dist:win
```

Instalator pojawi się w katalogu `dist/`.

## Publikowanie wersji i aktualizacji

1. Zwiększ `version` w `package.json`, np. `1.0.0` → `1.0.1`.
2. Zacommituj zmiany.
3. Utwórz i wypchnij tag zgodny z wersją, np. `v1.0.1`.
4. GitHub Actions zbuduje instalator NSIS i opublikuje GitHub Release.

Konfiguracja repozytorium jest już ustawiona na `herskovitzzz/lupo-streets`. Workflow używa `GITHUB_TOKEN`, więc nie trzeba wklejać prywatnego tokenu do plików.

## Ważne

- To jest kod źródłowy, nie gotowy plik EXE.
- Automatyczne aktualizacje wymagają instalacji przez NSIS i opublikowanych GitHub Releases.
- Gra korzysta z zewnętrznych CDN (m.in. Three.js / PeerJS), więc część funkcji wymaga internetu.
- Multiplayer nadal korzysta z dotychczasowej infrastruktury PeerJS.
- Nie ma jeszcze podpisu code-signing ani własnej ikony aplikacji.
