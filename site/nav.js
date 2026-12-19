/* Avetre shared navigation behaviour (Home, Charter, Partners, Buy & sell).
   Solid bar on scroll (or from the start with data-solid), phone menu, Homes dropdown,
   and on Home only, underlining the section in view. */
(function () {
  "use strict";

  /* ---------- Navigation: solid bar once the hero scrolls away ---------- */
  var nav = document.getElementById("site-nav");
  if (!nav) return;
  var solid = nav.hasAttribute("data-solid");
  function updateNav() {
    nav.classList.toggle("site-nav--scrolled", solid || window.scrollY > 24);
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
  window.addEventListener("resize", function () { if (window.innerWidth >= 1280 && !navMenu.hidden) setMenu(false); });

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

  /* Active section (Home only): underline the link for the section in view */
  var spyLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-links [data-spy]"));
  var spySections = spyLinks.map(function (a) { return document.getElementById(a.getAttribute("data-spy")); });
  function updateSpy() {
    var line = nav.getBoundingClientRect().bottom + 40, current = null;
    spySections.forEach(function (sec, i) {
      if (sec && sec.getBoundingClientRect().top <= line && sec.getBoundingClientRect().bottom > line) current = spyLinks[i];
    });
    spyLinks.forEach(function (a) {
      // a dropdown (Homes) shows it with its underline; plain links get aria-current
      if (a.classList.contains("nav-group")) a.classList.toggle("nav-group--current", a === current);
      else if (a === current) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
    });
  }
  if (spyLinks.length && spySections.some(Boolean)) {
    window.addEventListener("scroll", updateSpy, { passive: true });
    window.addEventListener("resize", updateSpy);
    updateSpy();
  }
})();
