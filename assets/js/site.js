// Shared behaviour for every page: theme, config links, header, menu, reveal, toasts.
(() => {
  const config = window.NAS_CONFIG || {};
  const root = document.documentElement;
  const storageKey = "nas-theme";
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Theme: follow the system until the visitor picks one, then remember it.
  const storedTheme = () => {
    try { return localStorage.getItem(storageKey); } catch { return null; }
  };
  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
      const next = theme === "dark" ? "light" : "dark";
      button.setAttribute("aria-label", `Switch to ${next} appearance`);
      button.setAttribute("title", `Switch to ${next} appearance`);
    });
  };
  applyTheme(storedTheme() || (systemDark.matches ? "dark" : "light"));
  systemDark.addEventListener("change", (event) => {
    if (!storedTheme()) applyTheme(event.matches ? "dark" : "light");
  });
  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      root.classList.add("theme-transition");
      applyTheme(next);
      try { localStorage.setItem(storageKey, next); } catch {}
      window.setTimeout(() => root.classList.remove("theme-transition"), 450);
    });
  });

  // Support email, from config.js.
  if (config.supportEmail) {
    document.querySelectorAll("[data-email]").forEach((link) => {
      const subject = link.dataset.emailSubject;
      link.href = `mailto:${config.supportEmail}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;
      if (!link.hasAttribute("data-email-keep-label")) link.textContent = config.supportEmail;
    });
  }

  // App Store links, from config.js.
  document.querySelectorAll("[data-app-store]").forEach((link) => {
    const label = link.querySelector("[data-app-store-label]");
    if (config.appStoreLive && config.appStoreURL) {
      link.href = config.appStoreURL;
      link.removeAttribute("aria-disabled");
      if (label) label.textContent = label.dataset.liveLabel || "Download on the App Store";
    } else {
      link.removeAttribute("href");
      link.setAttribute("aria-disabled", "true");
      if (label) label.textContent = label.dataset.soonLabel || "Coming soon to the App Store";
    }
  });
  document.querySelectorAll("[data-qr-caption]").forEach((node) => {
    node.textContent = config.appStoreLive ? "Point your iPhone camera here" : "Scan to find it on the App Store at launch";
  });

  document.querySelectorAll("[data-year]").forEach((node) => {
    node.textContent = new Date().getFullYear();
  });

  // Mobile menu.
  const header = document.querySelector(".site-header");
  const menuButton = document.querySelector("[data-menu-toggle]");
  if (menuButton && header) {
    const close = () => {
      header.classList.remove("menu-open");
      menuButton.setAttribute("aria-expanded", "false");
    };
    menuButton.addEventListener("click", () => {
      const open = header.classList.toggle("menu-open");
      menuButton.setAttribute("aria-expanded", String(open));
    });
    header.querySelectorAll(".site-nav a").forEach((link) => link.addEventListener("click", close));
    document.addEventListener("keydown", (event) => { if (event.key === "Escape") close(); });
    document.addEventListener("click", (event) => { if (!header.contains(event.target)) close(); });
  }

  // Reveal blocks as they scroll into view.
  const reveal = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !reducedMotion) {
    root.classList.add("can-reveal");
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
    );
    reveal.forEach((node) => observer.observe(node));
  }

  // Document pages: highlight the table-of-contents entry for the section in view.
  const tocLinks = document.querySelectorAll(".doc-toc a");
  // The current section is the last one whose heading has scrolled up to just
  // below the sticky header. A tapped entry stays highlighted while the page
  // scrolls to it, because short sections never reach the top on their own.
  if (tocLinks.length) {
    const items = [...tocLinks]
      .map((link) => ({ link, section: document.getElementById(link.getAttribute("href").slice(1)) }))
      .filter((item) => item.section);
    let pinned = null;
    let settleTimer = 0;
    let frame = 0;

    const setCurrent = (item) => {
      items.forEach(({ link }) => link.classList.toggle("is-current", link === item?.link));
    };
    const fromScroll = () => {
      frame = 0;
      if (pinned) return;
      const line = (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) + 24;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      let current = null;
      items.forEach((item) => { if (item.section.getBoundingClientRect().top <= line) current = item; });
      if (atBottom) current = items[items.length - 1];
      setCurrent(current);
    };

    window.addEventListener("scroll", () => {
      if (pinned) {
        // Release the pin once the jump has finished scrolling.
        clearTimeout(settleTimer);
        settleTimer = setTimeout(() => { pinned = null; }, 160);
        return;
      }
      if (!frame) frame = requestAnimationFrame(fromScroll);
    }, { passive: true });

    items.forEach((item) => {
      item.link.addEventListener("click", () => {
        pinned = item;
        setCurrent(item);
        clearTimeout(settleTimer);
        settleTimer = setTimeout(() => { pinned = null; }, 1200); // in case the page doesn't need to scroll
      });
    });

    const fromHash = items.find((item) => `#${item.section.id}` === location.hash);
    if (fromHash) {
      pinned = fromHash;
      setCurrent(fromHash);
      settleTimer = setTimeout(() => { pinned = null; }, 600);
    } else {
      fromScroll();
    }
  }

  // A small toast, shared by the pages.
  let toastTimer;
  window.nasToast = (message) => {
    let toast = document.querySelector(".toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "toast";
      toast.setAttribute("role", "status");
      document.body.appendChild(toast);
    }
    toast.innerHTML = `<svg aria-hidden="true"><use href="#i-check"/></svg><span></span>`;
    toast.querySelector("span").textContent = message;
    toast.classList.add("is-shown");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-shown"), 2200);
  };

  // Copy the support address.
  document.querySelectorAll("[data-copy-email]").forEach((button) => {
    button.addEventListener("click", async () => {
      const email = config.supportEmail || "";
      try {
        await navigator.clipboard.writeText(email);
        window.nasToast("Email address copied");
      } catch {
        window.prompt("Copy the address:", email);
      }
    });
  });
})();
