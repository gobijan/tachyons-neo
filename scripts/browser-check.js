// Run with playwright-cli run-code --filename scripts/browser-check.js after
// opening a locally served Jekyll build. No test framework or CSS build required.
async (page) => {
  const origin = page.url().match(/^https?:\/\/[^/]+/)[0];
  const assert = (condition, message) => {
    if (!condition) throw new Error(message);
  };
  const visit = async (path) => {
    const response = await page.goto(origin + path, { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => Array.from(document.querySelectorAll('link[rel="stylesheet"]')).every(link => link.sheet));
    // Styles read before the sheets arrive can start transitions from UA defaults.
    await page.evaluate(() => document.getAnimations().filter(a => a instanceof CSSTransition).forEach(a => a.finish()));
    return response;
  };
  const paths = [
    "/", "/docs/", "/docs/layout/", "/docs/color/", "/docs/responsive/",
    "/docs/spacing/", "/docs/tokens/", "/docs/typography/", "/docs/app-css/",
    "/demos/", "/demos/app.html", "/demos/card.html", "/demos/buttons.html",
    "/demos/inputs.html", "/demos/form-field.html", "/demos/dropdown.html",
    "/demos/modal.html", "/demos/tooltip.html", "/demos/flash.html",
    "/demos/shell.html", "/demos/table.html", "/demos/current-state.html", "/demos/ui-wip.html"
  ];

  const viewportWidths = [390, 1100, 1280, 1440];
  for (const width of viewportWidths) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of paths) {
      const response = await visit(path);
      assert(response.ok(), `${path}: HTTP ${response.status()}`);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
      assert(!overflow, `${path}: horizontal overflow at ${width}px`);
    }
  }

  const llms = await page.request.get(origin + "/llms.txt");
  assert(llms.ok() && (await llms.text()).includes("# Tachyons Neo"), "/llms.txt must be published");

  await visit("/demos/app.html");
  const readTheme = () => page.evaluate(() => {
    const probe = document.createElement("div");
    probe.style.position = "fixed";
    probe.style.pointerEvents = "none";
    probe.innerHTML = ["accent", "danger", "success", "warning", "info"]
      .map((name) => `<span class="bg-${name} on-${name}" data-probe="${name}">x</span>`)
      .join("");
    document.body.append(probe);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext("2d");
    const color = (selector) => {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = getComputedStyle(document.querySelector(selector)).color;
      ctx.fillRect(0, 0, 1, 1);
      return Array.from(ctx.getImageData(0, 0, 1, 1).data).join(",");
    };
    const result = {
      body: color("body"), scoped: color('[data-theme="dark"]'),
      accent: color('[data-probe="accent"]'), danger: color('[data-probe="danger"]'),
      success: color('[data-probe="success"]'), warning: color('[data-probe="warning"]'),
      info: color('[data-probe="info"]')
    };
    probe.remove();
    return result;
  });
  const themes = {};
  for (const scheme of ["light", "dark"]) {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "no-preference" });
    themes[scheme] = await readTheme();
    // WCAG non-text contrast: default focus indicators against every app surface.
    const ratios = await page.evaluate(() => {
      const probe = document.createElement("span");
      probe.style.color = "var(--focus)";
      document.body.append(probe);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1;
      const context = canvas.getContext("2d");
      const luminance = (color) => {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        const linear = Array.from(context.getImageData(0, 0, 1, 1).data).slice(0, 3).map(value => {
          const channel = value / 255;
          return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
        });
        return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
      };
      const focus = luminance(getComputedStyle(probe).color);
      const ratios = {};
      for (const surface of ["base", "1", "2", "3", "4"]) {
        probe.style.backgroundColor = `var(--surface-${surface})`;
        const background = luminance(getComputedStyle(probe).backgroundColor);
        ratios[surface] = (Math.max(focus, background) + 0.05) / (Math.min(focus, background) + 0.05);
      }
      const subtleText = {};
      const stateOnSubtle = {};
      probe.style.color = "var(--text-1)";
      const textLum = luminance(getComputedStyle(probe).color);
      for (const token of ["accent", "danger", "success", "warning", "info"]) {
        probe.style.backgroundColor = `var(--${token}-subtle)`;
        const background = luminance(getComputedStyle(probe).backgroundColor);
        subtleText[token] = (Math.max(textLum, background) + 0.05) / (Math.min(textLum, background) + 0.05);
        probe.style.color = `var(--${token})`;
        const stateLum = luminance(getComputedStyle(probe).color);
        stateOnSubtle[token] = (Math.max(stateLum, background) + 0.05) / (Math.min(stateLum, background) + 0.05);
      }
      // Muted text is translucent, so composite it over each surface first.
      const mutedText = {};
      const over = (color, background) => {
        context.fillStyle = background;
        context.fillRect(0, 0, 1, 1);
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
        return `rgb(${r} ${g} ${b})`;
      };
      for (const text of ["text-2", "text-3"]) for (const surface of ["base", "1", "2"]) {
        probe.style.color = `var(--${text})`;
        probe.style.backgroundColor = `var(--surface-${surface})`;
        const style = getComputedStyle(probe);
        const values = [luminance(over(style.color, style.backgroundColor)), luminance(style.backgroundColor)];
        mutedText[`${text} on surface-${surface}`] = (Math.max(...values) + 0.05) / (Math.min(...values) + 0.05);
      }
      probe.remove();
      return { ratios, subtleText, stateOnSubtle, mutedText };
    });
    for (const [surface, ratio] of Object.entries(ratios.ratios)) {
      assert(ratio >= 3, `Focus contrast on ${scheme} surface-${surface}: ${ratio.toFixed(2)}:1`);
    }
    for (const [pair, ratio] of Object.entries(ratios.mutedText)) {
      assert(ratio >= 4.5, `${pair} contrast in ${scheme}: ${ratio.toFixed(2)}:1`);
    }
    for (const [token, ratio] of Object.entries(ratios.subtleText)) {
      assert(ratio >= 4.5, `text-1 contrast on ${scheme} ${token}-subtle: ${ratio.toFixed(2)}:1`);
    }
    for (const [token, ratio] of Object.entries(ratios.stateOnSubtle)) {
      assert(ratio >= 4.5, `${token} text contrast on ${scheme} ${token}-subtle: ${ratio.toFixed(2)}:1`);
    }
  }
  assert(themes.light.body !== themes.dark.body, "Root theme must follow the selected color scheme");
  assert(themes.light.scoped === themes.dark.scoped, "Scoped dark theme must stay dark");
  assert(themes.light.body !== themes.light.scoped, "Scoped theme must differ from the light root");

  const buttonReset = await page.evaluate(() => {
    const plain = document.createElement("button");
    plain.className = "button-reset";
    const styled = document.createElement("button");
    styled.className = "button-reset ba bg-accent px4";
    const hidden = document.createElement("span");
    hidden.className = "clip";
    hidden.textContent = "Hidden";
    document.body.append(plain, styled, hidden);
    const ps = getComputedStyle(plain);
    const ss = getComputedStyle(styled);
    const hs = getComputedStyle(hidden);
    const result = {
      plainBorder: ps.borderTopWidth,
      plainBg: ps.backgroundColor,
      plainPad: ps.paddingTop,
      styledBorder: ss.borderTopWidth,
      styledBg: ss.backgroundColor,
      styledPad: ss.paddingLeft,
      clipPath: hs.clipPath,
      clipWidth: hidden.getBoundingClientRect().width
    };
    plain.remove();
    styled.remove();
    hidden.remove();
    return result;
  });
  assert(buttonReset.plainBorder === "0px" && buttonReset.plainBg === "rgba(0, 0, 0, 0)" && buttonReset.plainPad === "0px", `button-reset failed: ${JSON.stringify(buttonReset)}`);
  assert(buttonReset.styledBorder === "1px" && buttonReset.styledBg !== "rgba(0, 0, 0, 0)" && buttonReset.styledPad === "16px", `utilities must override button-reset: ${JSON.stringify(buttonReset)}`);
  assert(buttonReset.clipPath.includes("inset(50%)") && buttonReset.clipWidth <= 1, `modern .clip failed: ${JSON.stringify(buttonReset)}`);

  await visit("/demos/shell.html");
  for (const scheme of ["light", "dark"]) {
    await page.emulateMedia({ colorScheme: scheme });
    const shell = await page.evaluate(() => {
      const panel = document.querySelector("main").parentElement;
      return { text: getComputedStyle(document.body).color, panelBg: getComputedStyle(panel).backgroundColor };
    });
    assert(shell.text !== shell.panelBg, `Shell ${scheme} text and panel background must contrast`);
  }
  await page.emulateMedia({ colorScheme: "light" });
  await visit("/demos/app.html");

  const layout = await page.evaluate(() => {
    const fixture = document.createElement("div");
    fixture.className = "root";
    fixture.innerHTML = '<div class="p2 p4-s p5-m p6-l p7-xl"></div><div class="grid-lanes cols-2"></div><div class="grid gc5 g0-m nx4 mx0-m"></div>';
    document.body.append(fixture);
    const widths = [479, 480, 767, 768, 1023, 1024, 1279, 1280];
    const padding = {};
    for (const width of widths) {
      fixture.style.width = width + "px";
      padding[width] = getComputedStyle(fixture.firstElementChild).padding;
    }
    // Cross-module responsive overrides at equal specificity (at 1280px >= 48rem).
    const crossStyle = getComputedStyle(fixture.lastElementChild);
    const crossModule = { columnGap: crossStyle.columnGap, marginLeft: crossStyle.marginLeft };
    // rem queries stay anchored to root font-size even when .root carries a local size class.
    fixture.className = "root f2";
    const scaledPadding = {};
    for (const width of widths) {
      fixture.style.width = width + "px";
      scaledPadding[width] = getComputedStyle(fixture.firstElementChild).padding;
    }
    fixture.className = "root";
    const grid = getComputedStyle(fixture.children[1]).display;
    const lanesSupported = CSS.supports("display", "grid-lanes");
    const pre = {};
    for (const name of ["pre", "pre-s", "pre-m", "pre-l", "pre-xl"]) {
      fixture.firstElementChild.className = name;
      const style = getComputedStyle(fixture.firstElementChild);
      pre[name] = [style.whiteSpace, style.overflowX, style.overflowY];
    }
    fixture.remove();
    return { padding, scaledPadding, crossModule, grid, lanesSupported, pre };
  });
  const expectedPadding = {479:"4px",480:"16px",767:"16px",768:"32px",1023:"32px",1024:"64px",1279:"64px",1280:"128px"};
  for (const [width, expected] of Object.entries(expectedPadding)) {
    assert(layout.padding[width] === expected, `Container padding at ${width}px: ${layout.padding[width]}`);
    assert(layout.scaledPadding[width] === expected, `Scaled .root f2 padding at ${width}px: ${layout.scaledPadding[width]}`);
  }
  assert(layout.crossModule.columnGap === "0px" && layout.crossModule.marginLeft === "0px", `Cross-module responsive override failed: ${JSON.stringify(layout.crossModule)}`);

  // Verify spacing axis->side cascade, link+underline, OKLCH shadow tinting, and scoped [data-theme] token derivation.
  const contracts = await page.evaluate(() => {
    const wrap = document.createElement("div");
    wrap.innerHTML = `
      <div id="c-pad" class="px4 pl2"></div>
      <a id="c-link" class="link underline" href="#">x</a>
      <div id="c-shadow" class="shadow-2" style="--shadow-color: var(--blue-5)"></div>
      <div id="c-scope" data-theme="dark" style="--accent: oklch(0.7 0.2 150)">
        <span id="c-scoped-subtle" class="bg-accent-subtle"></span>
      </div>
      <span id="c-root-subtle" class="bg-accent-subtle"></span>
    `;
    document.body.append(wrap);
    const pad = getComputedStyle(wrap.querySelector("#c-pad"));
    const link = getComputedStyle(wrap.querySelector("#c-link"));
    const result = {
      padLeft: pad.paddingLeft,
      padRight: pad.paddingRight,
      linkDeco: link.textDecorationLine,
      shadow: getComputedStyle(wrap.querySelector("#c-shadow")).boxShadow,
      scopedSubtle: getComputedStyle(wrap.querySelector("#c-scoped-subtle")).backgroundColor,
      rootSubtle: getComputedStyle(wrap.querySelector("#c-root-subtle")).backgroundColor
    };
    wrap.remove();
    return result;
  });
  assert(contracts.padLeft === "4px" && contracts.padRight === "16px", `px4 pl2 cascade failed: ${JSON.stringify(contracts)}`);
  assert(contracts.linkDeco.includes("underline"), `link underline failed: ${JSON.stringify(contracts)}`);
  assert(contracts.shadow && contracts.shadow !== "none" && !contracts.shadow.includes("0, 0, 0"), `OKLCH --shadow-color failed: ${JSON.stringify(contracts)}`);
  assert(contracts.scopedSubtle !== contracts.rootSubtle, `Scoped [data-theme] --accent-subtle did not derive: ${JSON.stringify(contracts)}`);

  // Verify semantic and palette utilities share @layer utilities and compose on hover in both directions,
  // and that .nested-links does not override utility color classes like .on-accent at rest or on hover.
  await page.evaluate(() => {
    const box = document.createElement("div");
    box.id = "c-hover-probe";
    box.style.cssText = "position:fixed;top:0;left:0;z-index:9999;display:flex;gap:8px";
    box.innerHTML = `
      <button type="button" id="c-h1" class="button-reset bg-surface-1 hover-bg-gray-10 p3">A</button>
      <button type="button" id="c-h2" class="button-reset bg-blue-10 hover-bg-surface-2 p3">B</button>
      <div class="nested-links"><a id="c-nested-btn" href="#" class="bg-accent on-accent p3">C</a></div>
    `;
    document.body.append(box);
  });
  try {
    const h1Rest = await page.locator("#c-h1").evaluate((e) => getComputedStyle(e).backgroundColor);
    const h2Rest = await page.locator("#c-h2").evaluate((e) => getComputedStyle(e).backgroundColor);
    const nestedRest = await page.locator("#c-nested-btn").evaluate((e) => {
      const s = getComputedStyle(e);
      return { color: s.color, bg: s.backgroundColor };
    });
    await page.locator("#c-h1").hover();
    const h1Hover = await page.locator("#c-h1").evaluate((e) => getComputedStyle(e).backgroundColor);
    await page.locator("#c-h2").hover();
    const h2Hover = await page.locator("#c-h2").evaluate((e) => getComputedStyle(e).backgroundColor);
    await page.locator("#c-nested-btn").hover();
    const nestedHover = await page.locator("#c-nested-btn").evaluate((e) => {
      e.getAnimations().forEach((a) => a.finish());
      const s = getComputedStyle(e);
      return { color: s.color, bg: s.backgroundColor };
    });
    assert(h1Hover !== h1Rest, `Semantic base + palette hover failed: ${JSON.stringify({ h1Rest, h1Hover })}`);
    assert(h2Hover !== h2Rest, `Palette base + semantic hover failed: ${JSON.stringify({ h2Rest, h2Hover })}`);
    assert(nestedRest.color !== nestedRest.bg && nestedHover.color === nestedRest.color, `.nested-links must not override .on-accent: ${JSON.stringify({ nestedRest, nestedHover })}`);
  } finally {
    await page.evaluate(() => document.getElementById("c-hover-probe")?.remove());
  }
  // Verify html acts as the default page-level query container at -l (1100px) and -xl (1440px).
  const pageContainer = {};
  for (const width of [1100, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    pageContainer[width] = await page.evaluate(() => {
      const probe = document.createElement("div");
      probe.className = "p2 p6-l p7-xl";
      document.body.append(probe);
      const pad = getComputedStyle(probe).padding;
      probe.remove();
      return pad;
    });
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  assert(pageContainer[1100] === "64px" && pageContainer[1440] === "128px", `Page-level html container mismatch: ${JSON.stringify(pageContainer)}`);
  assert(layout.grid === (layout.lanesSupported ? "grid-lanes" : "grid"), "Grid lanes must have a regular-grid fallback");
  for (const [name, values] of Object.entries(layout.pre)) {
    assert(JSON.stringify(values) === JSON.stringify(["pre", "auto", "auto"]), `${name}: inconsistent whitespace/overflow`);
  }

  await page.getByRole("button", { name: "Export", exact: true }).click();
  await page.locator("#order-export-menu").waitFor({ state: "visible" });
  const placement = async (trigger, menu) => {
    await page.locator(menu).evaluate(e => Promise.all(e.getAnimations().map(a => a.finished)));
    return { trigger: await page.locator(trigger).boundingBox(), menu: await page.locator(menu).boundingBox() };
  };
  const end = await placement('[popovertarget="order-export-menu"]', "#order-export-menu");
  assert(Math.abs(end.menu.y - end.trigger.y - end.trigger.height - 8) <= 1 && Math.abs(end.menu.x + end.menu.width - end.trigger.x - end.trigger.width) <= 1, `anchor-bottom-end misplaced: ${JSON.stringify(end)}`);
  await page.keyboard.press("Escape");
  assert(await page.locator("#order-export-menu").evaluate(e => !e.matches(":popover-open")), "Escape must close popovers");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Export", exact: true }).click();
  const motion = await page.locator("#order-export-menu").evaluate(e => ({
    visible: getComputedStyle(e).visibility,
    duration: getComputedStyle(e).transitionDuration,
    running: e.getAnimations().filter(a => a.playState === "running").length
  }));
  assert(motion.visible === "visible" && motion.duration === "0s" && motion.running === 0, "Reduced-motion popovers must open immediately");
  await page.keyboard.press("Escape");
  await visit("/demos/card.html");
  await page.locator(".grow").hover();
  const grow = await page.locator(".grow").evaluate(e => ({
    transform: getComputedStyle(e).transform, duration: getComputedStyle(e).transitionDuration
  }));
  assert(grow.transform === "none" && grow.duration === "0s", "Reduced motion must disable interaction scaling");
  await visit("/");
  assert(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior) === "auto", "Reduced motion must disable smooth scrolling");

  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1280, height: 900 });
  await visit("/");
  const darkSync = await page.evaluate(() => ({
    bodyBg: getComputedStyle(document.body).backgroundColor,
    specimenBg: getComputedStyle(document.getElementById("home-specimen")).backgroundColor,
    darkPressed: document.querySelector('[data-set-theme="dark"]').getAttribute("aria-pressed")
  }));
  assert(darkSync.bodyBg === darkSync.specimenBg && darkSync.darkPressed === "true", `Specimen must follow dark site theme by default: ${JSON.stringify(darkSync)}`);
  await page.getByRole("button", { name: "Light", exact: true }).click();
  const lightOverrideBg = await page.evaluate(() => getComputedStyle(document.getElementById("home-specimen")).backgroundColor);
  assert(lightOverrideBg !== darkSync.specimenBg, "Clicking Light must allow manual light specimen override");

  await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
  await visit("/");
  const specimenBefore = await page.evaluate(() => ({
    bg: getComputedStyle(document.getElementById("home-specimen")).backgroundColor,
    direction: getComputedStyle(document.getElementById("home-specimen-layout")).flexDirection
  }));
  assert(specimenBefore.direction === "row", `Expected row specimen layout at full width, got ${specimenBefore.direction}`);
  await page.getByRole("button", { name: "Dark", exact: true }).click();
  await page.getByRole("button", { name: "Compact", exact: true }).click();
  await page.waitForFunction(() => document.getElementById("home-specimen").getBoundingClientRect().width <= 400);
  const specimenAfter = await page.evaluate(() => ({
    bg: getComputedStyle(document.getElementById("home-specimen")).backgroundColor,
    direction: getComputedStyle(document.getElementById("home-specimen-layout")).flexDirection
  }));
  assert(specimenAfter.bg !== specimenBefore.bg, "Specimen theme toggle must change surface color");
  assert(specimenAfter.direction === "column", `Expected column specimen layout at compact width, got ${specimenAfter.direction}`);

  // Verify interactive specimen sidebar tabs, constant height, keyboard shortcuts, and live controls
  await page.getByRole("button", { name: "Full", exact: true }).click();
  await page.waitForFunction(() => document.getElementById("home-specimen").getBoundingClientRect().width >= 900);
  const specimenHeights = [];
  const measureHeight = () => page.evaluate(() => Math.round(document.getElementById("home-specimen").getBoundingClientRect().height));
  specimenHeights.push(await measureHeight());
  await page.locator("#tab-typography").click();
  assert(await page.locator("#panel-typography").isVisible(), "Typography tab must reveal Typography panel");
  specimenHeights.push(await measureHeight());
  await page.locator("#home-font-select").selectOption("serif");
  assert(await page.locator("#home-type-sample").evaluate(e => e.classList.contains("serif")), "Font selector must switch specimen font class");
  await page.locator("#tab-layout").click();
  assert(await page.locator("#panel-layout").isVisible(), "Layout tab must reveal Layout panel");
  specimenHeights.push(await measureHeight());
  await page.locator('[data-grid-cols="cols-4-s"]').click();
  assert(await page.locator("#home-layout-grid").evaluate(e => e.classList.contains("cols-4-s")), "Layout columns toggle must update grid class");
  await page.keyboard.press("4");
  assert(await page.locator("#panel-tokens").isVisible(), "Shortcut key 4 must open Tokens panel");
  specimenHeights.push(await measureHeight());
  assert((await page.locator("#home-tokens-code").textContent()).includes("--accent-light"), "Tokens panel must render live CSS variables");
  await page.keyboard.press("1");
  assert(await page.locator("#panel-appearance").isVisible(), "Shortcut key 1 must return to Appearance panel");
  assert(specimenHeights.every((h) => Math.abs(h - specimenHeights[0]) <= 1), `Specimen height must stay constant across tabs: ${JSON.stringify(specimenHeights)}`);

  // Verify site-wide System / Light / Dark toggle + persistence + Docs TOC & Search modal
  const lightPageBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await page.locator("#mode-toggle").click();
  const darkPageBg = await page.evaluate(() => ({
    attr: document.documentElement.getAttribute("data-theme"),
    bg: getComputedStyle(document.body).backgroundColor
  }));
  assert(darkPageBg.attr === "dark" && darkPageBg.bg !== lightPageBg, `Site mode toggle must switch to dark: ${JSON.stringify({ lightPageBg, darkPageBg })}`);

  await visit("/docs/");
  const docsState = await page.evaluate(() => ({
    attr: document.documentElement.getAttribute("data-theme"),
    tocItems: document.querySelectorAll("#toc-list li").length,
    copyButtons: document.querySelectorAll(".code-copy").length
  }));
  assert(docsState.attr === "dark", "Site theme must persist onto /docs/");
  assert(docsState.tocItems >= 3, `Docs inline TOC must render headings, got ${docsState.tocItems}`);
  assert(docsState.copyButtons >= 1, "Docs code blocks must include copy buttons");

  await page.locator("#search-open").click();
  assert(await page.locator("#search-dialog").evaluate(e => e.open), "Docs search dialog must open");
  await page.locator("#search-input").fill("tokens");
  const firstResult = await page.locator("#search-results .search-item-title").first().textContent();
  assert(firstResult && firstResult.toLowerCase().includes("token"), `Search should match Tokens, got ${firstResult}`);
  await page.keyboard.press("Escape");
  assert(await page.locator("#search-dialog").evaluate(e => !e.open), "Escape must close search dialog");

  await page.evaluate(() => { localStorage.removeItem("neo-site-mode"); document.documentElement.removeAttribute("data-theme"); });

  // Verify native switch and default form controls in @layer reset
  await visit("/demos/inputs.html");
  const forms = await page.evaluate(() => {
    const sw = document.querySelector('input[type="checkbox"][switch]');
    const swStyle = getComputedStyle(sw);
    const input = document.getElementById("title");
    const inputStyle = getComputedStyle(input);
    const select = document.getElementById("category");
    const selectStyle = getComputedStyle(select);
    const submit = document.querySelector('button[type="submit"]');
    const submitStyle = getComputedStyle(submit);
    const reset = document.querySelector('input[type="reset"]');
    const resetStyle = getComputedStyle(reset);
    return {
      swWidth: sw.getBoundingClientRect().width,
      swHeight: sw.getBoundingClientRect().height,
      swRadius: parseFloat(swStyle.borderTopLeftRadius),
      inputHeight: input.getBoundingClientRect().height,
      inputRadius: parseFloat(inputStyle.borderTopLeftRadius),
      inputFontSize: inputStyle.fontSize,
      selectHasChevron: selectStyle.backgroundImage.includes("data:image/svg+xml"),
      submitRadius: parseFloat(submitStyle.borderTopLeftRadius),
      submitFontSize: submitStyle.fontSize,
      submitFontWeight: submitStyle.fontWeight,
      submitBg: submitStyle.backgroundColor,
      resetBg: resetStyle.backgroundColor
    };
  });
  assert(forms.swWidth >= 34 && forms.swWidth > forms.swHeight * 1.4 && forms.swRadius >= 10, `Switch control did not render as a pill toggle: ${JSON.stringify(forms)}`);
  assert(forms.inputHeight >= 36 && forms.inputRadius >= 6 && forms.inputFontSize === "14px", `Default text input reset missing: ${JSON.stringify(forms)}`);
  assert(forms.selectHasChevron, `Default select custom chevron missing: ${JSON.stringify(forms)}`);
  assert(forms.submitRadius >= 999 && forms.submitFontSize === "14px" && forms.submitFontWeight === "500" && forms.submitBg !== forms.resetBg, `Default submit/reset button styling or typography failed: ${JSON.stringify(forms)}`);

  await visit("/demos/form-field.html");
  const invalidCheck = await page.evaluate(() => {
    const valid = getComputedStyle(document.getElementById("post_title"));
    const invalid = getComputedStyle(document.getElementById("post_slug"));
    return { validBorder: valid.borderTopColor, invalidBorder: invalid.borderTopColor, validBg: valid.backgroundColor, invalidBg: invalid.backgroundColor };
  });
  assert(invalidCheck.invalidBorder !== invalidCheck.validBorder && invalidCheck.invalidBg !== invalidCheck.validBg, `aria-invalid styling must override base input reset: ${JSON.stringify(invalidCheck)}`);

  // Focused input must keep its focus border color even while the pointer hovers inside it
  const titleInput = page.locator("#post_title");
  await titleInput.click();
  const focusWhileHovered = await titleInput.evaluate((e) => {
    e.getAnimations().forEach((a) => a.finish());
    return getComputedStyle(e).borderTopColor;
  });
  await page.mouse.move(0, 0);
  const focusWhileUnhovered = await titleInput.evaluate((e) => {
    e.getAnimations().forEach((a) => a.finish());
    return getComputedStyle(e).borderTopColor;
  });
  assert(focusWhileHovered === focusWhileUnhovered && focusWhileHovered !== invalidCheck.validBorder, `Focused input border must not change on hover: ${JSON.stringify({ focusWhileHovered, focusWhileUnhovered })}`);

  const slugInput = page.locator("#post_slug");
  await slugInput.hover();
  const invalidWhileHovered = await slugInput.evaluate((e) => {
    e.getAnimations().forEach((a) => a.finish());
    return getComputedStyle(e).borderTopColor;
  });
  assert(invalidWhileHovered === invalidCheck.invalidBorder, `aria-invalid border must stay danger on hover: ${JSON.stringify({ invalidWhileHovered, expected: invalidCheck.invalidBorder })}`);

  // Verify --radius-control and --radius-button override form control roundness cleanly
  const sharpRadii = await page.evaluate(() => {
    document.documentElement.style.setProperty("--radius-control", "0px");
    document.documentElement.style.setProperty("--radius-button", "0px");
    const r = {
      input: getComputedStyle(document.getElementById("post_title")).borderTopLeftRadius,
      select: getComputedStyle(document.getElementById("post_status")).borderTopLeftRadius,
      submit: getComputedStyle(document.querySelector('button[type="submit"]')).borderTopLeftRadius
    };
    document.documentElement.style.removeProperty("--radius-control");
    document.documentElement.style.removeProperty("--radius-button");
    return r;
  });
  assert(sharpRadii.input === "0px" && sharpRadii.select === "0px" && sharpRadii.submit === "0px", `Radius tokens must control inputs, selects, and buttons: ${JSON.stringify(sharpRadii)}`);

  await page.emulateMedia({ colorScheme: "dark" });
  await visit("/demos/");
  const submitBtn = page.getByRole("button", { name: "Default submit", exact: true });
  const submitRest = await submitBtn.evaluate((e) => {
    const s = getComputedStyle(e);
    return { bg: s.backgroundColor, color: s.color };
  });
  await submitBtn.hover();
  const submitHover = await submitBtn.evaluate((e) => {
    const s = getComputedStyle(e);
    return { bg: s.backgroundColor, color: s.color };
  });
  assert(submitHover.bg === submitRest.bg && submitHover.color !== submitHover.bg, `Submit button hover lost contrast: ${JSON.stringify({ submitRest, submitHover })}`);
  await page.emulateMedia({ colorScheme: "light" });

  // Current-state utilities follow ARIA attributes and outrank hover utilities.
  const current = await page.evaluate(() => {
    const probe = document.createElement("a");
    probe.className = "text-2 bg-surface-1 current-text-1 current-bg-surface-2";
    document.body.append(probe);
    const read = () => { const s = getComputedStyle(probe); return s.color + s.backgroundColor; };
    const rest = read();
    const result = {};
    for (const [name, value, active] of [["aria-current", "page", true], ["aria-current", "false", false], ["aria-current", "", false], ["aria-selected", "true", true], ["aria-selected", "false", false], ["aria-pressed", "true", true], ["aria-pressed", "false", false]]) {
      probe.setAttribute(name, value);
      result[`${name}=${value}`] = (read() !== rest) === active;
      probe.removeAttribute(name);
    }
    probe.remove();
    return result;
  });
  assert(Object.values(current).every(Boolean), `current-* state mismatch: ${JSON.stringify(current)}`);

  await visit("/demos/dropdown.html");
  await page.getByRole("button", { name: "Actions" }).click();
  const start = await placement('[popovertarget="dropdown-1"]', "#dropdown-1");
  assert(Math.abs(start.menu.y - start.trigger.y - start.trigger.height - 8) <= 1 && Math.abs(start.menu.x - start.trigger.x) <= 1, `anchor-bottom-start misplaced: ${JSON.stringify(start)}`);
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 1280, height: 280 });
  await page.getByRole("button", { name: "Account" }).click();
  const flipped = await placement('[popovertarget="dropdown-2"]', "#dropdown-2");
  assert(flipped.menu.y + flipped.menu.height <= flipped.trigger.y, `Popover must flip above without room below: ${JSON.stringify(flipped)}`);
  await page.setViewportSize({ width: 1280, height: 900 });

  await visit("/demos/current-state.html");
  await page.getByRole("tab", { name: "Details" }).focus();
  await page.keyboard.press("ArrowRight");
  assert(await page.getByRole("tab", { name: "Activity" }).getAttribute("aria-selected") === "true" && await page.locator("#panel-activity").isVisible(), "Arrow keys must move tab selection");
  await page.getByRole("button", { name: "Month" }).click();
  assert(await page.getByRole("button", { name: "Week" }).getAttribute("aria-pressed") === "false", "Segmented control must keep one pressed button");

  await visit("/demos/table.html");
  const table = await page.locator(".table-scroll").evaluate(async e => {
    e.scrollTop = 120;
    await new Promise(requestAnimationFrame);
    return { scrolled: e.scrollTop, offset: e.querySelector("thead th").getBoundingClientRect().top - e.getBoundingClientRect().top };
  });
  assert(table.scrolled > 0 && table.offset >= 0 && table.offset <= 2, `Table header must stick: ${JSON.stringify(table)}`);

  await page.emulateMedia({ forcedColors: "active" });
  await visit("/demos/inputs.html");
  await page.locator("#title").focus();
  const forced = await page.evaluate(() => ({
    outline: getComputedStyle(document.getElementById("title")).outlineStyle,
    checkbox: getComputedStyle(document.querySelector('input[type="checkbox"]')).appearance
  }));
  assert(forced.outline === "solid" && forced.checkbox === "auto", `Forced colors must keep focus and checked states: ${JSON.stringify(forced)}`);
  await page.emulateMedia({ forcedColors: "none" });

  await visit("/demos/modal.html");
  await page.getByRole("button", { name: "Delete post", exact: true }).click();
  assert(await page.locator("dialog").evaluate(e => e.open), "Modal must open");
  await page.waitForFunction(() => getComputedStyle(document.querySelector("dialog"), "::backdrop").opacity === "1");
  assert(await page.locator("dialog").evaluate(e => getComputedStyle(e, "::backdrop").backgroundColor) === "rgba(0, 0, 0, 0.45)", "Modal backdrop must use --backdrop");
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  assert(await page.locator("dialog").evaluate(e => !e.open), "Modal must close");
  await visit("/demos/tooltip.html");
  await page.keyboard.press("Tab");
  await page.getByRole("tooltip").waitFor({ state: "visible" });
  assert(await page.getByRole("button").getAttribute("aria-describedby") === "demo-tooltip", "Tooltip must describe its trigger");

  // Exercise the shipped fallback even in a browser supporting contrast-color().
  await page.route("**/neo*.css", async route => {
    const response = await route.fetch();
    const body = (await response.text()).replace(/@supports\s*\(color:\s*contrast-color\(white\)\)/g, "@supports (color: unsupported-neo-color(white))");
    await route.fulfill({ response, body });
  });
  try {
    await visit("/demos/app.html");
    for (const scheme of ["light", "dark"]) {
      await page.emulateMedia({ colorScheme: scheme });
      const fallback = await readTheme();
      assert(JSON.stringify(fallback) === JSON.stringify(themes[scheme]), `Contrast fallback differs in ${scheme}: ${JSON.stringify({ native: themes[scheme], fallback })}`);
    }
  } finally {
    await page.unroute("**/neo*.css");
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
  }
  return { pages: paths.length, widths: viewportWidths, themes: "passed", containers: "passed", motion: "passed", interactions: "passed", contrastFallback: "passed", focusContrast: "passed" };
}
