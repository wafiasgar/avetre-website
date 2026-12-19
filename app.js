(function () {
  "use strict";

  /* ---------- Hero video: respect reduced motion, fall back to the poster ---------- */
  var heroVideo = document.getElementById("hero-video");
  if (heroVideo) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      heroVideo.removeAttribute("autoplay");
      heroVideo.pause();
    } else {
      var playAttempt = heroVideo.play();
      if (playAttempt && typeof playAttempt.catch === "function") playAttempt.catch(function () {});
    }
  }

  /* ---------- Our homes: per-card photo carousel + lightbox ---------- */
  var homes = [
    { name: "Grace Bay Pavilion", city: "Providenciales, Turks & Caicos", photos: ["grace-1", "grace-2", "grace-3"], page: "grace-bay-pavilion.html" },
    { name: "Colombier House", city: "Gustavia, St. Barts", photos: ["colombier-1", "colombier/colombier-2.jpg", "colombier-3", "colombier-4"], page: "colombier-house.html" },
    { name: "Pink Sands Courtyard", city: "Harbour Island, Bahamas", photos: ["pinksands-1", "pinksands-2", "pinksands-3", "pinksands-4"], page: "pink-sands-courtyard.html" }
  ];
  function photoUrl(seed) {
    // a seed with its own extension (e.g. a colour-corrected .jpg) is used as given
    return "img/" + seed + (seed.indexOf(".") > -1 ? "" : ".webp");
  }
  var grid = document.getElementById("homes-grid");
  var lightbox = document.getElementById("home-lightbox");
  var lightboxImage = document.getElementById("lightbox-image");
  var lightboxTitle = document.getElementById("lightbox-title");
  var lightboxCount = document.getElementById("lightbox-count");
  var lightboxState = { home: null, index: 0 };

  homes.forEach(function (home) {
    home.index = 0;
    var card = document.createElement("article");
    card.className = "home-card";
    var thumbs = home.photos.map(function (seed, i) {
      return '<button type="button" aria-label="Show ' + home.name + ' photo ' + (i + 1) + '" aria-pressed="' + (i === 0) + '" data-index="' + i + '">' +
        '<img src="' + photoUrl(seed) + '" alt="" loading="lazy" width="160" height="110" /></button>';
    }).join("");
    card.innerHTML =
      '<div class="home-card-image">' +
        (home.page
          ? '<a class="home-photo-open" href="' + home.page + '" aria-label="View ' + home.name + '">'
          : '<button type="button" class="home-photo-open" aria-label="Enlarge ' + home.name + ' photo">') +
          '<img src="' + photoUrl(home.photos[0]) + '" alt="' + home.name + '" loading="lazy" width="1600" height="1067" />' +
        (home.page ? '</a>' : '</button>') +
        // the photo count doubles as the way into the full-screen gallery
        '<button type="button" class="home-photo-count" aria-label="Enlarge ' + home.name + ' photos">1 / ' + home.photos.length + '<span aria-hidden="true">↗</span></button>' +
        '<button type="button" class="home-photo-nav home-photo-nav--previous" aria-label="Previous ' + home.name + ' photo">' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></button>' +
        '<button type="button" class="home-photo-nav home-photo-nav--next" aria-label="Next ' + home.name + ' photo">' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button>' +
      '</div>' +
      '<div class="home-card-info"><p>' + home.city + '</p><h3>' +
        (home.page ? '<a href="' + home.page + '">' + home.name + '</a>' : home.name) + '</h3>' +
        (home.page ? '<a class="home-card-link" href="' + home.page + '">View the home<span aria-hidden="true">→</span></a>' : '') +
      '</div>' +
      '<div class="home-thumbnails" aria-label="' + home.name + ' photos">' + thumbs + '</div>';
    grid.appendChild(card);

    var mainImg = card.querySelector(".home-photo-open img");
    var count = card.querySelector(".home-photo-count");
    var thumbButtons = card.querySelectorAll(".home-thumbnails button");

    function show(i) {
      home.index = (i + home.photos.length) % home.photos.length;
      mainImg.src = photoUrl(home.photos[home.index]);
      count.innerHTML = (home.index + 1) + " / " + home.photos.length + '<span aria-hidden="true">↗</span>';
      thumbButtons.forEach(function (b, j) { b.setAttribute("aria-pressed", String(j === home.index)); });
      if (lightbox.open && lightboxState.home === home) renderLightbox();
    }
    home.show = show;

    card.querySelector(".home-photo-nav--previous").addEventListener("click", function () { show(home.index - 1); });
    card.querySelector(".home-photo-nav--next").addEventListener("click", function () { show(home.index + 1); });
    thumbButtons.forEach(function (b) {
      b.addEventListener("click", function () { show(Number(b.dataset.index)); });
    });
    function openGallery() {
      lightboxState.home = home;
      renderLightbox();
      if (typeof lightbox.showModal === "function") lightbox.showModal();
    }
    count.addEventListener("click", openGallery);
    // homes without their own page keep the photo itself as the way into the gallery
    if (!home.page) card.querySelector(".home-photo-open").addEventListener("click", openGallery);
  });

  /* Market pills: scroll to the matching home and flash a ring around it */
  document.querySelectorAll(".market-pill").forEach(function (pill) {
    pill.addEventListener("click", function () {
      var card = grid.children[Number(pill.dataset.home)];
      if (!card) return;
      var top = card.getBoundingClientRect().top + window.scrollY - 130;
      window.scrollTo({ top: top, behavior: "smooth" });
      card.classList.add("home-card--highlight");
      window.setTimeout(function () { card.classList.remove("home-card--highlight"); }, 1800);
    });
  });

  function renderLightbox() {
    var home = lightboxState.home;
    lightboxImage.src = photoUrl(home.photos[home.index]);
    lightboxImage.alt = home.name + " photo " + (home.index + 1);
    lightboxTitle.textContent = home.name;
    lightboxCount.textContent = (home.index + 1) + " / " + home.photos.length;
  }
  document.getElementById("lightbox-close").addEventListener("click", function () { lightbox.close(); });
  document.getElementById("lightbox-prev").addEventListener("click", function () { lightboxState.home.show(lightboxState.home.index - 1); });
  document.getElementById("lightbox-next").addEventListener("click", function () { lightboxState.home.show(lightboxState.home.index + 1); });
  lightbox.addEventListener("click", function (e) { if (e.target === lightbox) lightbox.close(); });

  /* ---------- Earnings calculator ---------- */
  // Illustration only: every input is adjustable, and defaults are starting points, not market data.
  var AVETRE_FEE = 0.20;
  var REV_MIN = 100000, REV_MAX = 1500000;   // annual booking revenue slider (log scale)
  var RATE_MIN = 10000, RATE_MAX = 150000;   // weekly rate slider (log scale)
  var mode = "agency";

  var revenueInput = document.getElementById("roi-revenue");
  var commissionInput = document.getElementById("roi-commission");
  var retainerInput = document.getElementById("roi-retainer");
  var rateInput = document.getElementById("roi-rate");
  var weeksInput = document.getElementById("roi-weeks");
  var sliders = [revenueInput, commissionInput, retainerInput, rateInput, weeksInput];
  var calculator = document.getElementById("roi-calculator");
  var AGENCY_LABEL = "more each year than paying an agency commission plus a separate management retainer";

  function money(n) { return "$" + Math.round(n).toLocaleString("en-US"); }
  function setProgress(input) {
    var pct = ((input.value - input.min) / (input.max - input.min)) * 100;
    input.style.setProperty("--range-progress", pct + "%");
  }
  function logSlider(v, min, max, round) {
    var r = min * Math.pow(max / min, v / 100);
    return Math.round(r / round) * round;
  }
  function setText(id, text) { document.getElementById(id).textContent = text; }

  function render() {
    sliders.forEach(setProgress);
    var revenue = logSlider(Number(revenueInput.value), REV_MIN, REV_MAX, 5000);
    var commission = Number(commissionInput.value) / 100;
    var retainer = Number(retainerInput.value);
    var rate = logSlider(Number(rateInput.value), RATE_MIN, RATE_MAX, 500);
    var weeks = Number(weeksInput.value);
    setText("roi-revenue-value", money(revenue));
    setText("roi-commission-value", commissionInput.value + "%");
    setText("roi-retainer-value", money(retainer) + "/mo");
    setText("roi-rate-value", money(rate));
    setText("roi-weeks-value", weeks + " weeks");

    if (mode === "agency") {
      var current = revenue * commission + retainer * 12;
      var ours = revenue * AVETRE_FEE;
      var diff = current - ours;
      var saves = diff >= 0;
      setText("roi-result-heading", saves ? "You keep" : "Avetre costs");
      setText("roi-number", money(Math.abs(diff)));
      setText("roi-agency-label", saves ? AGENCY_LABEL
        : "more each year than your current setup. Your review will show whether stronger pricing and booking reach cover it.");
      setText("roi-cell-1-label", "Agency + retainer");  setText("roi-cell-1", money(current));
      setText("roi-cell-2-label", "Avetre fee");         setText("roi-cell-2", money(ours));
      setText("roi-cell-3-label", "Monthly difference"); setText("roi-cell-3", money(Math.abs(diff) / 12));
    } else {
      var gross = rate * weeks;
      var fee = gross * AVETRE_FEE;
      setText("roi-result-heading", "You keep");
      setText("roi-number", money(gross - fee));
      setText("roi-cell-1-label", "Booking revenue");    setText("roi-cell-1", money(gross));
      setText("roi-cell-2-label", "Avetre fee");         setText("roi-cell-2", money(fee));
      setText("roi-cell-3-label", "Kept per week");      setText("roi-cell-3", money(rate * (1 - AVETRE_FEE)));
    }
  }

  function setMode(next) {
    mode = next;
    document.querySelectorAll(".roi-tab").forEach(function (tab) {
      var active = tab.dataset.mode === mode;
      tab.classList.toggle("roi-tab--active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".roi-mode-copy").forEach(function (el) {
      var active = el.dataset.mode === mode;
      el.classList.toggle("roi-mode-copy--active", active);
      el.setAttribute("aria-hidden", String(!active));
    });
    document.querySelectorAll(".roi-control[data-mode]").forEach(function (el) {
      el.hidden = el.dataset.mode !== mode;
    });
    calculator.classList.remove("roi-calculator--swap");
    void calculator.offsetWidth;
    calculator.classList.add("roi-calculator--swap");
    render();
  }

  document.querySelectorAll(".roi-tab").forEach(function (tab) {
    tab.addEventListener("click", function () { if (tab.dataset.mode !== mode) setMode(tab.dataset.mode); });
  });
  sliders.forEach(function (input) { input.addEventListener("input", render); });
  render();

  /* ---------- Property memory orbit ---------- */
  var nodes = [
    { label: "Guest Experience", short: "Guests", eyebrow: "Guest care",
      body: "Check-in instructions, mid-stay questions, and quick issue response all use the property's own context." },
    { label: "Local Guide", short: "Local", title: "Local Recommendations", eyebrow: "Local context",
      body: "Restaurants, beaches, parking, and owner-approved tips are ready for every guest message." },
    { label: "Pricing", short: "Pricing", eyebrow: "Revenue",
      body: "Calendar demand, minimum stays, seasons, and local events shape rates before a change is proposed." },
    { label: "House Rules", short: "Rules", eyebrow: "Operating rules",
      body: "Parking, pets, noise, trash days, and access instructions are applied the same way on every stay." },
    { label: "Turnovers & Upkeep", short: "Upkeep", eyebrow: "Operations",
      body: "Cleaning, inspections, and supplies are tracked between every stay, with vendor history and service dates that keep repairs fast." },
    { label: "Owner Reporting", short: "Reports", eyebrow: "Owner visibility",
      body: "Revenue, fees, open repairs, and the state of the home arrive in one monthly summary." }
  ];
  var memoryVisual = document.querySelector(".memory-visual");
  var stage = document.querySelector("#graph-canvas .graph-stage");
  var linksSvg = stage.querySelector(".graph-links");
  var core = stage.querySelector(".graph-core");
  var infoContent = document.getElementById("graph-info-content");
  var progress = document.querySelector(".graph-info-progress");
  var ORBIT_R = 40, CORE_GAP = 17, CYCLE_MS = 5500;
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };

  nodes.forEach(function (node, i) {
    var angle = -Math.PI / 2 + (i * 2 * Math.PI) / nodes.length; // start at the top, go clockwise
    var cos = Math.cos(angle), sin = Math.sin(angle);
    var side = Math.abs(cos) < 0.2 ? (sin < 0 ? "top" : "bottom") : (cos > 0 ? "right" : "left");

    var line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("class", "graph-link");
    line.setAttribute("x1", (50 + CORE_GAP * cos).toFixed(2)); line.setAttribute("y1", (50 + CORE_GAP * sin).toFixed(2));
    line.setAttribute("x2", (50 + (ORBIT_R - 1.4) * cos).toFixed(2)); line.setAttribute("y2", (50 + (ORBIT_R - 1.4) * sin).toFixed(2));
    linksSvg.appendChild(line);
    node.line = line;

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "graph-node graph-node--" + side;
    btn.style.left = (50 + ORBIT_R * cos) + "%";
    btn.style.top = (50 + ORBIT_R * sin) + "%";
    btn.setAttribute("aria-label", node.title || node.label);
    btn.setAttribute("aria-describedby", "graph-info");
    btn.setAttribute("aria-pressed", "false");
    btn.innerHTML = '<span class="graph-node-dot" aria-hidden="true"></span>' +
      '<span class="graph-node-label" aria-hidden="true"><span class="graph-node-full">' + node.label.replace("&", "&amp;") + '</span>' +
      '<span class="graph-node-short">' + node.short + '</span></span>';
    stage.appendChild(btn);
    node.btn = btn;
    btn.addEventListener("click", function () { stopAutoplay(); activate(i); });
  });

  var current = -1;
  function activate(i, instant) {
    current = i;
    var node = nodes[i];
    nodes.forEach(function (n, j) {
      var on = j === i;
      n.btn.classList.toggle("graph-node--active", on);
      n.btn.setAttribute("aria-pressed", String(on));
      n.line.classList.toggle("graph-link--active", on);
    });
    core.classList.toggle("graph-core--active", i < 0);
    var write = function () {
      setText("graph-info-eyebrow", node ? node.eyebrow : "The whole picture");
      setText("graph-info-count", node ? pad(i + 1) + " / " + pad(nodes.length) : "");
      setText("graph-info-title", node ? (node.title || node.label) : "Property memory");
      setText("graph-info-body", node ? node.body :
        "Everything the team learns about your home, from vendor quirks to seasonal demand, stays attached to the property and informs the next decision.");
      infoContent.classList.remove("graph-info-content--out");
    };
    if (instant) { write(); return; }
    infoContent.classList.add("graph-info-content--out");
    setTimeout(write, 240);
  }

  // Slow, quiet tour of the orbit; it stops for good once the visitor picks something
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var autoplay = !reduceMotion, inView = false, hovering = false, timer = 0;
  progress.style.setProperty("--graph-cycle", CYCLE_MS + "ms");
  function restartProgress() {
    progress.classList.remove("graph-info-progress--run");
    void progress.offsetWidth; // restart the CSS animation
    progress.classList.add("graph-info-progress--run");
  }
  function schedule() {
    clearTimeout(timer);
    progress.classList.remove("graph-info-progress--run");
    if (!autoplay || !inView || hovering) return;
    restartProgress();
    timer = setTimeout(function () { activate((current + 1) % nodes.length); schedule(); }, CYCLE_MS);
  }
  function stopAutoplay() { autoplay = false; clearTimeout(timer); progress.classList.add("graph-info-progress--off"); }
  if (!autoplay) progress.classList.add("graph-info-progress--off");
  memoryVisual.addEventListener("mouseenter", function () { hovering = true; schedule(); });
  memoryVisual.addEventListener("mouseleave", function () { hovering = false; schedule(); });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) { inView = entries[0].isIntersecting; schedule(); }, { threshold: 0.4 }).observe(memoryVisual);
  } else { inView = true; }
  core.addEventListener("click", function () { stopAutoplay(); activate(-1); });
  activate(0, true);
  schedule();

  /* ---------- Free property review form ---------- */
  var form = document.getElementById("review-form");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    var name = document.getElementById("rf-name").value.trim().split(" ")[0];
    document.getElementById("review-success-copy").textContent =
      "Thanks" + (name ? ", " + name : "") + ". We will review the home and reach out within one business day to set up a call.";
    form.hidden = true;
    document.getElementById("review-success").hidden = false;
  });

  /* ---------- Privacy and terms dialogs ---------- */
  document.querySelectorAll("[data-dialog]").forEach(function (link) {
    link.addEventListener("click", function (e) {
      var dialog = document.getElementById(link.dataset.dialog);
      if (!dialog || typeof dialog.showModal !== "function") return;
      e.preventDefault();
      dialog.querySelector(".legal-dialog-body").scrollTop = 0;
      dialog.showModal();
    });
  });
  document.querySelectorAll(".legal-dialog").forEach(function (dialog) {
    dialog.querySelector("[data-close]").addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
  });
  /* Links from other pages (e.g. index.html#privacy) open the matching dialog on arrival */
  var hashDialog = location.hash && document.getElementById(location.hash.slice(1) + "-dialog");
  if (hashDialog && hashDialog.classList.contains("legal-dialog") && typeof hashDialog.showModal === "function") hashDialog.showModal();

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    var button = item.querySelector(".faq-question");
    button.addEventListener("click", function () {
      var open = item.classList.toggle("faq-item--open");
      button.setAttribute("aria-expanded", String(open));
    });
  });
})();
