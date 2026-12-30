(() => {
  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  const header = document.getElementById("siteHeader");
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  const views = {
    home: document.getElementById("view-home"),
    artworks: document.getElementById("view-artworks"),
    play: document.getElementById("view-play"),
    about: document.getElementById("view-about"),
    project: document.getElementById("view-project")
  };

  const PLACEHOLDER_TITLE = "更新中 | Updating";
  const PLACEHOLDER_INLINE = "更新中 / Updating";
  const PLACEHOLDER_SUMMARY = "作品资料更新中，敬请期待。\n\nProject details are currently being updated.";

  let activeFilter = "ALL";
  let lightboxItems = [];
  let lightboxIndex = 0;

  // ------------------------------------------------------------------------
  // Built-in artistic SVG placeholder generator (zero broken images offline)
  // ------------------------------------------------------------------------
  const PALETTES = {
    "obsidian-orb": ["#0b0d14", "#1b2440", "#6c8cff", "#dbe6ff"],
    "amber-wave": ["#120d0a", "#3a2214", "#d98a4e", "#ffe3c2"],
    "cobalt-field": ["#070d17", "#112a46", "#3b82f6", "#bae6fd"],
    "prism-grid": ["#0f0b16", "#2c1b47", "#a855f7", "#f0abfc"],
    "emerald-mist": ["#071210", "#12352c", "#34d399", "#d1fae5"],
    "noir-horizon": ["#0c0c0e", "#222228", "#71717a", "#f4f4f5"],
    "crimson-halo": ["#14090c", "#421420", "#f43f5e", "#fecdd3"]
  };

  function resolveMedia(src, label = "") {
    if (!src) return "";
    if (!src.startsWith("placeholder:")) return src;
    const key = src.replace("placeholder:", "");
    const [c0, c1, c2, c3] = PALETTES[key] || PALETTES["obsidian-orb"];
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000">
        <defs>
          <radialGradient id="g1" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stop-color="${c2}" stop-opacity="0.55"/>
            <stop offset="55%" stop-color="${c1}" stop-opacity="0.85"/>
            <stop offset="100%" stop-color="${c0}"/>
          </radialGradient>
          <radialGradient id="g2" cx="72%" cy="68%" r="45%">
            <stop offset="0%" stop-color="${c3}" stop-opacity="0.32"/>
            <stop offset="100%" stop-color="${c0}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="1600" height="1000" fill="${c0}"/>
        <rect width="1600" height="1000" fill="url(#g1)"/>
        <rect width="1600" height="1000" fill="url(#g2)"/>
        <circle cx="800" cy="500" r="240" fill="none" stroke="${c3}" stroke-opacity="0.16" stroke-width="1.5"/>
        <circle cx="800" cy="500" r="360" fill="none" stroke="${c3}" stroke-opacity="0.08" stroke-width="1"/>
        <line x1="160" y1="500" x2="1440" y2="500" stroke="${c3}" stroke-opacity="0.08" stroke-width="1"/>
        <text x="800" y="512" fill="${c3}" fill-opacity="0.45" font-family="sans-serif" font-size="22" letter-spacing="10" text-anchor="middle">${escapeXml(label || key.toUpperCase())}</text>
      </svg>
    `.trim();
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  function escapeXml(str) {
    return String(str).replace(/[<>&'"]/g, (ch) => ({
      "<": "&lt;",
      ">": "&gt;",
      "&": "&amp;",
      "'": "&apos;",
      '"': "&quot;"
    }[ch]));
  }

  function escapeHtml(str) {
    return String(str || "").replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[ch]));
  }

  // ------------------------------------------------------------------------
  // Smart Video Embed Parser (YouTube / Vimeo / Bilibili / Direct MP4)
  // ------------------------------------------------------------------------
  function renderVideoStage(url, poster) {
    if (!url) return "";

    // Direct MP4 / WebM
    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url)) {
      return `
        <div class="video-stage">
          <video controls playsinline preload="metadata" poster="${escapeHtml(resolveMedia(poster))}">
            <source src="${escapeHtml(url)}" type="video/mp4" />
          </video>
        </div>
      `;
    }

    // YouTube
    const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/);
    if (ytMatch) {
      return `
        <div class="video-stage">
          <iframe src="https://www.youtube.com/embed/${ytMatch[1]}?rel=0" allowfullscreen allow="autoplay; fullscreen; picture-in-picture"></iframe>
        </div>
      `;
    }

    // Vimeo
    const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (vimeoMatch) {
      return `
        <div class="video-stage">
          <iframe src="https://player.vimeo.com/video/${vimeoMatch[1]}?title=0&byline=0&portrait=0" allowfullscreen allow="autoplay; fullscreen; picture-in-picture"></iframe>
        </div>
      `;
    }

    // Bilibili
    const biliMatch = url.match(/(BV[0-9A-Za-z]+)/);
    if (biliMatch) {
      return `
        <div class="video-stage">
          <iframe src="https://player.bilibili.com/player.html?bvid=${biliMatch[1]}&high_quality=1&danmaku=0" allowfullscreen scrolling="no"></iframe>
        </div>
      `;
    }

    return "";
  }

  // ------------------------------------------------------------------------
  // Site Chrome (Header, Hero, Footer)
  // ------------------------------------------------------------------------
  function initSiteChrome() {
    const s = data.site;
    document.title = s.title || s.brand;
    document.getElementById("brandName").textContent = s.brand;
    document.getElementById("heroTitle").textContent = s.heroTitle;
    document.getElementById("heroSubtitle").textContent = s.heroSubtitle;

    const heroMedia = document.getElementById("heroMedia");
    if (s.heroVideo) {
      heroMedia.innerHTML = `<video autoplay muted loop playsinline poster="${escapeHtml(resolveMedia(s.heroPoster))}"><source src="${escapeHtml(s.heroVideo)}" type="video/mp4" /></video>`;
    } else if (s.heroPoster) {
      heroMedia.innerHTML = `<img src="${escapeHtml(resolveMedia(s.heroPoster))}" alt="${escapeHtml(s.brand)}" />`;
    } else {
      heroMedia.innerHTML = `<div class="hero-ambient"></div>`;
    }

    document.getElementById("footerCopy").textContent = s.copyright;
    const emailEl = document.getElementById("footerEmail");
    emailEl.textContent = s.email;
    emailEl.href = `mailto:${s.email}`;

    const socialsEl = document.getElementById("footerSocials");
    socialsEl.innerHTML = (s.socials || [])
      .filter((item) => item.url && item.url !== "#")
      .map((item) => `<a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.label)}</a>`)
      .join('<span class="footer-sep">|</span>');
  }

  // ------------------------------------------------------------------------
  // Project Card Rendering (with Dual-Image / Hover-Video Swap)
  // ------------------------------------------------------------------------
  function createProjectCard(p) {
    const displayTitle = (p.title || "").trim() || PLACEHOLDER_TITLE;
    const displayCat = (p.category || "").trim() || PLACEHOLDER_INLINE;
    const displayYear = (p.year || "").trim() || PLACEHOLDER_INLINE;
    const primarySrc = p.cover
      ? resolveMedia(p.cover, displayTitle)
      : resolveMedia("placeholder:noir-horizon", "更新中 / UPDATING");
    const hasHoverVideo = Boolean(p.hoverVideo);
    const hasHoverImg = Boolean(p.hoverCover);

    let hoverEl = "";
    if (hasHoverVideo) {
      hoverEl = `<video class="media-hover" muted loop playsinline preload="none"><source src="${escapeHtml(p.hoverVideo)}" type="video/mp4" /></video>`;
    } else if (hasHoverImg) {
      hoverEl = `<img class="media-hover" src="${escapeHtml(resolveMedia(p.hoverCover, displayCat))}" alt="${escapeHtml(displayTitle)}" loading="lazy" />`;
    }

    const hasVideo = Boolean(p.videoUrl || p.hoverVideo || (Array.isArray(p.videoUrls) && p.videoUrls.length));
    const badge = hasVideo ? `<span class="card-badge">VIDEO</span>` : "";

    return `
      <a class="project-card" href="#project/${encodeURIComponent(p.id)}" data-project-id="${escapeHtml(p.id)}">
        <div class="card-media">
          <img class="media-primary" src="${escapeHtml(primarySrc)}" alt="${escapeHtml(displayTitle)}" loading="lazy" />
          ${hoverEl}
          ${badge}
        </div>
        <div class="card-meta">
          <h3 class="card-title">${escapeHtml(displayTitle)}</h3>
          <p class="card-sub">${escapeHtml(displayCat)}, ${escapeHtml(displayYear)}</p>
        </div>
      </a>
    `;
  }

  function bindHoverVideos(container) {
    container.querySelectorAll(".project-card").forEach((card) => {
      const vid = card.querySelector("video.media-hover");
      if (!vid) return;
      card.addEventListener("mouseenter", () => vid.play().catch(() => {}));
      card.addEventListener("mouseleave", () => {
        vid.pause();
        vid.currentTime = 0;
      });
    });
  }

  function renderHome() {
    const featured = data.projects.filter((p) => p.featured);
    const grid = document.getElementById("featuredGrid");
    grid.innerHTML = featured.map(createProjectCard).join("");
    bindHoverVideos(grid);
  }

  function renderArtworks() {
    const categories = ["ALL", ...new Set(data.projects.map((p) => p.category))];
    const filterBar = document.getElementById("artworkFilters");
    filterBar.innerHTML = categories
      .map(
        (cat) =>
          `<button class="filter-btn ${cat === activeFilter ? "active" : ""}" data-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
      )
      .join("");

    filterBar.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.cat;
        renderArtworks();
      });
    });

    const filtered =
      activeFilter === "ALL"
        ? data.projects
        : data.projects.filter((p) => p.category === activeFilter);
    const grid = document.getElementById("artworksGrid");
    grid.innerHTML = filtered.map(createProjectCard).join("");
    bindHoverVideos(grid);
  }

  function renderPlay() {
    const grid = document.getElementById("playGrid");
    const items = data.play || [];
    grid.innerHTML = items
      .map((item, idx) => {
        const media = item.video
          ? `<video autoplay muted loop playsinline><source src="${escapeHtml(item.video)}" type="video/mp4" /></video>`
          : `<img src="${escapeHtml(resolveMedia(item.src, item.title))}" alt="${escapeHtml(item.title)}" loading="lazy" />`;
        return `
          <article class="play-item" data-play-index="${idx}">
            <div class="play-media">${media}</div>
            <div class="play-caption">
              <span>${escapeHtml(item.title)}</span>
              <span>${escapeHtml(item.year)}</span>
            </div>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll(".play-item").forEach((el) => {
      el.addEventListener("click", () => {
        const idx = Number(el.dataset.playIndex);
        const imageItems = items
          .filter((i) => !i.video)
          .map((i) => ({ src: resolveMedia(i.src, i.title), caption: `${i.title} (${i.year})` }));
        const clicked = items[idx];
        if (!clicked || clicked.video) return;
        const targetSrc = resolveMedia(clicked.src, clicked.title);
        const lbIdx = imageItems.findIndex((i) => i.src === targetSrc);
        openLightbox(imageItems, Math.max(0, lbIdx));
      });
    });
  }

  function renderAbout() {
    const a = data.about;
    const s = data.site;
    const el = document.getElementById("aboutContent");
    const portraitHtml = a.portrait
      ? `<div class="about-portrait"><img src="${escapeHtml(resolveMedia(a.portrait))}" alt="${escapeHtml(a.name)}" /></div>`
      : "";
    el.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">ABOUT</h1>
      </div>
      <div class="about-grid">
        <div>
          ${portraitHtml}
          <h2 style="margin:0 0 8px;font-weight:500;font-size:22px;letter-spacing:0.06em;">${escapeHtml(a.name)}</h2>
          <p style="margin:0 0 24px;color:var(--text-muted);font-size:14px;">${escapeHtml(a.role)}</p>
          <p class="about-bio">${escapeHtml(a.bio)}</p>
          <div class="contact-links">
            <a href="mailto:${escapeHtml(s.email)}">${escapeHtml(s.email)}</a>
            ${(s.socials || [])
              .filter((soc) => soc.url && soc.url !== "#" && !soc.url.startsWith("mailto:"))
              .map((soc) => `<a href="${escapeHtml(soc.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(soc.label)}</a>`)
              .join("")}
          </div>
        </div>
        <div>
          <div class="cv-block">
            <h3>Exhibitions</h3>
            <ul class="cv-list">
              ${(a.exhibitions || [])
                .map((row) => `<li><span class="cv-year">${escapeHtml(row.year)}</span><span>${escapeHtml(row.text)}</span></li>`)
                .join("")}
            </ul>
          </div>
          <div class="cv-block">
            <h3>Education &amp; Focus</h3>
            <ul class="cv-list">
              ${(a.capabilities || [])
                .map((row) => `<li><span class="cv-year">${escapeHtml(row.year)}</span><span>${escapeHtml(row.text)}</span></li>`)
                .join("")}
            </ul>
          </div>
        </div>
      </div>
    `;
  }

  function renderProjectDetail(id) {
    const idx = data.projects.findIndex((p) => p.id === id);
    const p = data.projects[idx];
    if (!p) {
      location.hash = "#artworks";
      return;
    }

    const prev = idx > 0 ? data.projects[idx - 1] : null;
    const next = idx < data.projects.length - 1 ? data.projects[idx + 1] : null;

    const displayTitle = (p.title || "").trim() || PLACEHOLDER_TITLE;
    const displayCat = (p.category || "").trim() || PLACEHOLDER_INLINE;
    const displayYear = (p.year || "").trim() || PLACEHOLDER_INLINE;
    const displaySummary = (p.summary || "").trim() || PLACEHOLDER_SUMMARY;

    const specsHtml = Object.entries(p.specs || {})
      .map(
        ([k, v]) => `
        <div class="spec-row">
          <div class="spec-label">${escapeHtml(k)}</div>
          <div>${escapeHtml((String(v || "").trim()) || PLACEHOLDER_INLINE)}</div>
        </div>
      `
      )
      .join("");

    const gallery = p.gallery && p.gallery.length
      ? p.gallery
      : [{
          src: p.cover || "placeholder:noir-horizon",
          caption: p.cover ? displayTitle : "更新中 / Updating",
          wide: true
        }];
    const galleryHtml = gallery
      .map(
        (img, i) => `
        <figure class="gallery-item ${img.wide ? "wide" : ""}" data-gal-idx="${i}" data-wide="${img.wide ? "true" : "false"}">
          <img src="${escapeHtml(resolveMedia(img.src, img.caption || displayTitle))}" alt="${escapeHtml(img.caption || displayTitle)}" />
          ${img.caption ? `<figcaption>${escapeHtml(img.caption)}</figcaption>` : ""}
        </figure>
      `
      )
      .join("");

    const videoList = Array.isArray(p.videoUrls) && p.videoUrls.length
      ? p.videoUrls
      : p.videoUrl
        ? [p.videoUrl]
        : [];
    const videosHtml = videoList.map((u) => renderVideoStage(u, p.cover)).join("");

    const el = document.getElementById("projectDetail");
    el.innerHTML = `
      <a href="#artworks" class="back-link">&larr; Back to Artworks</a>
      <div class="detail-head">
        <div>
          <h1 class="detail-title">${escapeHtml(displayTitle)}</h1>
          <p class="detail-meta-line">${escapeHtml(displayCat)}, ${escapeHtml(displayYear)}</p>
          <p class="detail-summary">${escapeHtml(displaySummary)}</p>
        </div>
        <div class="detail-specs">${specsHtml}</div>
      </div>
      ${videosHtml}
      <div class="detail-gallery" id="detailGallery">${galleryHtml}</div>
      <div class="detail-pager">
        ${
          prev
            ? `<a class="pager-link prev" href="#project/${encodeURIComponent(prev.id)}"><span class="pager-dir">&larr; Previous</span><span class="pager-name">${escapeHtml(prev.title)}</span></a>`
            : `<span></span>`
        }
        ${
          next
            ? `<a class="pager-link next" href="#project/${encodeURIComponent(next.id)}"><span class="pager-dir">Next &rarr;</span><span class="pager-name">${escapeHtml(next.title)}</span></a>`
            : ""
        }
      </div>
    `;

    const lbList = gallery.map((img) => ({
      src: resolveMedia(img.src, img.caption || p.title),
      caption: img.caption || p.title
    }));
    el.querySelectorAll(".gallery-item").forEach((fig) => {
      fig.addEventListener("click", () => openLightbox(lbList, Number(fig.dataset.galIdx)));
    });

    setupDynamicGallery(el.querySelector(".detail-gallery"));
  }

  function setupDynamicGallery(container) {
    if (!container) return;
    const items = Array.from(container.querySelectorAll(".gallery-item"));
    if (!items.length) return;

    let rafId = null;

    function getRatio(fig) {
      const img = fig.querySelector("img");
      if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
        return img.naturalWidth / img.naturalHeight;
      }
      return 1.5;
    }

    function packBuffer(buf, rows) {
      let i = 0;
      while (i < buf.length) {
        const rem = buf.length - i;
        if (rem === 3) {
          const sum3 = buf[i].ratio + buf[i + 1].ratio + buf[i + 2].ratio;
          if (sum3 <= 4.8) {
            rows.push(buf.slice(i, i + 3));
            i += 3;
            continue;
          }
        }
        if (rem >= 3) {
          const sum3 = buf[i].ratio + buf[i + 1].ratio + buf[i + 2].ratio;
          if (sum3 <= 2.7) {
            rows.push(buf.slice(i, i + 3));
            i += 3;
            continue;
          }
        }
        if (rem >= 2) {
          rows.push(buf.slice(i, i + 2));
          i += 2;
        } else {
          rows.push([buf[i]]);
          i += 1;
        }
      }
    }

    function layout() {
      rafId = null;
      const entries = items.map((fig) => ({
        fig,
        ratio: getRatio(fig),
        wide: fig.dataset.wide === "true"
      }));

      const rows = [];
      let buf = [];
      for (const entry of entries) {
        if (entry.wide || entry.ratio >= 2.2) {
          if (buf.length) {
            packBuffer(buf, rows);
            buf = [];
          }
          rows.push([entry]);
        } else {
          buf.push(entry);
        }
      }
      if (buf.length) {
        packBuffer(buf, rows);
      }

      const frag = document.createDocumentFragment();
      for (const row of rows) {
        const rowEl = document.createElement("div");
        rowEl.className = "gallery-row";

        if (row.length === 1) {
          const { fig, ratio } = row[0];
          if (ratio < 0.9) {
            rowEl.classList.add("solo-portrait");
            fig.style.flex = "";
          } else {
            fig.style.flex = "1 1 100%";
          }
          rowEl.appendChild(fig);
        } else {
          for (const { fig, ratio } of row) {
            fig.style.flex = `${ratio.toFixed(4)} 1 0%`;
            rowEl.appendChild(fig);
          }
        }

        frag.appendChild(rowEl);
      }

      container.innerHTML = "";
      container.appendChild(frag);
    }

    function scheduleLayout() {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(layout);
    }

    layout();

    items.forEach((fig) => {
      const img = fig.querySelector("img");
      if (img && !img.complete) {
        img.addEventListener("load", scheduleLayout, { once: true });
      }
    });
  }

  // ------------------------------------------------------------------------
  // Lightbox
  // ------------------------------------------------------------------------
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");

  function openLightbox(items, index) {
    if (!items.length) return;
    lightboxItems = items;
    lightboxIndex = index;
    updateLightbox();
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function updateLightbox() {
    const cur = lightboxItems[lightboxIndex];
    if (!cur) return;
    lightboxImg.src = cur.src;
    lightboxImg.alt = cur.caption || "";
    lightboxCaption.textContent = cur.caption || "";
  }

  document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
  document.getElementById("lightboxPrev").addEventListener("click", () => {
    lightboxIndex = (lightboxIndex - 1 + lightboxItems.length) % lightboxItems.length;
    updateLightbox();
  });
  document.getElementById("lightboxNext").addEventListener("click", () => {
    lightboxIndex = (lightboxIndex + 1) % lightboxItems.length;
    updateLightbox();
  });
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") {
      lightboxIndex = (lightboxIndex - 1 + lightboxItems.length) % lightboxItems.length;
      updateLightbox();
    }
    if (e.key === "ArrowRight") {
      lightboxIndex = (lightboxIndex + 1) % lightboxItems.length;
      updateLightbox();
    }
  });

  // ------------------------------------------------------------------------
  // Hash Router
  // ------------------------------------------------------------------------
  function handleRoute() {
    const raw = (location.hash || "#home").replace(/^#/, "");
    let route = "home";
    let param = null;

    if (raw.startsWith("project/")) {
      route = "project";
      param = decodeURIComponent(raw.slice("project/".length));
    } else if (views[raw]) {
      route = raw;
    }

    Object.entries(views).forEach(([key, el]) => {
      el.hidden = key !== route;
    });

    document.querySelectorAll(".main-nav a").forEach((a) => {
      const target = a.dataset.route;
      a.classList.toggle("active", target === route || (route === "project" && target === "artworks"));
    });

    header.classList.toggle("solid", route !== "home");

    if (route === "project" && param) {
      renderProjectDetail(param);
    }

    closeMobileNav();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  // Mobile Menu & Scroll Events
  function closeMobileNav() {
    menuToggle.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    mobileNav.classList.remove("open");
    mobileNav.setAttribute("aria-hidden", "true");
  }

  menuToggle.addEventListener("click", () => {
    const isOpen = mobileNav.classList.toggle("open");
    menuToggle.classList.toggle("open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    mobileNav.setAttribute("aria-hidden", String(!isOpen));
  });

  mobileNav.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMobileNav));

  document.getElementById("backToTop").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  window.addEventListener("scroll", () => {
    header.classList.toggle("scrolled", window.scrollY > 40);
  });

  window.addEventListener("hashchange", handleRoute);

  // Boot
  initSiteChrome();
  renderHome();
  renderArtworks();
  renderPlay();
  renderAbout();
  handleRoute();
})();
