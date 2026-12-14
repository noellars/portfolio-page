// ===== Dark Mode =====
// - übernimmt beim ersten Besuch die Systemeinstellung (hell/dunkel)
// - Umschalter im Header, Wahl wird im localStorage gespeichert
// - läuft im <head> ohne defer, damit die Seite nicht kurz hell aufblitzt

(() => {
  const SPEICHER_KEY = "farbschema";
  const root = document.documentElement;
  const systemDunkel = window.matchMedia("(prefers-color-scheme: dark)");

  function gespeichertesSchema() {
    try {
      return localStorage.getItem(SPEICHER_KEY);
    } catch {
      return null; // localStorage gesperrt (z. B. privater Modus)
    }
  }

  function schemaSpeichern(schema) {
    try {
      localStorage.setItem(SPEICHER_KEY, schema);
    } catch {
      // Speichern nicht möglich – Umschalten funktioniert trotzdem
    }
  }

  function anwenden(schema) {
    root.dataset.theme = schema;

    const button = document.querySelector(".theme-toggle");
    if (!button) return;

    const dunkel = schema === "dark";
    button.setAttribute("aria-pressed", String(dunkel));
    button.setAttribute(
      "aria-label",
      dunkel ? "Hellen Modus aktivieren" : "Dunklen Modus aktivieren"
    );
    button.textContent = dunkel ? "☀️" : "🌙";
  }

  // 1. Sofort anwenden, bevor die Seite gezeichnet wird
  anwenden(gespeichertesSchema() || (systemDunkel.matches ? "dark" : "light"));

  // 2. Sobald der Button existiert: beschriften und Klick verbinden
  document.addEventListener("DOMContentLoaded", () => {
    anwenden(root.dataset.theme);

    const button = document.querySelector(".theme-toggle");
    if (!button) return;

    button.addEventListener("click", () => {
      const neu = root.dataset.theme === "dark" ? "light" : "dark";
      anwenden(neu);
      schemaSpeichern(neu);
    });
  });

  // 3. Systemwechsel folgen, solange der Besucher nichts selbst gewählt hat
  systemDunkel.addEventListener("change", (event) => {
    if (!gespeichertesSchema()) anwenden(event.matches ? "dark" : "light");
  });
})();