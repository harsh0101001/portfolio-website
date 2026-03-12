const header = document.querySelector(".header");
const navLinks = document.querySelector(".nav-links");
const menuToggle = document.querySelector(".menu-toggle");
const navAnchors = document.querySelectorAll(".nav-links a");
const revealItems = document.querySelectorAll(".reveal");
const sections = document.querySelectorAll("main section[id]");
const contactForm = document.querySelector(".contact-form");
const particleCanvas = document.getElementById("particle-canvas");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// Keep the navbar visually grounded once the page starts scrolling.
const setHeaderState = () => {
  if (!header) {
    return;
  }

  header.classList.toggle("scrolled", window.scrollY > 24);
};

const closeMenu = () => {
  if (!navLinks || !menuToggle) {
    return;
  }

  navLinks.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  document.body.classList.remove("nav-open");
};

const toggleMenu = () => {
  if (!navLinks || !menuToggle) {
    return;
  }

  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  document.body.classList.toggle("nav-open", isOpen);
};

// Offset in-page scrolling so the sticky header never covers section titles.
const scrollToSection = (targetElement) => {
  const headerOffset = header ? header.offsetHeight + 18 : 0;
  const targetTop = targetElement.getBoundingClientRect().top + window.scrollY - headerOffset;

  window.scrollTo({
    top: targetTop,
    behavior: prefersReducedMotion.matches ? "auto" : "smooth"
  });
};

// Reveal cards and sections once they are meaningfully visible.
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

revealItems.forEach((item) => revealObserver.observe(item));

// Track the active nav item based on the current section in view.
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      const id = entry.target.getAttribute("id");
      const link = document.querySelector(`.nav-links a[href="#${id}"]`);

      if (!link || !entry.isIntersecting) {
        return;
      }

      navAnchors.forEach((anchor) => anchor.classList.remove("active"));
      link.classList.add("active");
    });
  },
  {
    threshold: 0.45,
    rootMargin: "-10% 0px -20% 0px"
  }
);

sections.forEach((section) => sectionObserver.observe(section));

if (menuToggle) {
  menuToggle.addEventListener("click", toggleMenu);
}

// Force smooth in-page navigation and close the mobile menu after selection.
navAnchors.forEach((anchor) => {
  anchor.addEventListener("click", (event) => {
    const targetId = anchor.getAttribute("href");
    const targetElement = targetId ? document.querySelector(targetId) : null;

    if (targetElement) {
      event.preventDefault();
      scrollToSection(targetElement);
    }

    if (navLinks && navLinks.classList.contains("open")) {
      closeMenu();
    }
  });
});

document.addEventListener("click", (event) => {
  if (!navLinks || !menuToggle || window.innerWidth > 760) {
    return;
  }

  const clickedInsideMenu = navLinks.contains(event.target) || menuToggle.contains(event.target);
  if (!clickedInsideMenu && navLinks.classList.contains("open")) {
    closeMenu();
  }
});

window.addEventListener("scroll", setHeaderState, { passive: true });
window.addEventListener("resize", () => {
  if (window.innerWidth > 760) {
    closeMenu();
  }
});

setHeaderState();

if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const note = contactForm.querySelector(".form-note");
    if (note) {
      note.textContent = "Message queued successfully. Thanks for reaching out.";
      note.classList.add("form-success");
    }

    contactForm.reset();
  });
}

if (particleCanvas) {
  const ctx = particleCanvas.getContext("2d");
  const particles = [];
  let animationFrame = null;

  // Resize once and rebuild particles to keep the background crisp without overdraw.
  const resizeCanvas = () => {
    particleCanvas.width = window.innerWidth;
    particleCanvas.height = window.innerHeight;
  };

  const createParticle = () => ({
    x: Math.random() * particleCanvas.width,
    y: Math.random() * particleCanvas.height,
    size: Math.random() * 2.2 + 0.8,
    speedX: (Math.random() - 0.5) * 0.26,
    speedY: (Math.random() - 0.5) * 0.26,
    hue: Math.random() > 0.5 ? 200 : 270
  });

  const buildParticles = () => {
    particles.length = 0;
    const count = Math.min(70, Math.floor(window.innerWidth / 26));

    for (let index = 0; index < count; index += 1) {
      particles.push(createParticle());
    }
  };

  const drawConnections = () => {
    for (let i = 0; i < particles.length; i += 1) {
      for (let j = i + 1; j < particles.length; j += 1) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const distance = Math.hypot(dx, dy);

        if (distance < 110) {
          ctx.strokeStyle = `rgba(120, 190, 255, ${0.12 - distance / 1200})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  };

  const animateParticles = () => {
    ctx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);

    particles.forEach((particle) => {
      particle.x += particle.speedX;
      particle.y += particle.speedY;

      if (particle.x < 0 || particle.x > particleCanvas.width) {
        particle.speedX *= -1;
      }

      if (particle.y < 0 || particle.y > particleCanvas.height) {
        particle.speedY *= -1;
      }

      ctx.beginPath();
      ctx.fillStyle = `hsla(${particle.hue}, 100%, 72%, 0.72)`;
      ctx.shadowBlur = 14;
      ctx.shadowColor = "rgba(103, 197, 255, 0.5)";
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.shadowBlur = 0;
    drawConnections();
    animationFrame = window.requestAnimationFrame(animateParticles);
  };

  resizeCanvas();
  buildParticles();

  if (!prefersReducedMotion.matches) {
    animateParticles();
  }

  window.addEventListener("resize", () => {
    resizeCanvas();
    buildParticles();

    if (prefersReducedMotion.matches && animationFrame) {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = null;
    }
  });

  // Follow live OS accessibility settings without reloading the page.
  prefersReducedMotion.addEventListener("change", (event) => {
    if (event.matches) {
      if (animationFrame) {
        window.cancelAnimationFrame(animationFrame);
        animationFrame = null;
      }
      ctx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
      return;
    }

    if (!animationFrame) {
      animateParticles();
    }
  });
}
