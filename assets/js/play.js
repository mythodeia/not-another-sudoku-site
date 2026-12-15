// Homepage interactions: the mini puzzle, the page box, board sizes, Timed countdown,
// the Fog demo, the trophy shelf, medals, theme fan and the celebration effects.
(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const shuffle = (list) => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const formatTime = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  /* ───────────── Celebration effects ───────────── */

  const fx = (() => {
    const canvas = $("[data-fx]");
    if (!canvas) return { confetti() {}, sparkle() {}, finale() {} };
    const ctx = canvas.getContext("2d");
    const palette = ["#4f86ff", "#8f72ff", "#e15cff", "#35dcff", "#ff6a4a", "#f1c45d", "#ffffff"];
    const gold = ["#ffe08a", "#f1c45d", "#fff6d8", "#ffd0f0", "#c9b8ff"];
    let particles = [];
    let rockets = [];
    let running = false;
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const pick = (list) => list[Math.floor(Math.random() * list.length)];

    const burst = (x, y, count, colors, options = {}) => {
      const speed = options.speed || 6;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.2;
        const v = speed * (0.55 + Math.random() * 0.45);
        particles.push({
          kind: "spark",
          x, y,
          vx: Math.cos(angle) * v,
          vy: Math.sin(angle) * v,
          size: options.size || 2.2,
          color: pick(colors),
          life: 1,
          decay: options.decay || 0.012 + Math.random() * 0.01,
          twinkle: !!options.twinkle,
          gravity: options.gravity ?? 0.06,
        });
      }
    };

    const step = () => {
      ctx.clearRect(0, 0, width, height);

      rockets = rockets.filter((r) => {
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.12;
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = r.color;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.4, 0, Math.PI * 2);
        ctx.fill();
        particles.push({ kind: "spark", x: r.x, y: r.y, vx: (Math.random() - 0.5) * 0.6, vy: 1, size: 1.4, color: r.color, life: 0.7, decay: 0.04, gravity: 0 });
        if (r.vy >= -1.2) {
          burst(r.x, r.y, r.count, r.colors, { speed: r.speed, size: 2.4 });
          return false;
        }
        return true;
      });

      particles = particles.filter((p) => {
        if (p.kind === "confetti") {
          p.vy += 0.22;
          p.vx *= 0.985;
          p.vy *= 0.985;
          p.x += p.vx + Math.sin(p.wobble) * 0.6;
          p.y += p.vy;
          p.wobble += 0.12;
          p.rot += p.vr;
          p.life -= 0.004;
          ctx.globalCompositeOperation = "source-over";
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, Math.cos(p.wobble * 1.3));
          ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2));
          ctx.fillStyle = p.color;
          if (p.round) {
            ctx.beginPath();
            ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          }
          ctx.restore();
          return p.life > 0 && p.y < height + 40;
        }
        p.vy += p.gravity;
        p.vx *= 0.975;
        p.vy *= 0.975;
        p.x += p.vx;
        p.y += p.vy;
        p.life -= p.decay;
        const alpha = Math.max(0, p.life) * (p.twinkle ? 0.5 + Math.random() * 0.5 : 1);
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        if (p.twinkle && Math.random() > 0.7) {
          ctx.fillRect(p.x - p.size * 3, p.y - 0.5, p.size * 6, 1);
          ctx.fillRect(p.x - 0.5, p.y - p.size * 3, 1, p.size * 6);
        }
        ctx.globalAlpha = 1;
        return p.life > 0;
      });

      ctx.globalCompositeOperation = "source-over";
      if (particles.length || rockets.length) {
        requestAnimationFrame(step);
      } else {
        running = false;
        ctx.clearRect(0, 0, width, height);
        canvas.classList.remove("is-active");
      }
    };
    const run = () => {
      if (!running) {
        running = true;
        canvas.classList.add("is-active");
        requestAnimationFrame(step);
      }
    };

    const confetti = (origin) => {
      if (reducedMotion) return;
      const sources = origin
        ? [{ x: origin.x, y: origin.y, spread: Math.PI * 2, base: -Math.PI / 2, power: 9 }]
        : [
            { x: 0, y: height * 0.9, base: -Math.PI / 3.2, spread: 0.7, power: 17 },
            { x: width, y: height * 0.9, base: -Math.PI + Math.PI / 3.2, spread: 0.7, power: 17 },
          ];
      sources.forEach((s) => {
        const count = origin ? 90 : 110;
        for (let i = 0; i < count; i++) {
          const angle = s.base + (Math.random() - 0.5) * s.spread;
          const v = s.power * (0.45 + Math.random() * 0.55);
          particles.push({
            kind: "confetti",
            x: s.x, y: s.y,
            vx: Math.cos(angle) * v,
            vy: Math.sin(angle) * v,
            w: 6 + Math.random() * 6,
            h: 9 + Math.random() * 8,
            round: Math.random() > 0.8,
            rot: Math.random() * Math.PI,
            vr: (Math.random() - 0.5) * 0.3,
            wobble: Math.random() * 10,
            color: pick(palette),
            life: 1,
          });
        }
      });
      run();
    };

    const sparkle = () => {
      if (reducedMotion) return;
      for (let i = 0; i < 6; i++) {
        setTimeout(() => {
          burst(width * (0.2 + Math.random() * 0.6), height * (0.18 + Math.random() * 0.35), 64, gold, { speed: 4.5, twinkle: true, decay: 0.008, size: 1.8, gravity: 0.03 });
          run();
        }, i * 280);
      }
    };

    const launch = (x, colors, count = 80, speed = 6.5) => {
      rockets.push({ x, y: height + 10, vx: (Math.random() - 0.5) * 1.5, vy: -(11 + Math.random() * 4) * Math.min(1, height / 900 + 0.3), color: colors[0], colors, count, speed });
      run();
    };
    const finale = () => {
      if (reducedMotion) return;
      const sets = [palette.slice(0, 3), [palette[3], "#ffffff"], [palette[4], palette[5]], [palette[2], palette[1], "#ffffff"]];
      for (let i = 0; i < 12; i++) {
        setTimeout(() => launch(width * (0.12 + Math.random() * 0.76), pick(sets)), i * 210);
      }
      setTimeout(() => {
        [0.25, 0.5, 0.75].forEach((f, k) => setTimeout(() => launch(width * f, palette, 140, 9), k * 60));
      }, 2700);
    };

    return { confetti, sparkle, finale };
  })();

  $$("[data-celebrate]").forEach((button) => {
    button.addEventListener("click", () => {
      if (reducedMotion) {
        window.nasToast?.("Celebrations are paused while Reduce Motion is on");
        return;
      }
      fx[button.dataset.celebrate]?.();
    });
  });

  /* ───────────── Mini 4×4 puzzle ───────────── */

  const mini = $("[data-mini]");
  if (mini) {
    const boardEl = $("[data-mini-board]", mini);
    const statusEl = $("[data-mini-status]", mini);
    const timerEl = $("[data-mini-timer]", mini);
    const defaultStatus = statusEl.textContent;
    const rowOf = (i) => Math.floor(i / 4);
    const colOf = (i) => i % 4;
    const boxOf = (i) => Math.floor(rowOf(i) / 2) * 2 + Math.floor(colOf(i) / 2);
    const peers = (i) => [...Array(16).keys()].filter((j) => j !== i && (rowOf(j) === rowOf(i) || colOf(j) === colOf(i) || boxOf(j) === boxOf(i)));

    let solution = [];
    let values = [];
    let givens = [];
    let selected = -1;
    let seconds = 0;
    let timer = null;
    let solved = false;

    const makeSolution = () => {
      const base = [[1, 2, 3, 4], [3, 4, 1, 2], [2, 1, 4, 3], [4, 3, 2, 1]];
      const digits = shuffle([1, 2, 3, 4]);
      const bands = shuffle([0, 1]);
      const rows = bands.flatMap((b) => shuffle([b * 2, b * 2 + 1]));
      const stacks = shuffle([0, 1]);
      const cols = stacks.flatMap((s) => shuffle([s * 2, s * 2 + 1]));
      const transpose = Math.random() > 0.5;
      const grid = [];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const value = transpose ? base[cols[c]][rows[r]] : base[rows[r]][cols[c]];
          grid.push(digits[value - 1]);
        }
      }
      return grid;
    };
    const countSolutions = (grid, limit = 2) => {
      const i = grid.indexOf(0);
      if (i === -1) return 1;
      let count = 0;
      for (let d = 1; d <= 4 && count < limit; d++) {
        if (peers(i).every((j) => grid[j] !== d)) {
          grid[i] = d;
          count += countSolutions(grid, limit - count);
          grid[i] = 0;
        }
      }
      return count;
    };
    const makePuzzle = () => {
      solution = makeSolution();
      const puzzle = [...solution];
      let filled = 16;
      for (const i of shuffle([...Array(16).keys()])) {
        if (filled <= 6) break;
        const keep = puzzle[i];
        puzzle[i] = 0;
        if (countSolutions([...puzzle]) !== 1) puzzle[i] = keep;
        else filled--;
      }
      values = puzzle;
      givens = puzzle.map((v) => v !== 0);
    };

    const cells = [];
    for (let i = 0; i < 16; i++) {
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "mini-cell";
      cell.dataset.r = rowOf(i);
      cell.dataset.c = colOf(i);
      // Skip the spacer track between 2×2 boxes.
      cell.style.gridColumn = String(colOf(i) + (colOf(i) >= 2 ? 2 : 1));
      cell.style.gridRow = String(rowOf(i) + (rowOf(i) >= 2 ? 2 : 1));
      cell.style.setProperty("--i", i);
      cell.setAttribute("role", "gridcell");
      cell.addEventListener("click", () => select(i));
      boardEl.appendChild(cell);
      cells.push(cell);
    }

    const conflicts = () => {
      const bad = new Set();
      values.forEach((v, i) => {
        if (v && peers(i).some((j) => values[j] === v)) bad.add(i);
      });
      return bad;
    };

    const render = () => {
      const bad = conflicts();
      const selValue = selected >= 0 ? values[selected] : 0;
      const selPeers = selected >= 0 ? new Set(peers(selected)) : new Set();
      cells.forEach((cell, i) => {
        cell.textContent = values[i] || "";
        cell.classList.toggle("given", givens[i]);
        cell.classList.toggle("selected", i === selected);
        cell.classList.toggle("peer", selPeers.has(i));
        cell.classList.toggle("same", !!selValue && i !== selected && values[i] === selValue);
        cell.classList.toggle("conflict", !givens[i] && bad.has(i));
        cell.tabIndex = i === (selected >= 0 ? selected : 0) ? 0 : -1;
        cell.setAttribute("aria-label", `Row ${rowOf(i) + 1}, column ${colOf(i) + 1}, ${values[i] ? values[i] : "empty"}${givens[i] ? ", given" : ""}`);
        cell.setAttribute("aria-selected", String(i === selected));
      });
    };

    const startTimer = () => {
      if (timer || solved) return;
      timer = setInterval(() => {
        seconds++;
        timerEl.textContent = formatTime(seconds);
      }, 1000);
    };
    const stopTimer = () => {
      clearInterval(timer);
      timer = null;
    };

    const select = (i) => {
      selected = i;
      render();
      cells[i].focus({ preventScroll: true });
    };

    const enter = (digit) => {
      if (solved || selected < 0 || givens[selected]) return;
      startTimer();
      values[selected] = digit;
      render();
      if (digit) {
        cells[selected].classList.remove("pop");
        void cells[selected].offsetWidth;
        cells[selected].classList.add("pop");
      }
      const bad = conflicts();
      if (digit && bad.has(selected)) {
        statusEl.textContent = `That ${digit} clashes with another ${digit} in the same row, column or box.`;
      } else {
        statusEl.textContent = defaultStatus;
      }
      if (values.every((v, i) => v === solution[i])) win();
    };

    const win = () => {
      solved = true;
      stopTimer();
      selected = -1;
      render();
      boardEl.classList.add("solved");
      statusEl.textContent = `Solved in ${formatTime(seconds)}! Now imagine a 9×9.`;
      const rect = boardEl.getBoundingClientRect();
      fx.confetti({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
    };

    const newGame = () => {
      stopTimer();
      seconds = 0;
      solved = false;
      timerEl.textContent = "0:00";
      boardEl.classList.remove("solved");
      statusEl.textContent = defaultStatus;
      makePuzzle();
      selected = -1;
      render();
    };

    $$("[data-digit]", mini).forEach((button) => {
      button.addEventListener("click", () => {
        if (selected < 0) {
          const firstEmpty = values.findIndex((v, i) => !givens[i] && !v);
          if (firstEmpty >= 0) selected = firstEmpty;
        }
        enter(Number(button.dataset.digit));
      });
    });
    $("[data-mini-new]", mini).addEventListener("click", newGame);

    boardEl.addEventListener("keydown", (event) => {
      const i = selected >= 0 ? selected : 0;
      const moves = { ArrowUp: -4, ArrowDown: 4, ArrowLeft: -1, ArrowRight: 1 };
      if (moves[event.key] !== undefined) {
        event.preventDefault();
        let next = i + moves[event.key];
        if (event.key === "ArrowLeft" && colOf(i) === 0) next = i + 3;
        if (event.key === "ArrowRight" && colOf(i) === 3) next = i - 3;
        select((next + 16) % 16);
      } else if (/^[1-4]$/.test(event.key)) {
        if (selected < 0) selected = i;
        enter(Number(event.key));
      } else if (["Backspace", "Delete", "0"].includes(event.key)) {
        event.preventDefault();
        enter(0);
      }
    });

    newGame();
  }

  /* ───────────── Page box: 3×3 section map ───────────── */

  const pageBox = $("[data-page-box]");
  if (pageBox && "IntersectionObserver" in window) {
    const label = $("[data-page-box-label]", pageBox);
    const links = $$("a[data-cell]", pageBox);
    const sections = $$("[data-section]");
    const filled = new Set();
    let celebrated = false;
    const hero = $(".hero");

    const update = (current) => {
      links.forEach((link) => {
        const n = Number(link.dataset.cell);
        link.classList.toggle("is-filled", filled.has(n));
        link.classList.toggle("is-current", n === current);
        if (n === current) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
      const done = filled.size === 9;
      pageBox.classList.toggle("is-solved", done);
      label.textContent = done ? "Solved!" : `${filled.size} / 9`;
      if (done && !celebrated) {
        celebrated = true;
        const rect = pageBox.getBoundingClientRect();
        fx.confetti({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
      }
    };

    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const n = Number(entry.target.dataset.section);
        filled.add(n);
        update(n);
      }),
      { rootMargin: "-40% 0px -50% 0px" }
    );
    sections.forEach((section) => observer.observe(section));

    // Hide the map again once the download section comes into view, so it never covers it.
    const download = $("#download");
    let pastSections = false;
    if (download) {
      new IntersectionObserver((entries) => entries.forEach((entry) => {
        pastSections = entry.isIntersecting || entry.boundingClientRect.top < 0;
        toggleShown();
      })).observe(download);
    }
    const toggleShown = () => {
      const threshold = hero ? hero.offsetHeight * 0.7 : 400;
      pageBox.classList.toggle("is-shown", window.scrollY > threshold && !pastSections);
    };
    toggleShown();
    window.addEventListener("scroll", toggleShown, { passive: true });
  }

  /* ───────────── 1 · Board sizes ───────────── */

  const sizeTabs = $("[data-size-tabs]");
  if (sizeTabs) {
    const sizes = {
      4: { title: "Mini 4×4", text: "Four rows, four columns and 2×2 regions. A quick warm-up, a coffee-break win, or a first step into Sudoku.", meta: ["2×2 regions", "16 squares", "Easy to Hard"], shot: "assets/screens/mini4.webp", alt: "A 4×4 Sudoku board in Not Another Sudoku", box: [2, 2] },
      6: { title: "Mini 6×6", text: "Six-number puzzles with 2×3 regions. Just enough logic for a satisfying few minutes, and a great way into Fog mode.", meta: ["2×3 regions", "36 squares", "Fog ready"], shot: "assets/screens/mini6.webp", alt: "A 6×6 Sudoku board in Not Another Sudoku", box: [2, 3] },
      9: { title: "Classic 9×9", text: "The real thing, with 3×3 regions and seven difficulties from Beginner all the way to Extreme.", meta: ["3×3 regions", "81 squares", "Beginner to Extreme"], shot: "assets/screens/classic.webp", alt: "A classic 9×9 Sudoku board in Not Another Sudoku", box: [3, 3] },
    };
    const diagram = $("[data-size-diagram]");
    const shot = $("[data-size-shot]");
    const title = $("[data-size-title]");
    const text = $("[data-size-text]");
    const meta = $("[data-size-meta]");

    const show = (size) => {
      const data = sizes[size];
      $$("button", sizeTabs).forEach((b) => b.setAttribute("aria-selected", String(b.dataset.size === String(size))));
      diagram.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
      diagram.innerHTML = "";
      const [boxRows, boxCols] = data.box;
      for (let i = 0; i < size * size; i++) {
        const r = Math.floor(i / size);
        const c = i % size;
        const cell = document.createElement("i");
        if ((Math.floor(r / boxRows) + Math.floor(c / boxCols)) % 2 === 0) cell.className = "on";
        diagram.appendChild(cell);
      }
      title.textContent = data.title;
      text.textContent = data.text;
      meta.innerHTML = data.meta.map((m) => `<span>${m}</span>`).join("");
      if (!shot.src.endsWith(data.shot)) {
        shot.classList.add("swap");
        setTimeout(() => {
          shot.src = data.shot;
          shot.alt = data.alt;
          shot.onload = () => shot.classList.remove("swap");
          setTimeout(() => shot.classList.remove("swap"), 400);
        }, 200);
      }
    };
    $$("button", sizeTabs).forEach((button) => button.addEventListener("click", () => show(button.dataset.size)));
    sizeTabs.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      const buttons = $$("button", sizeTabs);
      const index = buttons.findIndex((b) => b.getAttribute("aria-selected") === "true");
      const next = buttons[(index + (event.key === "ArrowRight" ? 1 : buttons.length - 1)) % buttons.length];
      next.focus();
      next.click();
    });
    show(4);
    // Preload the other boards so switching is instant.
    Object.values(sizes).forEach((s) => { const img = new Image(); img.src = s.shot; });
  }

  /* ───────────── 2 · Timed countdown ───────────── */

  const countdown = $("[data-countdown]");
  if (countdown && !reducedMotion && "IntersectionObserver" in window) {
    const text = $("[data-countdown-text]", countdown);
    const ring = $(".ring", countdown);
    const total = 30;
    let left = total;
    let interval = null;
    const tick = () => {
      left = left <= 0 ? total : left - 1;
      text.textContent = formatTime(left);
      ring.style.strokeDashoffset = String(100 - (left / total) * 100);
      countdown.classList.toggle("low", left <= 10);
    };
    new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting && !interval) interval = setInterval(tick, 1000);
      if (!entry.isIntersecting && interval) { clearInterval(interval); interval = null; }
    })).observe(countdown);
  }

  /* ───────────── 3 · Fog demo ───────────── */

  const fogBoard = $("[data-fog-board]");
  if (fogBoard) {
    const puzzle = "530070000600195000098000060800060003400803001700020006060000280000419005000080079";
    const answer = "534678912672195348198342567859761423426853791713924856961537284287419635345286179";
    const countEl = $("[data-fog-count]");
    const tipEl = $("[data-fog-tip]");
    const tipDefault = tipEl.innerHTML;
    const isFogStart = (r, c) => (r >= 3 && c >= 3) || (r >= 6 && c >= 1) || (r <= 1 && c >= 7);
    let fog = [];
    let placed = [];
    let uncovered = 0;
    const cells = [];

    for (let i = 0; i < 81; i++) {
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "fog-cell";
      cell.dataset.r = Math.floor(i / 9);
      cell.dataset.c = i % 9;
      // Skip the spacer tracks between 3×3 boxes.
      cell.style.gridColumn = String((i % 9) + 1 + Math.floor((i % 9) / 3));
      cell.style.gridRow = String(Math.floor(i / 9) + 1 + Math.floor(Math.floor(i / 9) / 3));
      cell.setAttribute("role", "gridcell");
      cell.addEventListener("click", () => place(i));
      fogBoard.appendChild(cell);
      cells.push(cell);
    }

    const render = () => {
      cells.forEach((cell, i) => {
        const given = puzzle[i] !== "0";
        const shown = given || placed[i];
        const open = !fog[i] && !shown;
        cell.textContent = shown ? answer[i] : "";
        cell.classList.toggle("fogged", fog[i]);
        cell.classList.toggle("open", open);
        cell.setAttribute("aria-disabled", String(!open));
        cell.setAttribute("aria-label", fog[i] ? "Hidden by fog" : shown ? `${answer[i]}` : "Empty square, tap to place the correct number");
      });
      countEl.textContent = uncovered;
    };

    const place = (i) => {
      if (fog[i] || placed[i] || puzzle[i] !== "0") return;
      placed[i] = true;
      const r = Math.floor(i / 9);
      const c = i % 9;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const rr = r + dr;
          const cc = c + dc;
          if (rr < 0 || rr > 8 || cc < 0 || cc > 8) continue;
          const j = rr * 9 + cc;
          if (fog[j]) {
            fog[j] = false;
            uncovered++;
            cells[j].classList.add("lifting");
            setTimeout(() => cells[j].classList.remove("lifting"), 600);
          }
        }
      }
      render();
      cells[i].classList.remove("placed");
      void cells[i].offsetWidth;
      cells[i].classList.add("placed");
      if (!fog.some(Boolean)) {
        tipEl.innerHTML = `<svg aria-hidden="true"><use href="#i-sparkles"/></svg>The fog has lifted. Imagine doing that from memory.`;
      }
    };

    const reset = () => {
      fog = [...Array(81).keys()].map((i) => isFogStart(Math.floor(i / 9), i % 9));
      placed = Array(81).fill(false);
      uncovered = 0;
      tipEl.innerHTML = tipDefault;
      cells.forEach((cell) => cell.classList.remove("placed"));
      render();
    };
    $("[data-fog-reset]").addEventListener("click", reset);
    reset();
  }

  /* ───────────── 5 · Trophy shelf ───────────── */

  const shelf = $("[data-shelf]");
  if (shelf) {
    const now = new Date();
    const key = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const items = $$("li", shelf);
    const current = items.find((li) => li.dataset.month === key);
    if (current) {
      current.classList.add("is-now");
      requestAnimationFrame(() => {
        const padding = parseFloat(getComputedStyle(shelf).paddingLeft) || 0;
        shelf.scrollLeft = Math.max(0, current.offsetLeft - padding - current.offsetWidth);
      });
    }
    // Secret months: once a month has begun, point visitors to the app.
    items.filter((li) => li.classList.contains("mystery")).forEach((li) => {
      if (li.dataset.month <= key) {
        const label = $("[data-reveal-label]", li);
        if (label) label.textContent = "Out now in the app";
      }
    });
    items.filter((li) => !li.classList.contains("mystery")).forEach((li) => {
      const button = $("button", li);
      const label = $("span", li).textContent;
      const name = $("em", li)?.textContent;
      button.setAttribute("aria-label", `${name ? `${name}, ` : ""}${label} monthly trophy`);
      button.addEventListener("click", () => {
        const lit = button.classList.contains("is-lit");
        $$("button.is-lit", shelf).forEach((b) => b.classList.remove("is-lit"));
        if (!lit) button.classList.add("is-lit");
      });
    });
    const scrollBy = (dir) => {
      const step = (items[0]?.offsetWidth || 170) * 3;
      shelf.scrollBy({ left: dir * step, behavior: reducedMotion ? "auto" : "smooth" });
    };
    $("[data-shelf-prev]")?.addEventListener("click", () => scrollBy(-1));
    $("[data-shelf-next]")?.addEventListener("click", () => scrollBy(1));
    // Only show the arrows when the shelf is wider than the screen.
    const nav = $(".cabinet-nav");
    const updateNav = () => { if (nav) nav.hidden = shelf.scrollWidth <= shelf.clientWidth + 4; };
    updateNav();
    window.addEventListener("resize", updateNav);
  }

  /* ───────────── 6 · Medal spotlight ───────────── */

  const medals = $("[data-medals]");
  if (medals) {
    medals.addEventListener("pointermove", (event) => {
      const rect = medals.getBoundingClientRect();
      medals.style.setProperty("--mx", `${event.clientX - rect.left + 60}px`);
      medals.style.setProperty("--my", `${event.clientY - rect.top + 60}px`);
    });
  }

  /* ───────────── 8 · Theme fan ───────────── */

  const fan = $("[data-fan]");
  const fanTabs = $("[data-theme-tabs]");
  if (fan && fanTabs) {
    const phones = $$("[data-fan-item]", fan);
    const show = (index) => {
      phones.forEach((phone, i) => {
        const pos = (i - index + phones.length) % phones.length;
        phone.dataset.pos = pos;
      });
      $$("button", fanTabs).forEach((b) => b.setAttribute("aria-selected", String(Number(b.dataset.show) === index)));
    };
    $$("button", fanTabs).forEach((button) => button.addEventListener("click", () => show(Number(button.dataset.show))));
    phones.forEach((phone, i) => phone.addEventListener("click", () => show(i)));
    fanTabs.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      const buttons = $$("button", fanTabs);
      const index = buttons.findIndex((b) => b.getAttribute("aria-selected") === "true");
      const next = buttons[(index + (event.key === "ArrowRight" ? 1 : buttons.length - 1)) % buttons.length];
      next.focus();
      next.click();
    });
    show(0);
  }
})();
