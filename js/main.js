(function () {
    "use strict";

    var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* Footer year */
    var yearEl = document.getElementById("year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    /* Sticky header shadow on scroll */
    var top = document.querySelector(".top");
    function onScroll() {
        if (!top) return;
        top.classList.toggle("is-scrolled", window.scrollY > 8);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* Active nav highlighting */
    var navLinks = Array.prototype.slice.call(document.querySelectorAll(".top nav a"));
    var sections = navLinks
        .map(function (a) { return document.querySelector(a.getAttribute("href")); })
        .filter(Boolean);

    function setActive(id) {
        navLinks.forEach(function (a) {
            a.classList.toggle("current", a.getAttribute("href") === "#" + id);
        });
    }

    if ("IntersectionObserver" in window && sections.length) {
        var spy = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) setActive(entry.target.id);
            });
        }, { rootMargin: "-45% 0px -50% 0px" });
        sections.forEach(function (s) { spy.observe(s); });
    }

    /* Scroll reveal */
    var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
    function show(el) { el.classList.add("in"); }

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
        revealEls.forEach(show);
    } else {
        var reveal = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    show(entry.target);
                    reveal.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });
        revealEls.forEach(function (el) { reveal.observe(el); });
    }

    /* Back to top */
    var toTop = document.querySelector(".to-top");
    if (toTop) {
        toTop.addEventListener("click", function (e) {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
        });
        window.addEventListener("scroll", function () {
            toTop.classList.toggle("show", window.scrollY > 480);
        }, { passive: true });
    }
})();
