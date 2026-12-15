// Support page: the report builder and the FAQ search.
(() => {
  const config = window.NAS_CONFIG || {};

  // Report builder: turns the form into a ready-to-send email. Nothing leaves the
  // browser; the visitor's own mail app opens with the message filled in.
  const form = document.querySelector("[data-report]");
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const value = (name) => String(data.get(name) || "").trim();
      const topic = value("topic") || "Support";
      const lines = [
        `Topic: ${topic}`,
        value("where") ? `Where: ${value("where")}` : null,
        `Device: ${value("device") || "-"}`,
        `iOS/iPadOS: ${value("os") || "-"}`,
        `App version: ${value("version") || "-"}`,
        "",
        "What happened:",
        value("what") || "-",
      ];
      if (value("steps")) lines.push("", "Steps to reproduce:", value("steps"));
      lines.push("", "(Attach a screenshot or screen recording if you have one.)");
      const body = lines.filter((line) => line !== null).join("\n");
      const subject = `Not Another Sudoku: ${topic}`;
      window.location.href = `mailto:${config.supportEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }

  // FAQ: filter by text and category, and open matching answers while searching.
  const faq = document.querySelector("[data-faq]");
  if (faq) {
    const items = [...faq.querySelectorAll("details")];
    const search = document.querySelector("[data-faq-search]");
    const chips = [...document.querySelectorAll("[data-faq-chips] button")];
    const empty = document.querySelector("[data-faq-empty]");
    let category = "all";

    const apply = () => {
      const query = (search?.value || "").trim().toLowerCase();
      let shown = 0;
      items.forEach((item) => {
        const matchesCategory = category === "all" || item.dataset.cat === category;
        const matchesText = !query || item.textContent.toLowerCase().includes(query);
        const visible = matchesCategory && matchesText;
        item.hidden = !visible;
        if (visible) shown++;
        if (query && visible) item.open = true;
      });
      empty?.classList.toggle("is-shown", shown === 0);
    };

    search?.addEventListener("input", apply);
    chips.forEach((chip) => chip.addEventListener("click", () => {
      category = chip.dataset.cat;
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
      apply();
    }));

    // Open a question linked directly by its hash.
    if (location.hash === "#faq" && search) search.focus({ preventScroll: true });
  }
})();
