// ============================================
// VECTORRRR — Premium Portfolio Engine v2
// ============================================

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;

// ============================================
// 1. PAGE LOADER
// ============================================
class PageLoader {
  constructor() {
    this.loader = document.getElementById("page-loader");
    if (!this.loader) return;

    this.progressBar = this.loader.querySelector(".loader__progress-bar");
    this.percentDisplay = this.loader.querySelector(".loader__percent");
    this.progress = 0;
    this.start();
  }

  start() {
    const interval = setInterval(() => {
      const increment = Math.random() * 12 + 3;
      this.progress = Math.min(this.progress + increment, 95);
      this.updateUI();
    }, 120);

    window.addEventListener("load", () => {
      clearInterval(interval);
      this.progress = 100;
      this.updateUI();

      setTimeout(() => {
        this.loader.classList.add("loaded");
        document.body.style.overflow = "";
        setTimeout(() => this.loader.remove(), 800);
      }, 400);
    });
  }

  updateUI() {
    if (this.progressBar) this.progressBar.style.width = `${this.progress}%`;
    if (this.percentDisplay) this.percentDisplay.textContent = `${Math.round(this.progress)}%`;
  }
}

// ============================================
// 2. PARTICLE NETWORK WITH MOUSE INTERACTION
// ============================================
class ParticleNetwork {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas || prefersReducedMotion) return;

    this.ctx = this.canvas.getContext("2d");
    this.particles = [];
    this.mouse = { x: -1000, y: -1000 };
    this.colors = [
      { r: 182, g: 255, b: 59 },
      { r: 88, g: 239, b: 255 },
      { r: 255, g: 140, b: 66 },
    ];
    this.connectionDist = 130;
    this.mouseRadius = 180;
    this.running = true;

    this.resize();
    this.createParticles();
    this.bindEvents();
    this.animate();
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  createParticles() {
    const area = this.canvas.width * this.canvas.height;
    const count = Math.min(90, Math.max(40, Math.floor(area / 14000)));
    this.particles = [];

    for (let i = 0; i < count; i++) {
      const color = this.colors[Math.floor(Math.random() * this.colors.length)];
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        size: Math.random() * 2 + 0.5,
        color,
        opacity: Math.random() * 0.4 + 0.1,
      });
    }
  }

  bindEvents() {
    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        this.resize();
        this.createParticles();
      }, 200);
    });

    window.addEventListener("mousemove", (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    }, { passive: true });

    window.addEventListener("mouseout", () => {
      this.mouse.x = -1000;
      this.mouse.y = -1000;
    });

    document.addEventListener("visibilitychange", () => {
      this.running = !document.hidden;
      if (this.running) this.animate();
    });
  }

  animate() {
    if (!this.running) return;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];

      // Mouse repulsion
      const dx = p.x - this.mouse.x;
      const dy = p.y - this.mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < this.mouseRadius && dist > 0) {
        const force = (this.mouseRadius - dist) / this.mouseRadius;
        p.vx += (dx / dist) * force * 0.25;
        p.vy += (dy / dist) * force * 0.25;
      }

      // Damping
      p.vx *= 0.985;
      p.vy *= 0.985;

      // Constant random drift
      p.vx += (Math.random() - 0.5) * 0.015;
      p.vy += (Math.random() - 0.5) * 0.015;

      // Move
      p.x += p.vx;
      p.y += p.vy;

      // Wrap edges
      if (p.x < -10) p.x = this.canvas.width + 10;
      if (p.x > this.canvas.width + 10) p.x = -10;
      if (p.y < -10) p.y = this.canvas.height + 10;
      if (p.y > this.canvas.height + 10) p.y = -10;

      // Draw particle
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(${p.color.r}, ${p.color.g}, ${p.color.b}, ${p.opacity})`;
      this.ctx.fill();
    }

    // Draw connections
    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const a = this.particles[i];
        const b = this.particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < this.connectionDist) {
          const opacity = (1 - dist / this.connectionDist) * 0.12;
          this.ctx.beginPath();
          this.ctx.strokeStyle = `rgba(182, 255, 59, ${opacity})`;
          this.ctx.lineWidth = 0.5;
          this.ctx.moveTo(a.x, a.y);
          this.ctx.lineTo(b.x, b.y);
          this.ctx.stroke();
        }
      }
    }

    requestAnimationFrame(() => this.animate());
  }
}

// ============================================
// 3. TEXT SPLIT ANIMATOR (word-safe)
// ============================================
class TextSplitter {
  constructor(selector) {
    this.elements = document.querySelectorAll(selector);
    if (prefersReducedMotion) return;
    this.split();
  }

  split() {
    this.elements.forEach((el) => {
      const fullText = el.textContent;
      el.setAttribute("aria-label", fullText);
      this.processElement(el);
    });
  }

  processElement(el) {
    const childNodes = Array.from(el.childNodes);
    const fragment = document.createDocumentFragment();

    childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        this.splitTextNode(node.textContent, fragment);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        // Preserve the element wrapper (e.g., .hero__title-accent)
        const wrapper = node.cloneNode(false);
        const innerFragment = document.createDocumentFragment();
        // Process inner text
        Array.from(node.childNodes).forEach((child) => {
          if (child.nodeType === Node.TEXT_NODE) {
            this.splitTextNode(child.textContent, innerFragment);
          }
        });
        wrapper.appendChild(innerFragment);
        fragment.appendChild(wrapper);
      }
    });

    el.innerHTML = "";
    el.appendChild(fragment);
  }

  splitTextNode(text, fragment) {
    // Split into words and whitespace tokens
    const tokens = text.split(/(\s+)/);

    tokens.forEach((token) => {
      if (/^\s+$/.test(token)) {
        // Whitespace — preserve as a text node
        fragment.appendChild(document.createTextNode(" "));
      } else if (token.length > 0) {
        // Word — wrap in a word container so it never breaks mid-word
        const wordSpan = document.createElement("span");
        wordSpan.classList.add("split-word");
        wordSpan.setAttribute("aria-hidden", "true");

        [...token].forEach((char) => {
          const charSpan = document.createElement("span");
          charSpan.classList.add("split-char");
          charSpan.textContent = char;
          charSpan.setAttribute("aria-hidden", "true");
          wordSpan.appendChild(charSpan);
        });

        fragment.appendChild(wordSpan);
      }
    });
  }

  reveal(element, staggerMs = 30) {
    const chars = element.querySelectorAll(".split-char");
    chars.forEach((char, i) => {
      setTimeout(() => char.classList.add("is-visible"), i * staggerMs);
    });
  }
}

// ============================================
// 4. SCROLL REVEAL ENGINE
// ============================================
class ScrollRevealEngine {
  constructor() {
    this.items = document.querySelectorAll("[data-scroll]");
    this.dividers = document.querySelectorAll(".section-divider");
    if (prefersReducedMotion) {
      this.showAll();
      return;
    }
    this.observe();
    this.observeDividers();
  }

  showAll() {
    this.items.forEach((item) => item.classList.add("is-revealed"));
    this.dividers.forEach((d) => d.classList.add("is-revealed"));
  }

  observe() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = entry.target.dataset.scrollDelay;
            if (delay) {
              entry.target.style.setProperty("--scroll-delay", delay);
            }
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -12%", threshold: 0.1 }
    );
    this.items.forEach((item) => observer.observe(item));
  }

  observeDividers() {
    if (!this.dividers.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -5%", threshold: 0.1 }
    );
    this.dividers.forEach((d) => observer.observe(d));
  }
}

// ============================================
// 5. CARD CURSOR GLOW
// ============================================
class CardGlow {
  constructor() {
    this.cards = document.querySelectorAll(".project-card");
    if (prefersReducedMotion || !finePointer) return;
    this.init();
  }

  init() {
    this.cards.forEach((card) => {
      const glow = document.createElement("div");
      glow.classList.add("card-glow");
      card.prepend(glow);

      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        glow.style.background = `radial-gradient(400px circle at ${x}px ${y}px, rgba(182, 255, 59, 0.08), rgba(88, 239, 255, 0.04), transparent 60%)`;
      });

      card.addEventListener("mouseleave", () => {
        glow.style.background = "";
      });
    });
  }
}

// ============================================
// 6. ENHANCED CURSOR
// ============================================
class CursorSystem {
  constructor() {
    this.ring = document.querySelector(".cursor-ring");
    this.dot = document.querySelector(".cursor-dot");
    if (prefersReducedMotion || !finePointer || !this.ring || !this.dot) return;

    document.body.classList.add("cursor-active");

    this.ringPos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    this.dotPos = { x: this.ringPos.x, y: this.ringPos.y };
    this.target = { x: this.ringPos.x, y: this.ringPos.y };

    this.bindEvents();
    this.render();
  }

  bindEvents() {
    window.addEventListener("pointermove", (e) => {
      this.target.x = e.clientX;
      this.target.y = e.clientY;
    }, { passive: true });

    const interactives = document.querySelectorAll("a, button, [data-tilt], [data-magnetic]");
    interactives.forEach((el) => {
      el.addEventListener("mouseenter", () => this.ring.classList.add("is-hovering"));
      el.addEventListener("mouseleave", () => this.ring.classList.remove("is-hovering"));
    });
  }

  render() {
    this.dotPos.x += (this.target.x - this.dotPos.x) * 0.28;
    this.dotPos.y += (this.target.y - this.dotPos.y) * 0.28;
    this.ringPos.x += (this.target.x - this.ringPos.x) * 0.12;
    this.ringPos.y += (this.target.y - this.ringPos.y) * 0.12;

    this.dot.style.transform = `translate3d(${this.dotPos.x}px, ${this.dotPos.y}px, 0)`;
    this.ring.style.transform = `translate3d(${this.ringPos.x}px, ${this.ringPos.y}px, 0)`;

    requestAnimationFrame(() => this.render());
  }
}

// ============================================
// 7. SCROLL PROGRESS & TOPBAR
// ============================================
class ScrollProgress {
  constructor() {
    this.bar = document.querySelector(".progress-bar");
    this.topbar = document.querySelector(".topbar");
    this.update();
    window.addEventListener("scroll", () => this.update(), { passive: true });
    window.addEventListener("resize", () => this.update());
  }

  update() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    if (this.bar) this.bar.style.width = `${progress}%`;
    if (this.topbar) this.topbar.classList.toggle("is-scrolled", window.scrollY > 24);
  }
}

// ============================================
// 8. PARALLAX ON SCROLL
// ============================================
class ScrollParallax {
  constructor() {
    this.hero = document.querySelector(".hero");
    this.parallaxItems = document.querySelectorAll("[data-depth]");
    if (prefersReducedMotion || !this.hero) return;

    this.bindMouseParallax();
    this.bindScrollParallax();
  }

  bindMouseParallax() {
    this.hero.addEventListener("pointermove", (e) => {
      const rect = this.hero.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;

      this.parallaxItems.forEach((item) => {
        const depth = Number(item.dataset.depth || 0);
        item.style.translate = `${px * depth}px ${py * depth}px`;
      });
    });

    this.hero.addEventListener("pointerleave", () => {
      this.parallaxItems.forEach((item) => { item.style.translate = ""; });
    });
  }

  bindScrollParallax() {
    window.addEventListener("scroll", () => {
      if (!this.hero) return;
      const scrollY = window.scrollY;
      const heroHeight = this.hero.offsetHeight;

      if (scrollY < heroHeight * 1.5) {
        const factor = scrollY * 0.3;
        const heroContent = this.hero.querySelector(".hero__content");
        const heroVisual = this.hero.querySelector(".hero__visual");

        if (heroContent) {
          heroContent.style.transform = `translateY(${factor * 0.2}px)`;
          heroContent.style.opacity = Math.max(0, 1 - scrollY / (heroHeight * 0.8));
        }
        if (heroVisual) {
          heroVisual.style.transform = `translateY(${factor * 0.35}px)`;
        }
      }
    }, { passive: true });
  }
}

// ============================================
// 9. MAGNETIC BUTTONS
// ============================================
class MagneticButtons {
  constructor() {
    this.items = document.querySelectorAll("[data-magnetic]");
    if (prefersReducedMotion || !finePointer) return;
    this.bind();
  }

  bind() {
    this.items.forEach((item) => {
      item.addEventListener("pointermove", (e) => {
        const rect = item.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        item.style.translate = `${x * 0.12}px ${y * 0.12}px`;
      });
      item.addEventListener("pointerleave", () => { item.style.translate = ""; });
    });
  }
}

// ============================================
// 10. TILT CARDS
// ============================================
class TiltCards {
  constructor() {
    this.cards = document.querySelectorAll("[data-tilt]");
    if (prefersReducedMotion || !finePointer) return;
    this.bind();
  }

  bind() {
    this.cards.forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(1200px) rotateX(${py * -6}deg) rotateY(${px * 8}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
  }
}

// ============================================
// 11. LEGACY REVEAL
// ============================================
class LegacyReveal {
  constructor() {
    this.items = document.querySelectorAll(".reveal:not([data-scroll])");
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      this.items.forEach((i) => i.classList.add("is-visible"));
      return;
    }
    this.observe();
  }

  observe() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -10%", threshold: 0.14 }
    );
    this.items.forEach((item) => {
      if (!item.classList.contains("is-visible")) observer.observe(item);
    });
  }
}

// ============================================
// 12. SMOOTH COUNTER ANIMATION
// ============================================
class CounterAnimator {
  constructor() {
    this.counters = document.querySelectorAll("[data-counter]");
    if (!this.counters.length) return;
    this.observe();
  }

  observe() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            this.animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    this.counters.forEach((c) => observer.observe(c));
  }

  animateCounter(el) {
    const target = parseInt(el.dataset.counter, 10);
    const duration = 1500;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased);
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

// ============================================
// 13. SCROLL HINT AUTO-HIDE
// ============================================
class ScrollHint {
  constructor() {
    this.el = document.querySelector(".scroll-hint");
    if (!this.el) return;

    window.addEventListener("scroll", () => {
      if (window.scrollY > 120) {
        this.el.style.opacity = "0";
        this.el.style.pointerEvents = "none";
      } else {
        this.el.style.opacity = "";
        this.el.style.pointerEvents = "";
      }
    }, { passive: true });
  }
}

// ============================================
// INITIALIZE
// ============================================
const loader = new PageLoader();

document.addEventListener("DOMContentLoaded", () => {
  new ParticleNetwork("particle-canvas");
  new ScrollProgress();
  new CursorSystem();

  new ScrollRevealEngine();
  new LegacyReveal();
  new ScrollParallax();

  const splitter = new TextSplitter("[data-text-split]");
  setTimeout(() => {
    document.querySelectorAll("[data-text-split]").forEach((el) => {
      splitter.reveal(el, 35);
    });
  }, 1800);

  new CardGlow();
  new MagneticButtons();
  new TiltCards();
  new CounterAnimator();
  new ScrollHint();
});
