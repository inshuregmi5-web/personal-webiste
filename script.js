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
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = form.querySelector(".form-note");
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    status.textContent = "Sending...";
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!(await res.json()).success) throw new Error("Send failed");
      form.reset();
      status.textContent = "Thank you. Your message has been sent.";
    } catch (err) {
      status.textContent = "Your message could not be sent. Please try again.";
    } finally {
      button.disabled = false;
    }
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

// ---------- "How can I help" picker ----------
(function () {
  const picks = document.querySelectorAll(".help-pick");
  const ask = document.getElementById("help-ask");
  let chosen = "";
  picks.forEach((b) => b.addEventListener("click", () => {
    chosen = b.dataset.help;
    picks.forEach((p) => p.setAttribute("aria-pressed", String(p === b)));
    document.getElementById("help-text").textContent = b.dataset.text;
    ask.hidden = false;
  }));
  if (ask) ask.addEventListener("click", () => {
    const box = document.querySelector('#contact-form textarea[name="message"]');
    if (box && !box.value) box.value = "Hi Inshu, I would like help with: " + chosen + ". ";
  });
})();

// ---------- Back to top button ----------
(function () {
  const top = document.querySelector(".to-top");
  if (!top) return;
  window.addEventListener("scroll", () => { top.hidden = window.scrollY < 600; }, { passive: true });
})();

// ---------- Highlight the current section in the menu ----------
(function () {
  const links = document.querySelectorAll('.nav-links a[href^="#"]');
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.toggle("current", a.hash === "#" + e.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("section[id]").forEach((s) => spy.observe(s));
})();

// ---------- Turning cards and help panel motion ----------
document.querySelectorAll(".flip").forEach((c) => c.addEventListener("click", () => {
  c.setAttribute("aria-pressed", String(c.getAttribute("aria-pressed") !== "true"));
}));
document.querySelectorAll(".help-pick").forEach((b) => b.addEventListener("click", () => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.getElementById("help-text").animate(
    [{ opacity: 0, transform: "perspective(600px) rotateX(-70deg)" }, { opacity: 1, transform: "none" }],
    { duration: 450, easing: "ease-out" });
}));

// ---------- Reveal work steps one by one ----------
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.IntersectionObserver) return;
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.6 });
  document.querySelectorAll(".steps li").forEach((li) => { li.classList.add("wait"); io.observe(li); });
})();
