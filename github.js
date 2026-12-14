// ===== Projekte: GitHub-API + D3-Diagramm + Caching =====
// Lädt die öffentlichen Repositories von GitHub, zählt die Sprachen
// über alle Repos zusammen, zeichnet sie mit D3 als Balkendiagramm
// und speichert das Ergebnis eine Stunde im localStorage.

(() => {
  const BENUTZER = "noellars";
  const CACHE_KEY = "github-daten-v1";
  const CACHE_DAUER = 60 * 60 * 1000; // 1 Stunde in Millisekunden

  const status = document.getElementById("projekte-status");
  const liste = document.getElementById("repo-liste");
  const diagramm = document.getElementById("sprachen-diagramm");
  const aktualisieren = document.getElementById("projekte-aktualisieren");

  if (!status || !liste || !diagramm) return; // Abschnitt fehlt auf der Seite

  let aktuelleDaten = null; // für das Neuzeichnen bei Grössenänderung

  // ---------- Cache (localStorage) ----------

  function cacheLesen(auchAbgelaufen = false) {
    try {
      const eintrag = JSON.parse(localStorage.getItem(CACHE_KEY));
      if (!eintrag) return null;
      const gueltig = Date.now() - eintrag.zeit < CACHE_DAUER;
      return gueltig || auchAbgelaufen ? eintrag : null;
    } catch {
      return null; // localStorage gesperrt oder Inhalt defekt
    }
  }

  function cacheSchreiben(daten) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(daten));
    } catch {
      // Speichern nicht möglich (z. B. privater Modus) – Seite funktioniert trotzdem
    }
  }

  // ---------- GitHub-API ----------

  async function holeJson(url) {
    const antwort = await fetch(url, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!antwort.ok) {
      throw new Error(`GitHub antwortet mit Status ${antwort.status}`);
    }
    return antwort.json();
  }

  async function ladeVonGitHub() {
    // 1. Alle öffentlichen Repositories, zuletzt bearbeitete zuerst
    const repos = await holeJson(
      `https://api.github.com/users/${BENUTZER}/repos?per_page=100&sort=pushed`
    );
    const eigeneRepos = repos.filter((repo) => !repo.fork);

    // 2. Sprachen pro Repo parallel laden (Bytes pro Sprache)
    const sprachenProRepo = await Promise.all(
      eigeneRepos.map((repo) => holeJson(repo.languages_url).catch(() => ({})))
    );

    // 3. Daten kombinieren: Bytes je Sprache über alle Repos summieren
    const sprachen = {};
    sprachenProRepo.forEach((eintrag) => {
      for (const [name, bytes] of Object.entries(eintrag)) {
        sprachen[name] = (sprachen[name] || 0) + bytes;
      }
    });

    return {
      zeit: Date.now(),
      sprachen,
      repos: eigeneRepos.map((repo) => ({
        name: repo.name,
        beschreibung: repo.description,
        sprache: repo.language,
        url: repo.html_url,
        aktualisiert: repo.pushed_at,
      })),
    };
  }

  // ---------- Anzeige: Repo-Karten ----------

  function relativesDatum(datum) {
    const tage = Math.floor((Date.now() - new Date(datum)) / 86400000);
    if (tage < 1) return "heute";
    if (tage === 1) return "gestern";
    if (tage < 30) return `vor ${tage} Tagen`;
    return `am ${new Date(datum).toLocaleDateString("de-CH")}`;
  }

  function zeigeRepos(repos) {
    liste.replaceChildren();

    repos.forEach((repo) => {
      // Elemente mit textContent statt innerHTML: sicher gegen fremdes HTML
      const karte = document.createElement("article");
      karte.className = "repo-karte";

      const titel = document.createElement("h3");
      const link = document.createElement("a");
      link.href = repo.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = repo.name;
      titel.append(link);

      const text = document.createElement("p");
      text.textContent = repo.beschreibung || "Keine Beschreibung vorhanden.";

      const meta = document.createElement("p");
      meta.className = "repo-meta";
      meta.textContent = `${repo.sprache || "Ohne Sprache"} · aktualisiert ${relativesDatum(repo.aktualisiert)}`;

      karte.append(titel, text, meta);
      liste.append(karte);
    });
  }

  // ---------- Anzeige: D3-Balkendiagramm ----------

  function zeichneDiagramm(sprachen) {
    diagramm.replaceChildren();

    if (typeof d3 === "undefined") {
      diagramm.textContent = "Das Diagramm konnte nicht geladen werden.";
      return;
    }

    const gesamt = d3.sum(Object.values(sprachen));
    if (!gesamt) {
      diagramm.textContent = "Noch keine Sprachdaten vorhanden.";
      return;
    }

    // Anteile in Prozent, grösste zuerst, maximal 6 Sprachen
    const daten = Object.entries(sprachen)
      .map(([name, bytes]) => ({ name, anteil: (bytes / gesamt) * 100 }))
      .sort((a, b) => b.anteil - a.anteil)
      .slice(0, 6);

    const breite = diagramm.clientWidth || 600;
    const zeilenHoehe = 40;
    const rand = { oben: 4, rechts: 48, unten: 4, links: 96 };
    const hoehe = daten.length * zeilenHoehe + rand.oben + rand.unten;

    const x = d3
      .scaleLinear()
      .domain([0, d3.max(daten, (d) => d.anteil)])
      .range([0, Math.max(breite - rand.links - rand.rechts, 50)]);

    const y = d3
      .scaleBand()
      .domain(daten.map((d) => d.name))
      .range([rand.oben, hoehe - rand.unten])
      .padding(0.3);

    const svg = d3
      .select(diagramm)
      .append("svg")
      .attr("width", breite)
      .attr("height", hoehe)
      .attr("role", "img")
      .attr(
        "aria-label",
        "Anteil der Programmiersprachen: " +
          daten.map((d) => `${d.name} ${Math.round(d.anteil)} Prozent`).join(", ")
      );

    // Sprachnamen links
    svg
      .append("g")
      .selectAll("text")
      .data(daten)
      .join("text")
      .attr("class", "diagramm-label")
      .attr("x", rand.links - 10)
      .attr("y", (d) => y(d.name) + y.bandwidth() / 2)
      .attr("text-anchor", "end")
      .attr("dominant-baseline", "middle")
      .text((d) => d.name);

    // Balken, wachsen beim Laden von links nach rechts
    const balken = svg
      .append("g")
      .selectAll("rect")
      .data(daten)
      .join("rect")
      .attr("class", "diagramm-balken")
      .attr("x", rand.links)
      .attr("y", (d) => y(d.name))
      .attr("height", y.bandwidth())
      .attr("rx", 4)
      .attr("width", 0);

    // Tooltip beim Darüberfahren
    balken.append("title").text((d) => `${d.name}: ${d.anteil.toFixed(1)} %`);

    balken
      .transition()
      .duration(800)
      .delay((d, i) => i * 100)
      .attr("width", (d) => x(d.anteil));

    // Prozentwerte rechts neben den Balken
    svg
      .append("g")
      .selectAll("text")
      .data(daten)
      .join("text")
      .attr("class", "diagramm-wert")
      .attr("x", (d) => rand.links + x(d.anteil) + 8)
      .attr("y", (d) => y(d.name) + y.bandwidth() / 2)
      .attr("dominant-baseline", "middle")
      .text((d) => `${Math.round(d.anteil)} %`);
  }

  // ---------- Ablauf ----------

  function anzeigen(daten, ausCache) {
    aktuelleDaten = daten;
    zeigeRepos(daten.repos);
    zeichneDiagramm(daten.sprachen);

    const uhrzeit = new Date(daten.zeit).toLocaleTimeString("de-CH", {
      hour: "2-digit",
      minute: "2-digit",
    });
    status.textContent =
      `${daten.repos.length} ${daten.repos.length === 1 ? "Repository" : "Repositories"} · Stand ${uhrzeit} Uhr` +
      (ausCache ? " (aus dem Cache)" : "");
  }

  async function start(neuLaden = false) {
    const cache = neuLaden ? null : cacheLesen();
    if (cache) {
      anzeigen(cache, true);
      return;
    }

    status.textContent = "Lade Projekte von GitHub …";
    if (aktualisieren) aktualisieren.disabled = true;

    try {
      const daten = await ladeVonGitHub();
      cacheSchreiben(daten);
      anzeigen(daten, false);
    } catch (fehler) {
      console.error(fehler);
      const alterCache = cacheLesen(true);
      if (alterCache) {
        anzeigen(alterCache, true);
        status.textContent += " – GitHub ist gerade nicht erreichbar, ältere Daten werden angezeigt.";
      } else {
        status.textContent =
          "Die Projekte konnten gerade nicht geladen werden. Alle Repositories findest du auf meinem GitHub-Profil.";
      }
    } finally {
      if (aktualisieren) aktualisieren.disabled = false;
    }
  }

  // Diagramm bei Grössenänderung neu zeichnen (verzögert, damit es nicht ständig neu rechnet)
  let timer;
  window.addEventListener("resize", () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (aktuelleDaten) zeichneDiagramm(aktuelleDaten.sprachen);
    }, 200);
  });

  if (aktualisieren) {
    aktualisieren.addEventListener("click", () => start(true));
  }

  start();
})()