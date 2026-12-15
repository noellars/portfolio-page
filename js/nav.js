// ===== Navigation & allgemeine Seitenfunktionen =====
// - aktuelles Jahr im Footer
// - mobiles Menü öffnen und schliessen (inkl. Escape-Taste)
// - aktiven Menüpunkt beim Scrollen hervorheben

(() => {
  // ---------- Jahr im Footer ----------

  function setzeJahr() {
    const jahr = document.getElementById("jahr");
    if (jahr) jahr.textContent = new Date().getFullYear();
  }

  // ---------- Mobiles Menü ----------

  function initMobilesMenue() {
    const toggle = document.querySelector(".nav-toggle");
    const menue = document.getElementById("hauptmenue");
    if (!toggle || !menue) return;

    function setzeOffen(offen) {
      menue.classList.toggle("offen", offen);
      toggle.setAttribute("aria-expanded", String(offen));
    }

    // Button öffnet bzw. schliesst das Menü
    toggle.addEventListener("click", () => {
      const istOffen = toggle.getAttribute("aria-expanded") === "true";
      setzeOffen(!istOffen);
    });

    // Klick auf einen Menüpunkt schliesst das Menü
    menue.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setzeOffen(false));
    });

    // Escape-Taste schliesst das Menü und setzt den Fokus zurück auf den Button
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menue.classList.contains("offen")) {
        setzeOffen(false);
        toggle.focus();
      }
    });
  }

  // ---------- Aktiver Menüpunkt beim Scrollen ----------

  function initAktiverMenuepunkt() {
    const links = document.querySelectorAll("#hauptmenue a");
    const abschnitte = document.querySelectorAll("main section[id]");
    if (!links.length || !("IntersectionObserver" in window)) return;

    const beobachter = new IntersectionObserver(
      (eintraege) => {
        eintraege.forEach((eintrag) => {
          if (!eintrag.isIntersecting) return;
          links.forEach((link) => {
            link.classList.toggle(
              "aktiv",
              link.getAttribute("href") === `#${eintrag.target.id}`
            );
          });
        });
      },
      // Abschnitt gilt als aktiv, wenn er im mittleren Bereich des Fensters ist
      { rootMargin: "-40% 0px -55% 0px" }
    );

    abschnitte.forEach((abschnitt) => beobachter.observe(abschnitt));
  }

  // ---------- Start ----------

  setzeJahr();
  initMobilesMenue();
  initAktiverMenuepunkt();
})();