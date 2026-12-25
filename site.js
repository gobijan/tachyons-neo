/* Shared System / Light / Dark appearance toggle and docs enhancements */
(() => {
  const root = document.documentElement;
  const modeBtn = document.getElementById("mode-toggle");
  const colorScheme = window.matchMedia
    ? window.matchMedia("(prefers-color-scheme: dark)")
    : { matches: false };

  const icons = {
    system: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none"/></svg>',
    light: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>',
    dark: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'
  };

  const getSavedMode = () => {
    try {
      const m = localStorage.getItem("neo-site-mode");
      return m === "light" || m === "dark" ? m : "system";
    } catch {
      return "system";
    }
  };

  const applyMode = (pref) => {
    const isDark = pref === "dark" || (pref === "system" && colorScheme.matches);
    if (pref === "light" || pref === "dark") root.setAttribute("data-theme", pref);
    else root.removeAttribute("data-theme");

    if (modeBtn) {
      modeBtn.innerHTML = icons[pref];
      const label = pref === "system"
        ? "Theme: System (auto)"
        : pref === "dark"
          ? "Theme: Dark"
          : "Theme: Light";
      modeBtn.setAttribute("aria-label", label);
      modeBtn.setAttribute("title", label);
    }

    const themeMetas = document.querySelectorAll('meta[name="theme-color"]');
    if (pref === "system") {
      themeMetas.forEach((meta) => {
        const media = meta.getAttribute("media") || "";
        meta.setAttribute("content", media.includes("dark") ? "#090909" : "#ffffff");
      });
    } else {
      themeMetas.forEach((meta) => {
        meta.setAttribute("content", isDark ? "#090909" : "#ffffff");
      });
    }
  };

  applyMode(getSavedMode());

  if (colorScheme.addEventListener) {
    colorScheme.addEventListener("change", () => {
      if (getSavedMode() === "system") applyMode("system");
    });
  }

  if (modeBtn) {
    modeBtn.addEventListener("click", () => {
      const cur = getSavedMode();
      const order = colorScheme.matches ? ["system", "light", "dark"] : ["system", "dark", "light"];
      const next = order[(order.indexOf(cur) + 1) % order.length];
      try {
        if (next === "system") localStorage.removeItem("neo-site-mode");
        else localStorage.setItem("neo-site-mode", next);
      } catch {}
      applyMode(next);
    });
  }

  /* ---------- DOCS: TOC, ANCHORS, CODE COPY, TABLES, DRAWER, SEARCH ---------- */
  const prose = document.querySelector(".prose");
  if (!prose) return;

  // Wrap tables for safe mobile horizontal scrolling
  prose.querySelectorAll("table").forEach((table) => {
    if (table.parentElement && table.parentElement.classList.contains("table-wrap")) return;
    const wrap = document.createElement("div");
    wrap.className = "table-wrap";
    table.parentNode.insertBefore(wrap, table);
    wrap.appendChild(table);
  });

  // Add subtle hover # anchors on h2/h3 and populate inline sidebar TOC
  const tocList = document.getElementById("toc-list");
  const headings = Array.from(prose.querySelectorAll("h2[id], h3[id]"));
  headings.forEach((h) => {
    const a = document.createElement("a");
    a.className = "anchor";
    a.href = `#${h.id}`;
    a.setAttribute("aria-label", `Link to ${h.textContent.trim()}`);
    a.textContent = "#";
    h.appendChild(a);
  });

  const h2s = headings.filter((h) => h.tagName === "H2");
  if (tocList && h2s.length > 0) {
    const links = h2s.map((h) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.className = "side-sub-link link";
      a.href = `#${h.id}`;
      a.textContent = h.childNodes[0].textContent.trim();
      li.appendChild(a);
      tocList.appendChild(li);
      return [h, a];
    });

    if ("IntersectionObserver" in window) {
      const setActive = (id) => {
        links.forEach(([h, a]) => a.classList.toggle("is-active", h.id === id));
      };
      const io = new IntersectionObserver((entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible) setActive(visible.target.id);
      }, { rootMargin: "0px 0px -75% 0px", threshold: 0 });
      h2s.forEach((h) => io.observe(h));
    }
  } else if (tocList) {
    tocList.remove();
  }

  // Add hover copy button to every code block
  prose.querySelectorAll("pre").forEach((pre) => {
    const host = pre.closest(".highlight") || pre;
    if (host.parentElement && host.parentElement.classList.contains("code-block")) return;
    const box = document.createElement("div");
    box.className = "code-block";
    host.parentNode.insertBefore(box, host);
    box.appendChild(host);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "button-reset code-copy focus-ring";
    btn.textContent = "Copy";
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(pre.textContent.trim());
        btn.textContent = "Copied";
        btn.classList.add("is-copied");
        setTimeout(() => {
          btn.textContent = "Copy";
          btn.classList.remove("is-copied");
        }, 1500);
      } catch {}
    });
    box.appendChild(btn);
  });

  // Mobile sidebar drawer
  const sidebar = document.getElementById("sidebar");
  const menuOpen = document.getElementById("menu-open");
  const menuClose = document.getElementById("menu-close");
  const backdrop = document.getElementById("drawer-backdrop");
  const setDrawer = (open) => {
    if (!sidebar) return;
    sidebar.classList.toggle("is-open", open);
    if (backdrop) backdrop.hidden = !open;
    if (menuOpen) menuOpen.setAttribute("aria-expanded", String(open));
  };
  if (menuOpen) menuOpen.addEventListener("click", () => setDrawer(true));
  if (menuClose) menuClose.addEventListener("click", () => setDrawer(false));
  if (backdrop) backdrop.addEventListener("click", () => setDrawer(false));
  if (sidebar) {
    sidebar.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setDrawer(false)));
  }

  // Docs quick search dialog (Cmd/Ctrl+K)
  const searchDialog = document.getElementById("search-dialog");
  const searchOpen = document.getElementById("search-open");
  const searchInput = document.getElementById("search-input");
  const searchResults = document.getElementById("search-results");
  const indexEl = document.getElementById("docs-search-index");

  if (searchDialog && searchInput && searchResults && indexEl) {
    let items = [];
    try { items = JSON.parse(indexEl.textContent); } catch {}
    let selected = 0;

    const render = (query) => {
      const q = query.trim().toLowerCase();
      const matches = q
        ? items.filter((it) => `${it.title} ${it.section} ${it.summary} ${it.keywords || ""}`.toLowerCase().includes(q))
        : items;
      selected = 0;
      searchResults.innerHTML = "";
      if (!matches.length) {
        const empty = document.createElement("li");
        empty.className = "search-empty";
        empty.textContent = "No matching documentation.";
        searchResults.appendChild(empty);
        return;
      }
      matches.slice(0, 10).forEach((it, idx) => {
        const li = document.createElement("li");
        li.className = `search-item${idx === 0 ? " is-selected" : ""}`;
        const a = document.createElement("a");
        a.href = it.url;
        a.className = "link";
        a.innerHTML = `<div class="search-item-title"><span></span><span class="search-item-sec"></span></div><p class="search-item-desc"></p>`;
        a.querySelector(".search-item-title span:first-child").textContent = it.title;
        a.querySelector(".search-item-sec").textContent = it.section;
        a.querySelector(".search-item-desc").textContent = it.summary;
        li.appendChild(a);
        searchResults.appendChild(li);
      });
    };

    const openSearch = () => {
      setDrawer(false);
      if (!searchDialog.open) searchDialog.showModal();
      searchInput.value = "";
      render("");
      searchInput.focus();
    };

    if (searchOpen) searchOpen.addEventListener("click", openSearch);
    searchInput.addEventListener("input", () => render(searchInput.value));
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        searchDialog.close();
        return;
      }
      const rows = Array.from(searchResults.querySelectorAll(".search-item"));
      if (!rows.length) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        rows[selected]?.classList.remove("is-selected");
        selected = (selected + (e.key === "ArrowDown" ? 1 : rows.length - 1)) % rows.length;
        rows[selected]?.classList.add("is-selected");
        rows[selected]?.scrollIntoView({ block: "nearest" });
      } else if (e.key === "Enter") {
        const link = rows[selected]?.querySelector("a");
        if (link) { e.preventDefault(); window.location.href = link.href; }
      }
    });
    searchDialog.addEventListener("close", () => {
      if (searchOpen && document.activeElement === document.body) searchOpen.focus();
    });
    searchDialog.addEventListener("click", (e) => {
      if (e.target === searchDialog) searchDialog.close();
    });
    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (searchDialog.open) searchDialog.close();
        else openSearch();
      } else if (e.key === "Escape" && sidebar?.classList.contains("is-open")) {
        setDrawer(false);
      }
    });
  }
})();
