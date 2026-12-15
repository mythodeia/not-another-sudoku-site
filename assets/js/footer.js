// The site footer, shared by every page.
// Edit it here and every page that has <nas-footer></nas-footer> picks up the change.
//
// Links are relative to the site root, where all pages live. Email links marked
// data-email get their address from config.js, and data-year is filled in with the
// current year, both by site.js, which runs after this file.

const NAS_FOOTER = `
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <a class="brand" href="index.html"><img src="assets/img/app-icon-256.png" alt="" width="32" height="32"><span class="brand-name">Not Another <b>Sudoku</b></span></a>
          <p>Sudoku with a twist, for iPhone, iPad and iPhone Duo.</p>
        </div>
        <nav class="footer-cols" aria-label="Footer">
          <div>
            <strong>Play</strong>
            <a href="index.html#boards">Board sizes</a>
            <a href="index.html#modes">Game modes</a>
            <a href="index.html#daily">Daily Challenge</a>
            <a href="index.html#together">Race &amp; Co-op</a>
          </div>
          <div>
            <strong>Help</strong>
            <a href="support.html">Support</a>
            <a href="support.html#faq">FAQ</a>
            <a href="support.html#report">Report a problem</a>
            <a data-email data-email-keep-label data-email-subject="Not Another Sudoku" href="support.html">Contact</a>
          </div>
          <div>
            <strong>Legal</strong>
            <a href="privacy.html">Privacy Policy</a>
            <a href="privacy.html#rights">Your rights</a>
          </div>
        </nav>
      </div>
      <div class="footer-base">
        <p>© <span data-year>2026</span> Konstantinos Koronellos. All rights reserved.</p>
        <p class="footer-note">Apple, iPhone, iPad, iCloud, Game Center and App Store are trademarks of Apple Inc., registered in the U.S. and other countries. Not Another Sudoku is not affiliated with or endorsed by Apple Inc.</p>
      </div>
    </div>
  </footer>
`;

customElements.define(
  "nas-footer",
  class extends HTMLElement {
    connectedCallback() {
      this.innerHTML = NAS_FOOTER;
    }
  }
);
