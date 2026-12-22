// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// ---------- Dark / light mode ----------
const root = document.documentElement;
const themeBtn = document.querySelector(".theme-toggle");

function labelThemeButton() {
  const isDark = root.getAttribute("data-theme") === "dark";
  themeBtn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  themeBtn.setAttribute("title", isDark ? "Light mode" : "Dark mode");
}

labelThemeButton();

themeBtn.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  labelThemeButton();
  try {
    localStorage.setItem("theme", next);
  } catch (e) {
    // Storage blocked (private window, etc.): the mode still changes for this visit
  }
});

// ---------- Welcome popup: photo, then the opinion form, then the site ----------
const intro = document.getElementById("intro");

if (intro) {
  const slides = intro.querySelectorAll(".intro-slide");
  const dots = intro.querySelectorAll(".intro-dots span");
  let current = 0;

  const showSlide = (n) => {
    current = n;
    slides.forEach((slide, i) => { slide.hidden = i !== n; });
    dots.forEach((dot, i) => dot.classList.toggle("on", i === n));
  };

  const closeIntro = () => {
    intro.hidden = true;
    document.body.style.overflow = "";
  };

  // Each dismiss step moves on: photo -> form -> site
  const dismiss = () => {
    if (intro.hidden) return;
    if (current === 0) showSlide(1);
    else closeIntro();
  };

  showSlide(0);
  intro.hidden = false;
  document.body.style.overflow = "hidden";
  intro.querySelector(".intro-close").focus();

  intro.querySelector(".intro-close").addEventListener("click", dismiss);
  intro.querySelector(".intro-enter").addEventListener("click", closeIntro);
  intro.addEventListener("click", (e) => {
    if (e.target === intro) dismiss();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !intro.hidden) dismiss();
  });
}

// ---------- Mobile menu toggle ----------
const toggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

toggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  toggle.classList.toggle("active", isOpen);
  toggle.setAttribute("aria-expanded", isOpen);
});

// Close the mobile menu after clicking a link
navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    toggle.classList.remove("active");
    toggle.setAttribute("aria-expanded", "false");
  });
});

// ---------- Contact form (opens the visitor's email app, no server needed) ----------
const form = document.getElementById("contact-form");

if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();

    const subject = encodeURIComponent(`Website message from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
    window.location.href = `mailto:regmiinshu@gmail.com?subject=${subject}&body=${body}`;
  });
}

// ---------- Brand enquiry form (sent to the CEO's email via Web3Forms) ----------
const brandForm = document.getElementById("brand-form");

if (brandForm) {
  // Show the "type your own" box only when Other is picked
  const topicSelect = brandForm.querySelector('select[name="topic"]');
  const topicOther = document.getElementById("topic-other");
  topicSelect.addEventListener("change", () => {
    const isOther = topicSelect.value === "Other";
    topicOther.hidden = !isOther;
    topicOther.required = isOther;
    if (isOther) topicOther.focus();
  });

  brandForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = document.getElementById("brand-status");
    const submitBtn = brandForm.querySelector('button[type="submit"]');
    const payload = Object.fromEntries(new FormData(brandForm));

    // Until the real access key is added, do not try to send
    if (!payload.access_key || payload.access_key.startsWith("YOUR_")) {
      status.textContent = "This form is not connected yet. Please try again later.";
      return;
    }

    submitBtn.disabled = true;
    status.textContent = "Sending...";

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (!result.success) throw new Error(result.message || "Send failed");
      brandForm.reset();
      status.textContent = "Thank you. Your enquiry has been sent.";
    } catch (err) {
      status.textContent = "Sorry, your enquiry could not be sent. Please try again.";
    } finally {
      submitBtn.disabled = false;
    }
  });
}

// ---------- Reveal sections as they scroll into view ----------
const revealTargets = document.querySelectorAll(".section, .hero-content, .hero-visual");
revealTargets.forEach((el) => el.classList.add("reveal"));

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);

revealTargets.forEach((el) => observer.observe(el));

// ---------- Scroll progress bar ----------
const progressBar = document.querySelector(".scroll-progress");
if (progressBar) {
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();
}

// ---------- Gentle 3D tilt on the profile photo (mouse only) ----------
const photoCard = document.querySelector(".photo-card");
if (photoCard && window.matchMedia("(hover: hover)").matches) {
  photoCard.addEventListener("mousemove", (e) => {
    const r = photoCard.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    photoCard.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
  });
  photoCard.addEventListener("mouseleave", () => {
    photoCard.style.transform = "";
  });
}

// Falling snow
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var c = document.createElement('canvas');
  c.setAttribute('aria-hidden', 'true');
  c.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:9999;mix-blend-mode:multiply';
  document.body.appendChild(c);
  var x = c.getContext('2d'), w, h;
  function size() { w = c.width = c.clientWidth; h = c.height = c.clientHeight; }
  size();
  window.addEventListener('resize', size);
  var flakes = [];
  for (var i = 0; i < (w < 600 ? 90 : 220); i++) {
    flakes.push({ x: Math.random() * w, y: Math.random() * h, r: 1.5 + Math.random() * 2.5,
                  v: 0.4 + Math.random() * 0.9, p: Math.random() * 6.28 });
  }
  var wind = 0, target = 0;
  window.addEventListener('pointermove', function (e) {
    target = (e.clientX / w - 0.5) * 14; // ठूलो संख्या = छिटो बग्ने
  });
  (function draw() {
    x.clearRect(0, 0, w, h);
    x.fillStyle = 'rgba(140, 180, 230, 0.55)'; // हिउँको रंग
    c.style.mixBlendMode = document.documentElement.getAttribute('data-theme') === 'dark' ? 'screen' : 'multiply';
    wind += (target - wind) * 0.04;
    flakes.forEach(function (f) {
      f.y += f.v;
      f.p += 0.01;
      f.x += Math.sin(f.p) * 0.4 + wind * (f.r / 4);
      if (f.x > w + 5) f.x = -5;
      if (f.x < -5) f.x = w + 5;
      if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
      x.beginPath();
      x.arc(f.x, f.y, f.r, 0, 6.28);
      x.fill();
    });
    requestAnimationFrame(draw);
  })();
})();

// Motion effects
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver) return;
  var all = function (q) { return Array.prototype.slice.call(document.querySelectorAll(q)); };
  var ease = 'cubic-bezier(.2,1.4,.4,1)';
  var items = all('.hero-content > *, .section > .eyebrow, .section > h2, .about-grid > *, .focus-grid > *, .project-grid > *, #education article, #contact a');
  var intro = document.getElementById('intro');

  var io = new IntersectionObserver(function (entries) {
    var n = 0;
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      io.unobserve(el);
      var a = el.animate(
        [{ opacity: 0, translate: '0 50px', scale: '0.85' }, { opacity: 1, translate: '0 0', scale: '1' }],
        { duration: 800, delay: n++ * 120, easing: ease, fill: 'backwards' });
      el.style.opacity = '';
    });
  }, { threshold: 0.15 });

  items.forEach(function (el) { el.style.opacity = '0'; });
  (function start() {
    // welcome popup बन्द भएपछि मात्र animation सुरु
    if (intro && !intro.hidden && intro.offsetParent !== null) return setTimeout(start, 200);
    if (intro && !intro.hidden && getComputedStyle(intro).display !== 'none') return setTimeout(start, 200);
    items.forEach(function (el) { io.observe(el); });
  })();

  // माउस लैजाँदा कार्ड 3D मा ढल्कने
  all('.focus-grid > *, .project-grid > *').forEach(function (card) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transition = 'transform .1s, box-shadow .3s';
      card.style.transform = 'perspective(700px) rotateX(' + (-py * 10) + 'deg) rotateY(' + (px * 10) + 'deg) translateY(-8px)';
      card.style.boxShadow = '0 24px 48px rgba(31,111,235,.22)';
    });
    card.addEventListener('pointerleave', function () { card.style.transform = card.style.boxShadow = ''; });
  });

  // बटन माउसतिर तानिने
  all('.btn').forEach(function (b) {
    b.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect();
      b.style.translate = (e.clientX - r.left - r.width / 2) * 0.25 + 'px ' + (e.clientY - r.top - r.height / 2) * 0.35 + 'px';
    });
    b.addEventListener('pointerleave', function () { b.style.translate = ''; });
  });
})();

// क्लिक गर्दा रंगीन कण फुट्ने
document.addEventListener('pointerdown', function (e) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (var i = 0; i < 14; i++) {
    var d = document.createElement('i'), a = i / 14 * 6.28;
    d.style.cssText = 'position:fixed;width:8px;height:8px;border-radius:50%;pointer-events:none;z-index:9999;left:' +
      e.clientX + 'px;top:' + e.clientY + 'px;background:hsl(' + i * 26 + ',85%,60%)';
    document.body.appendChild(d);
    d.animate([{ translate: '0 0', opacity: 1 }, { translate: Math.cos(a) * 70 + 'px ' + Math.sin(a) * 70 + 'px', opacity: 0 }],
      { duration: 600, easing: 'ease-out' }).onfinish = (function (el) { return function () { el.remove(); }; })(d);
  }
});

// ---------- Schedule a call form (sent by email via Web3Forms) ----------
(function () {
  const callForm = document.getElementById("call-form");
  if (!callForm) return;
  const date = callForm.querySelector('input[type="date"]');
  const now = new Date();
  date.min = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  callForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = callForm.querySelector(".form-note");
    const button = callForm.querySelector('button[type="submit"]');
    button.disabled = true;
    status.textContent = "Sending...";
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(callForm))),
      });
      const result = await res.json();
      if (!result.success) throw new Error("Send failed");
      // WhatsApp alert: the email is already sent, so a failure here is ignored
      fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(callForm))),
      }).catch(() => {});
      callForm.reset();
      status.textContent = "Thank you. Your call request has been sent.";
    } catch (err) {
      status.textContent = "Your request could not be sent. Please try again.";
    } finally {
      button.disabled = false;
    }
  });
})();

// ---------- WhatsApp by username (no phone number shown) ----------
(function () {
  const button = document.querySelector(".wa-button");
  const popup = document.getElementById("wa-popup");
  const setOpen = (open) => {
    popup.hidden = !open;
    button.setAttribute("aria-expanded", String(open));
  };
  button.addEventListener("click", () => setOpen(popup.hidden));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });

  document.querySelectorAll(".wa-form").forEach((f) => {
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(f);
      const text = `${data.get("message")}\nI would like a call in the: ${data.get("time")}`;
      // Copy first, in case WhatsApp does not fill the message in from the link
      if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
      window.open("https://wa.me/inshuregmi?text=" + encodeURIComponent(text), "_blank", "noopener");
      f.querySelector(".form-note").textContent =
        "Press send in WhatsApp. If no chat opens, search @inshuregmi and paste your message.";
    });
  });
})();
