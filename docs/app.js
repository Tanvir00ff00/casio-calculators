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
    windows: "Casio-Calculators.exe",
    android: "Casio-Calculators.apk",
  };
  const assetNames = { ...defaultAssets, ...config.assets };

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

    status.textContent = "Checking the latest GitHub release…";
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
          "The first GitHub release has not been published yet.";
        return;
      }
      if (!response.ok) throw new Error("Release metadata unavailable");
      const release = await response.json();
      const missing = [];
      for (const [platform, name] of Object.entries(assetNames)) {
        const asset = (release.assets || []).find((item) => item.name === name);
        if (!asset) {
          missing.push(platform === "windows" ? "Windows" : "Android");
          disableDownload(platform);
          continue;
        }
        const url = new URL(asset.browser_download_url);
        if (url.protocol !== "https:" || url.hostname !== "github.com") {
          disableDownload(platform);
          missing.push(platform === "windows" ? "Windows" : "Android");
          continue;
        }
        enableDownload(platform, url.href);
        const size = document.querySelector(`[data-size="${platform}"]`);
        if (size && Number.isFinite(asset.size))
          size.textContent = `${(asset.size / 1000000).toFixed(1)} MB`;
      }
      const version = release.tag_name || release.name || config.buildVersion;
      status.textContent = missing.length
        ? `Release ${version}. ${missing.join(" and ")} download is not attached yet.`
        : `Latest release ${version} · Free download from GitHub`;
    } catch {
      status.textContent = `Current packaged build v${config.buildVersion || "1.0.0"}. Open Release notes to check the latest version.`;
    } finally {
      clearTimeout(timeout);
    }
  }

  connectReleases();
})();
