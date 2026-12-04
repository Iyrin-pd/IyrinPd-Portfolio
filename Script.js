const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* footer year */
document.getElementById("year").textContent = new Date().getFullYear();

/* typing effect for roles */
const roles = ["AI/ML Engineer", "LLM and RAG builder", "Agentic AI developer", "Deep learning enthusiast"];
const typed = document.getElementById("typed");
let r = 0, c = 0, deleting = false;
function type() {
  const word = roles[r];
  typed.textContent = word.slice(0, c);
  if (!deleting && c === word.length) { deleting = true; return setTimeout(type, 1600); }
  if (deleting && c === 0) { deleting = false; r = (r + 1) % roles.length; }
  c += deleting ? -1 : 1;
  setTimeout(type, deleting ? 40 : 85);
}
if (reduce) typed.textContent = roles[0]; else type();

/* neural-network canvas */
const canvas = document.getElementById("net");
const ctx = canvas.getContext("2d");
let W, H, nodes = [];
const mouse = { x: null, y: null };

function resize() {
  const dpr = window.devicePixelRatio || 1;
  W = canvas.offsetWidth; H = canvas.offsetHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = Math.min(90, Math.floor((W * H) / 14000));
  nodes = Array.from({ length: count }, () => ({
    x: Math.random() * W, y: Math.random() * H,
    vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5,
    r: Math.random() * 1.6 + 1
  }));
}
function draw() {
  ctx.clearRect(0, 0, W, H);
  for (const n of nodes) {
    if (!reduce) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
    }
    ctx.beginPath();
    ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(94,234,212,.85)";
    ctx.fill();
  }
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 130) {
        ctx.strokeStyle = `rgba(124,156,255,${(1 - d / 130) * 0.45})`;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
    if (mouse.x !== null) {
      const m = Math.hypot(nodes[i].x - mouse.x, nodes[i].y - mouse.y);
      if (m < 170) {
        ctx.strokeStyle = `rgba(94,234,212,${(1 - m / 170) * 0.7})`;
        ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
  }
  if (!reduce) requestAnimationFrame(draw);
}
window.addEventListener("resize", resize);
canvas.parentElement.addEventListener("mousemove", e => {
  const b = canvas.getBoundingClientRect();
  mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top;
});
canvas.parentElement.addEventListener("mouseleave", () => { mouse.x = mouse.y = null; });
resize(); draw();

/* scroll progress bar + sticky nav */
const bar = document.getElementById("progress");
const nav = document.getElementById("nav");
window.addEventListener("scroll", () => {
  const h = document.documentElement.scrollHeight - window.innerHeight;
  bar.style.width = (window.scrollY / h) * 100 + "%";
  nav.classList.toggle("stuck", window.scrollY > 20);
}, { passive: true });

/* mobile menu */
const burger = document.getElementById("burger");
const menu = document.getElementById("menu");
burger.addEventListener("click", () => {
  const open = menu.classList.toggle("open");
  burger.setAttribute("aria-expanded", open);
});
menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
  menu.classList.remove("open");
  burger.setAttribute("aria-expanded", "false");
}));

/* reveal on scroll (with small stagger) and count-up numbers */
function countUp(el) {
  const target = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0);
  if (reduce) { el.textContent = target.toFixed(dec); return; }
  const start = performance.now(), dur = 1400;
  (function tick(t) {
    const p = Math.min((t - start) / dur, 1);
    el.textContent = (target * (1 - Math.pow(1 - p, 3))).toFixed(dec);
    if (p < 1) requestAnimationFrame(tick);
  })(start);
}
document.querySelectorAll(".grid, .timeline, .stats").forEach(group => {
  group.querySelectorAll(".reveal").forEach((el, i) => el.style.setProperty("--d", i * 0.08 + "s"));
});
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    e.target.querySelectorAll("[data-count]").forEach(countUp);
    io.unobserve(e.target);
  });
}, { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

/* highlight current section in nav */
const links = [...menu.querySelectorAll("a:not(.pill)")];
const spy = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.classList.toggle("on", l.getAttribute("href") === "#" + e.target.id));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
document.querySelectorAll("section[id]").forEach(s => spy.observe(s));

/* spotlight glow that follows the cursor on cards */
document.querySelectorAll(".card").forEach(card => {
  card.addEventListener("mousemove", e => {
    const b = card.getBoundingClientRect();
    card.style.setProperty("--mx", e.clientX - b.left + "px");
    card.style.setProperty("--my", e.clientY - b.top + "px");
  });
});

/* experience detail dialog */
document.querySelectorAll("[data-open]").forEach(trigger => {
  const dlg = document.getElementById(trigger.dataset.open);
  const open = () => { dlg.showModal(); document.body.style.overflow = "hidden"; };
  trigger.addEventListener("click", e => { if (!e.target.closest("a")) open(); });
  trigger.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
  });
  dlg.addEventListener("close", () => { document.body.style.overflow = ""; });
  dlg.addEventListener("click", e => {            // click outside the box or on X closes it
    if (e.target === dlg || e.target.closest("[data-close]")) dlg.close();
  });
  // only one project open at a time
  dlg.querySelectorAll("details.proj").forEach(d => d.addEventListener("toggle", () => {
    if (d.open) dlg.querySelectorAll("details.proj").forEach(o => { if (o !== d) o.open = false; });
  }));
});