(() => {
  const search = document.querySelector("#model-search");
  const cards = [...document.querySelectorAll(".model-card")];
  const filters = [
    ...document.querySelectorAll(".family-filters [data-family]"),
  ];
  const count = document.querySelector("#model-count");
  const empty = document.querySelector("#empty-state");
  const grid = document.querySelector("#model-grid");
  let activeFamily = "all";

  function normalize(value) {
    return value
      .normalize("NFKD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]/gu, "");
  }

  function filterModels() {
    const terms = search.value
      .trim()
      .split(/\s+/)
      .map(normalize)
      .filter(Boolean);
    let visible = 0;
    for (const card of cards) {
      const familyMatches =
        activeFamily === "all" || card.dataset.family === activeFamily;
      const searchMatches = terms.every((term) =>
        card.dataset.search.includes(term),
      );
      card.hidden = !(familyMatches && searchMatches);
      if (!card.hidden) visible += 1;
    }
    count.textContent = `Showing ${visible} of ${cards.length} profiles`;
    empty.hidden = visible > 0;
    grid.hidden = visible === 0;
    grid.scrollTop = 0;
  }

  function chooseFamily(family) {
    activeFamily = family;
    for (const button of filters) {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.family === family),
      );
    }
    filterModels();
  }

  for (const button of filters) {
    button.addEventListener("click", () => chooseFamily(button.dataset.family));
  }
  search.addEventListener("input", filterModels);
  document.querySelector("#reset-search").addEventListener("click", () => {
    search.value = "";
    chooseFamily("all");
    search.focus();
  });

  const config = window.SITE_CONFIG || {};
  const status = document.querySelector("#release-status");
  const defaultAssets = {
    windowsInstaller: "Casio-Calculators-Setup.exe",
    windows: "Casio-Calculators.exe",
    android: "Casio-Calculators.apk",
    linuxDeb: "Casio-Calculators.deb",
    linux: "Casio-Calculators-Linux-x64.tar.gz",
  };
  const assetNames = { ...defaultAssets, ...config.assets };
  const downloadLabels = {
    windowsInstaller: "Windows Installer",
    windows: "Windows Portable",
    android: "Android",
    linuxDeb: "Linux Package",
    linux: "Linux Portable",
  };

  const ICON_DOWNLOAD =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>';
  const ICON_WINDOWS =
    '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="2" width="9.2" height="9.2" rx="1.2"/><rect x="12.8" y="2" width="9.2" height="9.2" rx="1.2"/><rect x="2" y="12.8" width="9.2" height="9.2" rx="1.2"/><rect x="12.8" y="12.8" width="9.2" height="9.2" rx="1.2"/></svg>';
  const ICON_ANDROID =
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.523 15.341a1.05 1.05 0 1 1-1.05-1.05 1.05 1.05 0 0 1 1.05 1.05zm-9.046 0a1.05 1.05 0 1 1-1.05-1.05 1.05 1.05 0 0 1 1.05 1.05zm9.4-4.294 1.88-3.257a.4.4 0 0 0-.693-.4l-1.91 3.307a11.7 11.7 0 0 0-10.308 0L4.936 7.39a.4.4 0 0 0-.693.4l1.88 3.257A10.95 10.95 0 0 0 1 19.6h22a10.95 10.95 0 0 0-5.123-8.553z"/></svg>';

  function detectVisitorPlatform() {
    const uaDataPlatform = String(
      (navigator.userAgentData && navigator.userAgentData.platform) || "",
    ).toLowerCase();
    const ua = String(navigator.userAgent || "").toLowerCase();
    const plat = String(navigator.platform || "").toLowerCase();
    if (uaDataPlatform.includes("android") || ua.includes("android")) {
      return "android";
    }
    if (
      uaDataPlatform.includes("windows") ||
      ua.includes("windows") ||
      plat.includes("win")
    ) {
      return "windowsInstaller";
    }
    return null;
  }

  const detectedPlatform = detectVisitorPlatform();

  function applySmartDownload(platformKey, url) {
    const navBtn = document.querySelector('[data-smart-download="nav"]');
    const heroBtn = document.querySelector('[data-smart-download="hero"]');
    const heroNote = document.querySelector("[data-smart-note]");
    if (!platformKey || !url) return;

    if (platformKey === "android") {
      if (navBtn) {
        navBtn.href = url;
        navBtn.setAttribute(
          "aria-label",
          "Download Casio Calculators for Android (.APK)",
        );
        const icon = navBtn.querySelector(".smart-dl-icon");
        const label = navBtn.querySelector(".smart-dl-label");
        if (icon) icon.innerHTML = ICON_ANDROID;
        if (label) label.textContent = "Download APK ↓";
      }
      if (heroBtn) {
        heroBtn.href = url;
        const icon = heroBtn.querySelector(".smart-dl-icon");
        const label = heroBtn.querySelector(".smart-dl-label");
        if (icon) icon.innerHTML = ICON_ANDROID;
        if (label) label.textContent = "Download for Android ↓";
      }
      if (heroNote) {
        heroNote.innerHTML =
          'Android 10+ ARM64 <span aria-hidden="true">·</span> Direct APK download <span aria-hidden="true">·</span> 57 models offline';
      }
    } else if (platformKey === "windowsInstaller") {
      if (navBtn) {
        navBtn.href = url;
        navBtn.setAttribute(
          "aria-label",
          "Download Casio Calculators Windows Installer (.EXE)",
        );
        const icon = navBtn.querySelector(".smart-dl-icon");
        const label = navBtn.querySelector(".smart-dl-label");
        if (icon) icon.innerHTML = ICON_WINDOWS;
        if (label) label.textContent = "Download Setup ↓";
      }
      if (heroBtn) {
        heroBtn.href = url;
        const icon = heroBtn.querySelector(".smart-dl-icon");
        const label = heroBtn.querySelector(".smart-dl-label");
        if (icon) icon.innerHTML = ICON_WINDOWS;
        if (label) label.textContent = "Download for Windows ↓";
      }
      if (heroNote) {
        heroNote.innerHTML =
          'Windows 10 / 11 Installer <span aria-hidden="true">·</span> <a href="#downloads" style="text-decoration:underline;text-underline-offset:3px">Portable edition also available</a>';
      }
    } else if (navBtn) {
      const icon = navBtn.querySelector(".smart-dl-icon");
      if (icon) icon.innerHTML = ICON_DOWNLOAD;
    }
  }

  function resolveRepository() {
    const configured = String(config.repository || "").trim();
    if (configured) {
      return /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(configured)
        ? configured
        : "";
    }
    const pagesHost = location.hostname.match(/^([a-z0-9-]+)\.github\.io$/i);
    if (!pagesHost) return "";
    const owner = pagesHost[1];
    const firstPath = decodeURIComponent(
      location.pathname.split("/").filter(Boolean)[0] || "",
    );
    const repository =
      firstPath && !firstPath.includes(".") ? firstPath : `${owner}.github.io`;
    return `${owner}/${repository}`;
  }

  function enableDownload(platform, url) {
    for (const link of document.querySelectorAll(
      `[data-download="${platform}"]`,
    )) {
      link.href = url;
      link.removeAttribute("aria-disabled");
      link.removeAttribute("tabindex");
    }
    if (platform === detectedPlatform) {
      applySmartDownload(platform, url);
    }
  }

  function disableDownload(platform) {
    for (const link of document.querySelectorAll(
      `[data-download="${platform}"]`,
    )) {
      link.removeAttribute("href");
      link.setAttribute("aria-disabled", "true");
      link.setAttribute("tabindex", "-1");
    }
  }

  async function connectReleases() {
    const repository = resolveRepository();
    if (!repository) return;
    const base = `https://github.com/${repository}`;
    const releaseUrl = `${base}/releases/latest`;
    for (const link of document.querySelectorAll("[data-repository-link]")) {
      link.href = base;
      link.hidden = false;
    }
    for (const link of document.querySelectorAll("[data-release-link]")) {
      link.href = releaseUrl;
      link.hidden = false;
    }
    for (const platform of Object.keys(assetNames)) {
      enableDownload(
        platform,
        `${releaseUrl}/download/${encodeURIComponent(assetNames[platform])}`,
      );
    }

    status.textContent = "Checking the latest version...";
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(
        `https://api.github.com/repos/${repository}/releases/latest`,
        {
          headers: { Accept: "application/vnd.github+json" },
          credentials: "omit",
          signal: controller.signal,
        },
      );
      if (response.status === 404) {
        for (const platform of Object.keys(assetNames))
          disableDownload(platform);
        status.textContent =
          "Downloads are temporarily unavailable. Please try again later.";
        return;
      }
      if (!response.ok) throw new Error("Release metadata unavailable");
      const release = await response.json();
      const missing = [];
      for (const [platform, name] of Object.entries(assetNames)) {
        const asset = (release.assets || []).find((item) => item.name === name);
        const label = downloadLabels[platform] || platform;
        if (!asset) {
          missing.push(label);
          disableDownload(platform);
          continue;
        }
        const url = new URL(asset.browser_download_url);
        if (url.protocol !== "https:" || url.hostname !== "github.com") {
          disableDownload(platform);
          missing.push(label);
          continue;
        }
        enableDownload(platform, url.href);
        for (const size of document.querySelectorAll(
          `[data-size="${platform}"]`,
        )) {
          if (Number.isFinite(asset.size))
            size.textContent = `${(asset.size / 1000000).toFixed(1)} MB`;
        }
      }
      const version = release.tag_name || release.name || config.buildVersion;
      status.textContent = missing.length
        ? `Release ${version}. ${missing.join(" and ")} download is not attached yet.`
        : `Latest version ${version} - Free Windows, Android, and Linux downloads`;
    } catch {
      status.textContent = `Version ${config.buildVersion || "1.2.1"} · Free Windows, Android, and Linux downloads.`;
    } finally {
      clearTimeout(timeout);
    }
  }

  connectReleases();
})();
