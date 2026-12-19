/* Avetre shared navigation behaviour, on every page.
   Solid bar on scroll (from the start with data-solid; once past an element with data-over; never with
   data-bar="dark"), hide on scroll down (data-autohide), phone menu, Homes dropdown, and underlining the
   section in view in the section row. */
(function () {
  "use strict";

  /* ---------- Navigation: solid bar once the hero scrolls away ---------- */
  var nav = document.getElementById("site-nav");
  if (!nav) return;
  var solid = nav.hasAttribute("data-solid");
  var dark = nav.getAttribute("data-bar") === "dark";
  var overSel = nav.getAttribute("data-over");
  var overEl = overSel ? document.querySelector(overSel) : null;
  function updateNav() {
    var scrolled = overEl ? overEl.getBoundingClientRect().bottom <= nav.getBoundingClientRect().bottom : window.scrollY > 24;
    nav.classList.toggle("site-nav--scrolled", !dark && (solid || scrolled));
  }
  window.addEventListener("scroll", updateNav, { passive: true });
  updateNav();

  var navToggle = document.getElementById("nav-toggle");
  var navMenu = document.getElementById("nav-menu");
  function setMenu(open) {
    nav.classList.toggle("site-nav--open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    navMenu.hidden = !open;
  }
  navToggle.addEventListener("click", function () { setMenu(navMenu.hidden); });
  navMenu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !navMenu.hidden) setMenu(false); });
  window.addEventListener("resize", function () { if (window.innerWidth >= 1100 && !navMenu.hidden) setMenu(false); });

  /* Hide while scrolling down (data-autohide); back on any scroll up, near the top, or on keyboard focus */
  if (nav.hasAttribute("data-autohide")) {
    var lastY = window.scrollY;
    window.addEventListener("scroll", function () {
      var y = window.scrollY, d = y - lastY;
      if (Math.abs(d) < 4) return;
      nav.classList.toggle("site-nav--hidden", d > 0 && y > window.innerHeight * 0.6 && navMenu.hidden);
      lastY = y;
    }, { passive: true });
    nav.addEventListener("focusin", function () { nav.classList.remove("site-nav--hidden"); });
  }

  /* Dropdowns (Homes): open on click or hover, close on Escape, outside click or leaving it */
  Array.prototype.forEach.call(nav.querySelectorAll(".nav-group"), function (group) {
    var toggle = group.querySelector(".nav-group-toggle");
    var menu = group.querySelector(".nav-dropdown");
    if (!toggle || !menu) return;
    var hoverTimer = 0, hoverOpenedAt = 0;
    function setOpen(open, focusFirst) {
      clearTimeout(hoverTimer);
      menu.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      if (open && focusFirst) menu.querySelector("a").focus();
    }
    toggle.addEventListener("click", function () {
      // a click that lands just after the hover opened it should keep it open, not close it again
      if (!menu.hidden && Date.now() - hoverOpenedAt < 600) return;
      setOpen(menu.hidden);
    });
    toggle.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true, true); }
    });
    menu.addEventListener("keydown", function (e) {
      var items = Array.prototype.slice.call(menu.querySelectorAll("a"));
      var i = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      if (e.key === "ArrowUp") { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    if (window.matchMedia("(hover: hover)").matches) {
      group.addEventListener("mouseenter", function () {
        if (menu.hidden) hoverOpenedAt = Date.now();
        setOpen(true);
      });
      group.addEventListener("mouseleave", function () { hoverTimer = setTimeout(function () { setOpen(false); }, 180); });
    }
    group.addEventListener("focusout", function (e) { if (!group.contains(e.relatedTarget)) setOpen(false); });
    document.addEventListener("click", function (e) { if (!group.contains(e.target)) setOpen(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !menu.hidden) { setOpen(false); toggle.focus(); }
    });
  });

  /* Active section: underline the link for the section in view (and keep it in view in the section row) */
  var spyLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-links [data-spy], .nav-sub [data-spy]"));
  var subRow = nav.querySelector(".nav-sub"), lastCurrent = null;
  var spySections = spyLinks.map(function (a) { return document.getElementById(a.getAttribute("data-spy")); });
  function updateSpy() {
    // measured against the full header, so a section counts as soon as it reaches the section row
    var line = nav.offsetHeight + 40, current = null;
    spySections.forEach(function (sec, i) {
      if (sec && sec.getBoundingClientRect().top <= line && sec.getBoundingClientRect().bottom > line) current = spyLinks[i];
    });
    spyLinks.forEach(function (a) {
      // a dropdown (Homes) shows it with its underline; plain links get aria-current
      if (a.classList.contains("nav-group")) a.classList.toggle("nav-group--current", a === current);
      else if (a === current) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
    });
    if (current && current !== lastCurrent && subRow && subRow.contains(current) && subRow.scrollWidth > subRow.clientWidth) {
      subRow.scrollTo({ left: current.offsetLeft - (subRow.clientWidth - current.offsetWidth) / 2, behavior: "smooth" });
    }
    lastCurrent = current;
  }
  /* Contact pop-up ("Tell us the trip"): any [data-request] button opens it. data-request="stay" or "charter" picks the
     kind; "jet", "yacht" or "car" picks Charter with that service. Like the site's other forms it confirms on the page
     and does not send anywhere yet. */
  var request = document.getElementById("request");
  if (request) {
    var rqForm = document.getElementById("request-form"), rqDone = document.getElementById("request-done");
    var rqNotes = document.getElementById("rq-notes");
    var rqIn = document.getElementById("rq-in"), rqOut = document.getElementById("rq-out");
    var rqToday = new Date().toISOString().slice(0, 10);
    ["rq-date", "rq-in", "rq-out"].forEach(function (id) { var el = document.getElementById(id); if (el) el.min = rqToday; });
    rqIn.addEventListener("change", function () {
      if (!rqIn.value) return;
      var next = new Date(rqIn.value + "T12:00:00"); next.setDate(next.getDate() + 1);
      rqOut.min = next.toISOString().slice(0, 10);
      if (!rqOut.value || rqOut.value <= rqIn.value) rqOut.value = rqOut.min;
    });
    function rqKind() { var k = rqForm.querySelector('input[name="kind"]:checked'); return k ? k.value : "stay"; }
    function setKind(kind) {
      rqForm.querySelector('input[name="kind"][value="' + kind + '"]').checked = true;
      // only the chosen kind's fields show, count towards validation and would be sent
      rqForm.querySelectorAll(".rq-group").forEach(function (g) {
        var on = g.getAttribute("data-kind") === kind;
        g.hidden = !on; g.disabled = !on;
      });
      rqNotes.placeholder = rqNotes.getAttribute("data-" + kind);
    }
    rqForm.querySelectorAll('input[name="kind"]').forEach(function (r) {
      r.addEventListener("change", function () { setKind(r.value); });
    });
    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-request]");
      if (!btn) return;
      e.preventDefault();
      if (!rqDone.hidden) rqForm.reset();   // a fresh form after a request was sent
      var pick = btn.getAttribute("data-request");
      var service = /^(jet|yacht|car)$/.test(pick) ? pick : "";
      setKind(service || pick === "charter" ? "charter" : "stay");
      if (service) rqForm.querySelectorAll('input[name="service"]').forEach(function (c) { c.checked = c.value === service; });
      rqForm.hidden = false; rqDone.hidden = true;
      if (!navMenu.hidden) setMenu(false);
      if (typeof request.showModal === "function") request.showModal(); else request.setAttribute("open", "");
      var first = service ? document.getElementById("rq-from") : rqForm.querySelector('input[name="kind"]:checked');
      if (first) first.focus();
    });
    request.querySelector("[data-close]").addEventListener("click", function () { request.close(); });
    rqForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!rqForm.checkValidity()) { rqForm.reportValidity(); return; }
      var name = rqForm.elements.name.value.trim().split(" ")[0];
      var thanks = "Thanks" + (name ? ", " + name : "") + ". ";
      if (rqKind() === "stay") {
        var home = document.getElementById("rq-home").value;
        thanks += (home ? "The team at " + home + " will" : "We will") + " reply within one business day with availability" +
          (home ? "." : " across our three homes.");
      } else {
        var picked = Array.prototype.filter.call(rqForm.querySelectorAll('input[name="service"]'), function (c) { return c.checked; })
          .map(function (c) { return c.value; });
        var what = picked.length ? picked.join(", ").replace(/, ([^,]*)$/, " and $1") + " " : "charter ";
        thanks += "We have your " + what + "request and will reply by email with options.";
      }
      document.getElementById("request-done-copy").textContent = thanks;
      rqForm.hidden = true; rqDone.hidden = false;
    });
    setKind("stay");
  }

  if (spyLinks.length && spySections.some(Boolean)) {
    window.addEventListener("scroll", updateSpy, { passive: true });
    window.addEventListener("resize", updateSpy);
    updateSpy();
  }
})();
