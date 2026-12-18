(function () {
  "use strict";

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const header = document.getElementById("site-header");
  const progressBar = document.getElementById("scroll-progress");
  const scrollTopBtn = document.getElementById("scroll-top-btn");
  const navToggle = document.getElementById("nav-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");

  // 1. Scroll progress hairline, header border, and scroll-to-top button
  function updateScrollState() {
    const scrollY = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;

    if (progressBar) {
      progressBar.style.transform = `scaleX(${ratio})`;
    }
    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 16);
    }
    if (scrollTopBtn) {
      scrollTopBtn.classList.toggle("is-visible", scrollY > 360);
    }
  }

  window.addEventListener("scroll", updateScrollState, { passive: true });
  updateScrollState();

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // 2. Mobile drawer navigation
  if (navToggle && mobileDrawer) {
    navToggle.addEventListener("click", () => {
      const isOpen = mobileDrawer.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileDrawer.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 3. Staggered editorial reveal on scroll (also reveals anything already passed)
  const revealItems = Array.from(document.querySelectorAll(".reveal:not(.is-visible)"));
  function revealPassedElements() {
    const thresholdY = window.innerHeight * 0.96;
    revealItems.forEach((item) => {
      if (item.classList.contains("is-visible")) return;
      const rect = item.getBoundingClientRect();
      if (rect.top <= thresholdY) {
        item.classList.add("is-visible");
      }
    });
  }

  if ("IntersectionObserver" in window && revealItems.length > 0 && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
    );

    revealItems.forEach((item, idx) => {
      const delay = (idx % 4) * 65;
      item.style.transitionDelay = `${delay}ms`;
      revealObserver.observe(item);
    });
    window.addEventListener("scroll", revealPassedElements, { passive: true });
    window.addEventListener("hashchange", revealPassedElements);
    revealPassedElements();
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  // 4. Active navigation link tracking
  const navLinks = document.querySelectorAll(".nav-links a");
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  function updateActiveNavLink() {
    const scrollPos = (window.scrollY || window.pageYOffset) + 140;
    let currentId = "";
    sections.forEach((sec) => {
      if (scrollPos >= sec.offsetTop) {
        currentId = sec.getAttribute("id") || "";
      }
    });
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", currentId !== "" && link.getAttribute("href") === `#${currentId}`);
    });
  }
  window.addEventListener("scroll", updateActiveNavLink, { passive: true });
  updateActiveNavLink();

  // 5. Hero Role Rotator
  const rotator = document.getElementById("role-rotator");
  if (rotator && !prefersReducedMotion) {
    const roles = Array.from(rotator.querySelectorAll("span"));
    let activeIdx = 0;
    if (roles.length > 1) {
      setInterval(() => {
        const current = roles[activeIdx];
        activeIdx = (activeIdx + 1) % roles.length;
        const next = roles[activeIdx];

        current.classList.remove("is-active");
        current.classList.add("is-leaving");
        next.classList.remove("is-leaving");
        next.classList.add("is-active");

        setTimeout(() => current.classList.remove("is-leaving"), 550);
      }, 3200);
    }
  }

  // 6. Animated Highlights Number Counters
  const countEls = Array.from(document.querySelectorAll("[data-count-text]"));
  if (countEls.length > 0 && !prefersReducedMotion && "IntersectionObserver" in window) {
    const countObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const raw = el.dataset.countText || "";
          const match = raw.match(/^(\d+)(.*)$/);
          if (match) {
            const target = parseInt(match[1], 10);
            const suffix = match[2];
            const duration = 900;
            const start = performance.now();

            function tick(now) {
              const t = Math.min(1, (now - start) / duration);
              const eased = 1 - Math.pow(1 - t, 3);
              el.textContent = `${Math.max(1, Math.round(target * eased))}${suffix}`;
              if (t < 1) requestAnimationFrame(tick);
              else el.textContent = raw;
            }
            requestAnimationFrame(tick);
          }
          observer.unobserve(el);
        });
      },
      { threshold: 0.4 }
    );
    countEls.forEach((el) => countObserver.observe(el));
  }

  // 7. Interactive Hero Geometric Constellation Canvas
  const canvas = document.getElementById("hero-canvas");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    const heroEl = canvas.parentElement;
    let width = 0;
    let height = 0;
    const mouse = { x: -9999, y: -9999 };
    const nodes = [];
    const nodeCount = 34;

    function resizeCanvas() {
      if (!heroEl) return;
      width = canvas.width = heroEl.clientWidth;
      height = canvas.height = heroEl.clientHeight;
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    for (let i = 0; i < nodeCount; i++) {
      nodes.push({
        x: Math.random() * (width || 1200),
        y: Math.random() * (height || 700),
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        r: Math.random() * 1.8 + 1.1,
        rose: i % 5 === 0,
      });
    }

    if (heroEl) {
      heroEl.addEventListener("mousemove", (e) => {
        const rect = heroEl.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
      });
      heroEl.addEventListener("mouseleave", () => {
        mouse.x = -9999;
        mouse.y = -9999;
      });
    }

    function drawCanvas() {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 145) {
            const alpha = (1 - dist / 145) * 0.22;
            ctx.strokeStyle = n.rose || m.rose
              ? `rgba(251, 113, 133, ${alpha})`
              : `rgba(255, 255, 255, ${alpha * 0.8})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }

        const mdx = n.x - mouse.x;
        const mdy = n.y - mouse.y;
        const mdist = Math.hypot(mdx, mdy);
        if (mdist < 170) {
          const alpha = (1 - mdist / 170) * 0.45;
          ctx.strokeStyle = `rgba(251, 113, 133, ${alpha})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }

        ctx.fillStyle = n.rose ? "rgba(251, 113, 133, 0.72)" : "rgba(255, 255, 255, 0.45)";
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      requestAnimationFrame(drawCanvas);
    }

    requestAnimationFrame(drawCanvas);
  }

  // 8. Subtle 3D Tilt on Portrait & Project Cards (Desktop Pointer)
  if (!prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll("[data-tilt]").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        const rotateY = x * 5.5;
        const rotateX = -y * 5.5;
        card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  // 9. Project category filter with smooth entrance
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach((b) => b.classList.toggle("is-active", b === btn));

      let visibleDelayIndex = 0;
      projectCards.forEach((card) => {
        const matches = filter === "all" || card.dataset.category === filter;
        card.classList.remove("is-filtering");
        card.classList.toggle("is-hidden", !matches);
        if (matches) {
          card.classList.add("is-visible");
          card.style.animationDelay = `${(visibleDelayIndex % 4) * 50}ms`;
          void card.offsetWidth;
          card.classList.add("is-filtering");
          visibleDelayIndex += 1;
        }
      });
    });
  });

  // 10. Accessible Case Study Modal
  const projectsDataEl = document.getElementById("featured-projects-data");
  const modal = document.getElementById("project-modal");
  const modalClose = document.getElementById("modal-close");
  const modalCategory = document.getElementById("modal-category");
  const modalTitle = document.getElementById("modal-title");
  const modalSummary = document.getElementById("modal-summary");
  const modalHighlights = document.getElementById("modal-highlights");
  const modalStack = document.getElementById("modal-stack");
  const modalGithub = document.getElementById("modal-github");
  const modalContactCta = document.getElementById("modal-contact-cta");

  let projectMap = {};
  if (projectsDataEl) {
    try {
      const list = JSON.parse(projectsDataEl.textContent);
      list.forEach((p) => {
        projectMap[p.id] = p;
      });
    } catch (err) {
      console.error("Failed to parse project metadata", err);
    }
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("hidden", "");
    document.body.style.overflow = "";
  }

  function openProjectModal(projectId) {
    const project = projectMap[projectId];
    if (!project || !modal) return;

    modalCategory.textContent = project.category_label;
    modalTitle.textContent = project.title;
    modalSummary.textContent = project.summary;

    modalHighlights.innerHTML = "";
    (project.highlights || []).forEach((point) => {
      const li = document.createElement("li");
      li.textContent = point;
      modalHighlights.appendChild(li);
    });

    modalStack.innerHTML = "";
    (project.stack || []).forEach((tech) => {
      const span = document.createElement("span");
      span.className = "tag";
      span.textContent = tech;
      modalStack.appendChild(span);
    });

    if (modalGithub) {
      modalGithub.href = project.github_url || "https://github.com/kowsalya2025";
    }

    modal.removeAttribute("hidden");
    modal.classList.add("is-open");
    document.body.style.overflow = "hidden";
    if (modalClose) modalClose.focus();
  }

  document.querySelectorAll(".project-detail-btn").forEach((btn) => {
    btn.addEventListener("click", () => openProjectModal(btn.dataset.projectId));
  });

  if (modalClose) modalClose.addEventListener("click", closeModal);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  if (modalContactCta) {
    modalContactCta.addEventListener("click", () => {
      closeModal();
      const contactSec = document.getElementById("contact");
      if (contactSec) contactSec.scrollIntoView({ behavior: "smooth" });
    });
  }

  // 11. Django CSRF helper & AJAX contact submission
  function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(";").shift();
    return "";
  }

  const contactForm = document.getElementById("contact-form");
  const statusMsg = document.getElementById("status-message");
  const submitBtn = document.getElementById("submit-btn");

  if (contactForm) {
    contactForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      const submitUrl = contactForm.dataset.submitUrl;
      if (!submitUrl) return;

      statusMsg.className = "form-status";
      statusMsg.textContent = "Sending your message...";
      if (submitBtn) submitBtn.disabled = true;

      try {
        const res = await fetch(submitUrl, {
          method: "POST",
          headers: { "X-CSRFToken": getCookie("csrftoken") },
          body: new FormData(contactForm),
        });
        const data = await res.json();

        if (res.ok && data.ok) {
          statusMsg.className = "form-status is-success";
          statusMsg.textContent = "Message sent. Thank you for reaching out — I will reply shortly.";
          contactForm.reset();
        } else {
          statusMsg.className = "form-status is-error";
          statusMsg.textContent = data.error || "Please check your details and try again.";
        }
      } catch (err) {
        statusMsg.className = "form-status is-error";
        statusMsg.textContent = "Network error while sending. Please email kowsalyacse1992@gmail.com directly.";
        console.error(err);
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }
})();
