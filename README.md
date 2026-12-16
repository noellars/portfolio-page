# Portfolio – Noël Schneider

Persönliche Portfolio-Seite, entstanden als Einzelprojekt im Modul **Web Engineering** an der Berner Fachhochschule BFH.

**Live:** https://noellars.github.io/portfolio-page/

## Inhalt der Seite

- **Start:** Kurzvorstellung mit Porträt
- **Über mich:** Studium, Fähigkeiten und Sprachen
- **Schwerpunkte:** vier Themenfelder als Karten
- **Projekte:** live von GitHub geladen, mit Sprachdiagramm
- **Werdegang:** Ausbildung und Berufserfahrung als Timeline
- **Kontakt:** E-Mail, LinkedIn und GitHub

## Funktionen

### GitHub-API mit D3-Diagramm (`js/github.js`)
- Lädt die öffentlichen Repositories über die [GitHub REST API](https://docs.github.com/en/rest) und zeigt sie als Karten an.
- Lädt pro Repository die verwendeten Sprachen, summiert sie über alle Repos und stellt die Anteile mit **D3.js** als animiertes Balkendiagramm dar.
- **Caching:** Die Antwort wird eine Stunde im `localStorage` gespeichert. Ohne Anmeldung erlaubt GitHub nur 60 API-Anfragen pro Stunde. Mit dem Cache wird die API nicht bei jedem Seitenaufruf neu abgefragt.
- **Fehlerbehandlung:** Ist GitHub nicht erreichbar, werden ältere Daten aus dem Cache oder eine Hinweismeldung angezeigt.
- Das Diagramm passt sich bei Grössenänderung des Fensters neu an.
- Inhalte aus der API werden mit `textContent` eingefügt, nicht mit `innerHTML`.

### Dark Mode (`js/theme.js`)
- Übernimmt beim ersten Besuch die Systemeinstellung (`prefers-color-scheme`).
- Umschalter im Header. Die Wahl wird im `localStorage` gespeichert.
- Umgesetzt über CSS-Variablen: Im Dark Mode werden nur die Werte der Variablen ausgetauscht.

### Navigation (`js/nav.js`)
- Mobiles Menü, das sich per Button öffnet und schliesst, auch mit der Escape-Taste.
- Der aktive Menüpunkt wird beim Scrollen hervorgehoben (`IntersectionObserver`).
- Aktuelles Jahr im Footer.

## Responsivität

- Layout mit **CSS Grid** und **Flexbox**
- Media Query bei 768px: einspaltiger Hero, aufklappbares Menü
- Getestet bei 320, 375, 768, 1024 und 1440px

## Barrierefreiheit

- Semantisches HTML (`header`, `nav`, `main`, `section`, `article`, `address`, `footer`)
- Sprunglink «Zum Inhalt springen» für Tastaturnutzer
- ARIA-Attribute für Menü und Umschalter (`aria-expanded`, `aria-pressed`, `aria-live`)
- Sichtbarer Fokus und Berücksichtigung von `prefers-reduced-motion`

## Lighthouse

| | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| Desktop | 99 | 100 | 100 | 100 |
| Mobile | 89 | 100 | 100 | 100 |

## Technik

- HTML5, CSS3 (Custom Properties, Grid, Flexbox, Media Queries)
- JavaScript (ES6+, `fetch`, `async/await`, `localStorage`)
- [D3.js v7](https://d3js.org/) über CDN
- GitHub Pages für das Hosting

## Projektstruktur

```
portfolio-page/
├── index.html
├── CSS.css
├── README.md
├── Images/
│   ├── Favicon.png
│   └── Portrait.png
└── js/
    ├── nav.js      # Menü, aktiver Menüpunkt, Jahr
    ├── github.js   # GitHub-API, Caching, D3-Diagramm
    └── theme.js    # Dark Mode
```

## Lokal starten

1. Repository klonen: `git clone https://github.com/noellars/portfolio-page.git`
2. Ordner in VS Code öffnen.
3. `index.html` mit der Erweiterung **Live Server** starten.

## Autor

Noël Schneider · [GitHub](https://github.com/noellars)