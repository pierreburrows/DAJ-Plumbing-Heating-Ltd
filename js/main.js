(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var img = function (folder, file, size) { return "img/projects/" + folder + "/" + file + "-" + (size || "lg") + ".webp"; };

  $("#year").textContent = new Date().getFullYear();

  /* ---------- Header: solid on scroll, hide on scroll down ---------- */
  var header = $(".site-header");
  var mobileBar = $(".mobile-bar");
  var lastY = 0;
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 40);
    header.classList.toggle("is-hidden", y > 600 && y > lastY && !document.body.classList.contains("nav-open"));
    if (mobileBar) mobileBar.classList.toggle("is-visible", y > window.innerHeight * 0.6);
    lastY = y;
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var toggle = $(".menu-toggle");
  var nav = $("#main-nav");
  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("is-open", open);
    header.classList.toggle("menu-active", open);
    document.body.classList.toggle("nav-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  }
  toggle.addEventListener("click", function () { setMenu(toggle.getAttribute("aria-expanded") !== "true"); });
  $$("a", nav).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("is-open")) setMenu(false); });

  /* ---------- Current section highlight ---------- */
  var navLinks = $$(".main-nav ul a");
  if ("IntersectionObserver" in window) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          navLinks.forEach(function (a) { a.classList.toggle("is-current", a.getAttribute("href") === "#" + en.target.id); });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    navLinks.forEach(function (a) { var t = $(a.getAttribute("href")); if (t) secObs.observe(t); });
  }

  /* ---------- Reveal on scroll ---------- */
  function setupReveal(scope) {
    var els = $$(".reveal:not(.in)", scope);
    // Stagger siblings in the same parent
    els.forEach(function (el) {
      var sibs = $$(":scope > .reveal", el.parentElement);
      var i = sibs.indexOf(el);
      if (i > 0) el.style.setProperty("--d", Math.min(i * 0.08, 0.5) + "s");
    });
    if (reduceMotion || !("IntersectionObserver" in window)) { els.forEach(function (el) { el.classList.add("in"); }); return; }
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); obs.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (el) { obs.observe(el); });
  }

  /* ---------- Statement: words light up as you scroll ---------- */
  var statement = $("[data-words]");
  if (statement && !reduceMotion) {
    var words = statement.textContent.trim().split(/\s+/);
    statement.innerHTML = words.map(function (w) { return '<span class="w">' + w + "</span>"; }).join(" ");
    statement.setAttribute("aria-label", words.join(" "));
    var spans = $$(".w", statement);
    var ticking = false;
    var paintWords = function () {
      var r = statement.getBoundingClientRect();
      var vh = window.innerHeight;
      var p = (vh * 0.85 - r.top) / (r.height + vh * 0.35);
      p = Math.max(0, Math.min(1, p));
      var n = Math.round(p * spans.length);
      spans.forEach(function (s, i) { s.classList.toggle("on", i < n); });
      ticking = false;
    };
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(paintWords); } }, { passive: true });
    paintWords();
  }

  /* ---------- Counters ---------- */
  var counters = $$("[data-count]");
  if ("IntersectionObserver" in window) {
    var cObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, end = +el.dataset.count, start = null, dur = 1400;
        cObs.unobserve(el);
        if (reduceMotion || end === 0) { el.textContent = end; return; }
        var step = function (t) {
          if (!start) start = t;
          var k = Math.min(1, (t - start) / dur);
          el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { cObs.observe(c); });
  } else counters.forEach(function (c) { c.textContent = c.dataset.count; });

  /* ---------- Before / after slider ---------- */
  var baSets = [
    { folder: "kitchen-1", before: "before", after: "after",
      beforeAlt: "Before: white shaker kitchen with freestanding cooker",
      afterAlt: "After: sage green kitchen with built-in oven and pendant lights",
      caption: "Sage green cabinets, sleek worktops, new lighting and appliances. Kitchen supplied by Howdens Burgess Hill." },
    { folder: "bathroom-4", before: "before", after: "after",
      beforeAlt: "Before: the original bathroom with white vanity and carpet",
      afterAlt: "After: blush pink bathroom with walk-in shower and wooden double vanity",
      caption: "Soft blush tiles, brushed brass and a bespoke double vanity, replacing a carpeted, dated bathroom." },
    { folder: "bathroom-5", before: "before-basin-cupboard", after: "after-double-vanity",
      beforeAlt: "Before: pedestal basin and louvred cupboard",
      afterAlt: "After: fluted double vanity with brass taps and backlit mirror",
      caption: "A fluted wall-hung double vanity and brushed brass, where a pedestal basin and cupboard used to be." }
  ];
  var slider = $(".ba-slider");
  var range = $(".ba-range", slider);
  var setPos = function (v) { slider.style.setProperty("--pos", v + "%"); };
  range.addEventListener("input", function () { setPos(range.value); });
  ["pointerdown", "touchstart"].forEach(function (ev) { range.addEventListener(ev, function () { slider.classList.add("is-dragging"); }, { passive: true }); });
  ["pointerup", "touchend", "pointercancel"].forEach(function (ev) { range.addEventListener(ev, function () { slider.classList.remove("is-dragging"); }); });

  // Gentle "peek" animation the first time the slider comes into view
  var peeked = false;
  function peek() {
    if (peeked || reduceMotion) return;
    peeked = true;
    var t0 = null, dur = 1800;
    var frame = function (t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur);
      var v = 50 + Math.sin(k * Math.PI * 2) * 22 * (1 - k);
      setPos(v); range.value = v;
      if (k < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  if ("IntersectionObserver" in window) {
    var pObs = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { setTimeout(peek, 500); pObs.disconnect(); } }, { threshold: 0.5 });
    pObs.observe(slider);
  }

  var baTabs = $$(".ba-tabs button");
  baTabs.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var set = baSets[+btn.dataset.ba];
      baTabs.forEach(function (b) { b.setAttribute("aria-selected", String(b === btn)); });
      slider.classList.add("is-swapping");
      setTimeout(function () {
        var a = $(".ba-after", slider), b = $(".ba-before", slider);
        a.src = img(set.folder, set.after); a.alt = set.afterAlt;
        b.src = img(set.folder, set.before); b.alt = set.beforeAlt;
        $(".ba-caption").textContent = set.caption;
        range.value = 50; setPos(50);
        var done = function () { slider.classList.remove("is-swapping"); };
        if (a.complete) done(); else { a.onload = done; setTimeout(done, 1200); }
      }, 350);
    });
  });
  // Preload the other comparison images once idle
  window.addEventListener("load", function () {
    setTimeout(function () {
      baSets.forEach(function (s) { [s.before, s.after].forEach(function (f) { var i = new Image(); i.src = img(s.folder, f); }); });
    }, 1500);
  });

  /* ---------- Projects grid ---------- */
  var projects = window.DAJ_PROJECTS || [];
  var grid = $("#project-grid");
  grid.innerHTML = projects.map(function (p, i) {
    var count = p.images.length;
    return '<button class="project-card reveal" data-cat="' + p.category + '" data-index="' + i + '" aria-haspopup="dialog">' +
      '<img src="' + img(p.folder, p.cover, i < 2 ? "lg" : "sm") + '" alt="" loading="lazy">' +
      '<span class="pc-count">' + count + " photo" + (count > 1 ? "s" : "") + "</span>" +
      '<span class="pc-body"><span class="pc-kicker">' + p.kicker + '</span><span class="pc-title">' + p.title + '</span><span class="pc-more">View project</span></span>' +
      "</button>";
  }).join("");
  var cards = $$(".project-card", grid);

  function layout() {
    var vis = cards.filter(function (c) { return !c.classList.contains("is-hidden"); });
    var n = vis.length, spans = [];
    if (n === 1) spans = [12];
    else if (n === 2) spans = [6, 6];
    else if (n === 3) spans = [4, 4, 4];
    else {
      spans = [7, 5, 5, 7];
      var rest = n - 4;
      while (rest >= 3) { spans.push(4, 4, 4); rest -= 3; }
      if (rest === 2) spans.push(6, 6);
      if (rest === 1) spans.push(12);
    }
    vis.forEach(function (c, i) { c.dataset.span = spans[i]; c.classList.toggle("is-first", i === 0); });
  }
  layout();

  $$(".filters .chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      var f = chip.dataset.filter;
      $$(".filters .chip").forEach(function (c) { var on = c === chip; c.classList.toggle("is-active", on); c.setAttribute("aria-pressed", String(on)); });
      cards.forEach(function (c) {
        var show = f === "all" || c.dataset.cat === f;
        c.classList.toggle("is-hidden", !show);
        if (show && !reduceMotion) {
          c.classList.add("is-entering");
          requestAnimationFrame(function () { requestAnimationFrame(function () { c.classList.remove("is-entering"); }); });
        }
      });
      layout();
    });
  });

  /* ---------- Project modal ---------- */
  var modal = $("#project-modal");
  var current = null, idx = 0, lastFocus = null;

  function showImage(i) {
    var p = current, n = p.images.length;
    idx = (i + n) % n;
    var im = p.images[idx], main = $("#pm-image");
    main.classList.add("is-loading");
    var src = img(p.folder, im.file);
    var pre = new Image();
    pre.onload = pre.onerror = function () { main.src = src; main.alt = im.alt; main.classList.remove("is-loading"); };
    pre.src = src;
    var badge = $("#pm-badge"); badge.textContent = im.label; badge.dataset.label = im.label;
    $$("#pm-thumbs button").forEach(function (b, j) { b.classList.toggle("is-active", j === idx); b.setAttribute("aria-current", j === idx ? "true" : "false"); });
  }

  function openProject(i) {
    current = projects[i];
    var p = current;
    lastFocus = document.activeElement;
    $("#pm-kicker").textContent = p.kicker;
    $("#pm-title").textContent = p.title;
    $("#pm-headline").textContent = p.headline;
    $("#pm-text").innerHTML = p.body.map(function (t) { return "<p>" + t + "</p>"; }).join("");
    $("#pm-features").innerHTML = p.features.map(function (t) { return "<li>" + t + "</li>"; }).join("");
    $("#pm-credit").textContent = p.credit || "";
    $("#pm-thumbs").innerHTML = p.images.map(function (im, j) {
      return '<button aria-label="Photo ' + (j + 1) + ": " + im.label + '"><img src="' + img(p.folder, im.file, "sm") + '" alt=""></button>';
    }).join("");
    $$("#pm-thumbs button").forEach(function (b, j) { b.addEventListener("click", function () { showImage(j); }); });
    var single = p.images.length < 2;
    $$(".pm-nav").forEach(function (b) { b.hidden = single; });
    showImage(0);
    if (typeof modal.showModal === "function") modal.showModal(); else modal.setAttribute("open", "");
    document.body.classList.add("modal-open");
    $(".pm-body").scrollTop = 0;
  }
  function closeProject() {
    if (modal.open) { if (typeof modal.close === "function") modal.close(); else modal.removeAttribute("open"); }
  }
  modal.addEventListener("close", function () { document.body.classList.remove("modal-open"); if (lastFocus) lastFocus.focus(); });
  cards.forEach(function (c) { c.addEventListener("click", function () { openProject(+c.dataset.index); }); });
  $(".pm-close").addEventListener("click", closeProject);
  $(".pm-prev").addEventListener("click", function () { showImage(idx - 1); });
  $(".pm-next").addEventListener("click", function () { showImage(idx + 1); });
  modal.addEventListener("click", function (e) { if (e.target === modal) closeProject(); });
  $("[data-close]", modal).addEventListener("click", closeProject);
  modal.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") showImage(idx + 1);
    if (e.key === "ArrowLeft") showImage(idx - 1);
  });
  // Swipe between photos
  var sx = null;
  $(".pm-main").addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
  $(".pm-main").addEventListener("touchend", function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 40) showImage(idx + (dx < 0 ? 1 : -1));
    sx = null;
  });

  /* ---------- Journey: auto-advancing steps ---------- */
  var steps = $$(".journey-steps li");
  var frames = $$(".journey-frame");
  var bar = $(".journey-progress span");
  var jStep = 0, jTimer = null, jVisible = false;
  function goStep(i, user) {
    jStep = i % steps.length;
    steps.forEach(function (s, j) { s.classList.toggle("is-active", j === jStep); });
    frames.forEach(function (f, j) { f.classList.toggle("is-active", j === jStep); });
    bar.classList.remove("run"); void bar.offsetWidth;
    clearTimeout(jTimer);
    if (jVisible && !reduceMotion) {
      bar.classList.add("run");
      jTimer = setTimeout(function () { goStep(jStep + 1); }, user ? 7000 : 4500);
      if (user) { bar.style.animationDuration = "7s"; } else { bar.style.animationDuration = ""; }
    }
  }
  steps.forEach(function (s, i) {
    s.setAttribute("tabindex", "0");
    s.setAttribute("role", "button");
    s.addEventListener("click", function () { goStep(i, true); });
    s.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); goStep(i, true); } });
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (e) {
      jVisible = e[0].isIntersecting;
      if (jVisible) goStep(jStep); else { clearTimeout(jTimer); bar.classList.remove("run"); }
    }, { threshold: 0.4 }).observe($(".journey-visual"));
  }

  /* ---------- Reviews marquee ---------- */
  var reviews = [
    ["Rebecca", "Homeowner, Burgess Hill", "DAJ has been incredible at helping us with various different plumbing requirements. Always fitting us in as soon as possible and keeping us informed. Dave has proven himself to be reliable, honest and trustworthy and great value for money. I wouldn't use any other plumber!"],
    ["Dean", "Property Developer, Guildford", "As a property developer I need plumbers who are fairly priced, flexible to my schedule and produce great work. I was so happy with the refitted shower room, cloakroom and kitchen, I had Dave sort some issues in my own home. Would highly recommend!"],
    ["Charlene", "Homeowner, Haywards Heath", "DAJ have completed renovations of our utility room and ensuite shower room. The workmanship has been fantastic and the guys were friendly and tidy throughout both projects with minimal disruption."],
    ["Sue", "Landlord, Mid Sussex", "DAJ complete all of our boiler services and landlord certificates at our rental properties, and support us with maintenance and emergency works. Our tenants have praised the professionalism and communication from the DAJ team."],
    ["Claire", "Homeowner, Lindfield", "Thank you to Dave for putting in an outdoor tap for us. Job completed really well and on time, really tidy after and brilliant service. Great to have a plumber we can now rely on for future work too!"],
    ["Christopher", "Landlord, Crawley", "Serviced the boiler at a hair salon, gas safety certificate issued promptly. Worked at the weekend around the business and put right small leaks elsewhere in the system at no extra cost. Efficient, quality work at a fair price."],
    ["Stacey", "Salon Owner, Wivelsfield", "We used Dave to install the plumbing for my home salon. Very accommodating with our tight schedule, went through options for the best solutions, and was very clean and tidy. Fab & friendly service!"],
    ["Chris", "Homeowner, Haywards Heath", "Professional, polite, clean and to the cost of their estimate. Very trustworthy. I was happy to leave them with my house key while I went about my day."],
    ["Ruth", "Homeowner, Burgess Hill", "Very pleased with the combi boiler installed in my loft, freeing up space from the hot water tank ready for my bathroom renovation. The guys came as promised and the invoice was as per the quote."],
    ["Paul", "Homeowner, Haywards Heath", "We appreciated how quickly DAJ were able to attend and replace our shower pump when it failed. Great price, very pleased!"],
    ["Chris", "Homeowner, Horley", "I would highly recommend David. His standard of work is excellent and he is very friendly and professional. I'll definitely be using David again for my upstairs radiators."],
    ["Carole", "Homeowner, Burgess Hill", "We have used DAJ for a number of plumbing issues including a leaking PRV and resealing our walk-in shower. They arrived at the arranged time and were friendly and professional. Couldn't fault them."],
    ["Sorin", "Tenant, Haywards Heath", "As a tenant I appreciated Dave's promptness and professionalism replacing a leaking ball valve and the kitchen tap."],
    ["Jan", "Homeowner, Sussex", "Replaced central heating pump and checked the system. 100% reliable, great service, good price."]
  ];
  function card(r) {
    return '<article class="review-card"><blockquote>“' + r[2] + '”</blockquote>' +
      '<footer><span class="avatar" aria-hidden="true">' + r[0].charAt(0) + '</span><span><strong>' + r[0] + '</strong><span class="meta">' + r[1] + "</span></span></footer></article>";
  }
  var rows = $$(".review-track");
  var half = Math.ceil(reviews.length / 2);
  [reviews.slice(0, half), reviews.slice(half)].forEach(function (list, i) {
    var html = list.map(card).join("");
    // Duplicate for a seamless loop; the copy is hidden from screen readers
    rows[i].innerHTML = html + '<div style="display:contents" aria-hidden="true">' + html + "</div>";
  });

  /* ---------- Quote form → pre-filled email ---------- */
  var form = $("#quote-form");
  var note = $("#form-note");
  var noteDefault = note.innerHTML;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = form.elements["name"].value.trim(), phone = form.phone.value.trim();
    $$(".field", form).forEach(function (f) { f.classList.remove("has-error"); });
    var missing = [];
    if (!name) { form.elements["name"].parentElement.classList.add("has-error"); missing.push("your name"); }
    if (!phone) { form.phone.parentElement.classList.add("has-error"); missing.push("a phone number"); }
    if (missing.length) {
      note.textContent = "Please add " + missing.join(" and ") + " so we can get back to you.";
      note.classList.add("is-error");
      (name ? form.phone : form.elements["name"]).focus();
      return;
    }
    note.classList.remove("is-error");
    var body = [
      "Name: " + name,
      "Phone: " + phone,
      "Email: " + form.email.value.trim(),
      "Postcode: " + form.postcode.value.trim(),
      "Service: " + form.service.value,
      "",
      form.message.value.trim()
    ].join("\n");
    var subject = "Quote request: " + form.service.value + " (" + name + ")";
    window.location.href = "mailto:office@dajplumbing.co.uk?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    note.innerHTML = "Thanks, " + name.split(" ")[0] + ". Your email app should open with your details ready to send. If it doesn't, call or WhatsApp us on 07838 297882.";
    setTimeout(function () { note.innerHTML = noteDefault; }, 15000);
  });

  setupReveal(document);
})();
