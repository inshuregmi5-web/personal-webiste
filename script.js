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

<<<<<<< HEAD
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

=======
// ---------- Welcome popup with photo ----------
const intro = document.getElementById("intro");

if (intro) {
>>>>>>> 345602152b646e0d3c6b56f6423a248fe8e11fbb
  const closeIntro = () => {
    intro.hidden = true;
    document.body.style.overflow = "";
  };

<<<<<<< HEAD
  // Each dismiss step moves on: photo -> form -> site
  const dismiss = () => {
    if (intro.hidden) return;
    if (current === 0) showSlide(1);
    else closeIntro();
  };

  showSlide(0);
=======
>>>>>>> 345602152b646e0d3c6b56f6423a248fe8e11fbb
  intro.hidden = false;
  document.body.style.overflow = "hidden";
  intro.querySelector(".intro-close").focus();

<<<<<<< HEAD
  intro.querySelector(".intro-close").addEventListener("click", dismiss);
  intro.querySelector(".intro-enter").addEventListener("click", closeIntro);
  intro.addEventListener("click", (e) => {
    if (e.target === intro) dismiss();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !intro.hidden) dismiss();
=======
  intro.querySelectorAll(".intro-close, .intro-enter").forEach((btn) =>
    btn.addEventListener("click", closeIntro)
  );
  intro.addEventListener("click", (e) => {
    if (e.target === intro) closeIntro();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !intro.hidden) closeIntro();
>>>>>>> 345602152b646e0d3c6b56f6423a248fe8e11fbb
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
<<<<<<< HEAD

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
=======
>>>>>>> 345602152b646e0d3c6b56f6423a248fe8e11fbb
