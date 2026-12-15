// The site header, shared by every page.
// Edit it here and every page that has <nas-header page="…"></nas-header> picks up the change.
//
// The page attribute marks which menu link is highlighted:
//   page="home" (no link highlighted), page="support" or page="privacy".
// To add a menu item, add it to NAS_NAV below. Give it a `page` value if it has its own page.
//
// This file is loaded right after the <nas-header> tag, not deferred, so the header
// is drawn straight away. site.js wires up the buttons (theme, menu, App Store) afterwards.

const NAS_NAV = [
  { label: "Features", href: "index.html#boards" },
  { label: "Support", href: "support.html", page: "support" },
  { label: "Privacy", href: "privacy.html", page: "privacy" },
];

const nasHeader = (current) => `
  <header class="site-header">
    <div class="header-pill">
      <a class="brand" href="index.html" aria-label="Not Another Sudoku home">
        <img src="assets/img/app-icon-256.png" alt="" width="32" height="32">
        <span class="brand-name">Not Another <b>Sudoku</b></span>
      </a>
      <nav class="site-nav" aria-label="Main">
        ${NAS_NAV.map((item) => `<a href="${item.href}"${item.page && item.page === current ? ' aria-current="page"' : ""}>${item.label}</a>`).join("\n        ")}
      </nav>
      <div class="header-actions">
        <a class="button button-primary button-small" data-app-store href="#">
          <svg aria-hidden="true"><use href="#i-apple"/></svg>
          <span data-app-store-label data-live-label="Download" data-soon-label="Coming soon">Download</span>
        </a>
        <button class="icon-button theme-toggle" type="button" data-theme-toggle aria-label="Switch appearance">
          <svg class="icon-sun" aria-hidden="true"><use href="#i-sun"/></svg>
          <svg class="icon-moon" aria-hidden="true"><use href="#i-moon"/></svg>
        </button>
        <button class="icon-button menu-toggle" type="button" data-menu-toggle aria-expanded="false" aria-label="Menu">
          <svg aria-hidden="true"><use href="#i-menu"/></svg>
        </button>
      </div>
    </div>
  </header>
`;

customElements.define(
  "nas-header",
  class extends HTMLElement {
    connectedCallback() {
      this.innerHTML = nasHeader(this.getAttribute("page") || "home");
    }
  }
);
