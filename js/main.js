/* ============================================================
   Travel with Bhandari — main.js
   Three.js 3D hero  +  GSAP scroll animations
   ============================================================ */
"use strict";

const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Three.js: low-poly Himalayan hero scene ---------- */
(function initHero3D() {
  const canvas = document.getElementById("heroCanvas");
  if (!canvas || typeof THREE === "undefined" || prefersReduced) return;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xfcecd4, 18, 46);

  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
  camera.position.set(0, 3.2, 13);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  /* Lights */
  scene.add(new THREE.AmbientLight(0xfff2dd, 0.85));

  const sun = new THREE.DirectionalLight(0xffd9a0, 1.6);
  sun.position.set(-6, 9, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -20;
  sun.shadow.camera.right = 20;
  sun.shadow.camera.top = 20;
  sun.shadow.camera.bottom = -20;
  scene.add(sun);

  const fill = new THREE.HemisphereLight(0xdcefe3, 0x2f8c60, 0.5);
  scene.add(fill);

  /* Ground */
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(60, 48),
    new THREE.MeshStandardMaterial({ color: 0xe8dfc8, roughness: 1 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.2;
  ground.receiveShadow = true;
  scene.add(ground);

  /* Mountain range from jagged cones */
  function mountainRange(count, zBase, spread, minH, maxH, colors) {
    const group = new THREE.Group();
    for (let i = 0; i < count; i++) {
      const h = minH + Math.random() * (maxH - minH);
      const geo = new THREE.ConeGeometry(h * (0.7 + Math.random() * 0.5), h, 4 + Math.floor(Math.random() * 3), 1);
      geo.verticesNeedUpdate = true;
      const mat = new THREE.MeshStandardMaterial({
        color: colors[Math.floor(Math.random() * colors.length)],
        roughness: 0.95,
        flatShading: true,
      });
      const peak = new THREE.Mesh(geo, mat);
      const x = (i / (count - 1) - 0.5) * spread + (Math.random() - 0.5) * 1.5;
      peak.position.set(x, -1.2 + h / 2, zBase + (Math.random() - 0.5) * 2);
      peak.rotation.y = Math.random() * Math.PI;
      peak.castShadow = true;
      peak.receiveShadow = true;
      group.add(peak);

      if (Math.random() > 0.45) {
        const snow = new THREE.Mesh(
          new THREE.ConeGeometry(h * 0.3, h * 0.32, geo.parameters.radialSegments, 1),
          new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.6, flatShading: true })
        );
        snow.position.set(x, -1.2 + h - h * 0.14, peak.position.z);
        snow.rotation.y = peak.rotation.y;
        group.add(snow);
      }
    }
    return group;
  }

  const farPeaks = mountainRange(9, -14, 34, 5, 9, [0x2d5c47, 0x24503c, 0x2f6b50]);
  const midPeaks = mountainRange(7, -8, 26, 3.5, 6.5, [0x1d5c40, 0x174531, 0x25744f]);
  const nearPeaks = mountainRange(5, -3, 20, 2, 4, [0x123527, 0x1a4a34, 0x0c231a]);
  scene.add(farPeaks, midPeaks, nearPeaks);

  /* Low-poly trees */
  const treeGroup = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4a2f, roughness: 1 });
  const leafMats = [
    new THREE.MeshStandardMaterial({ color: 0x1d5c40, roughness: 0.9, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: 0x25744f, roughness: 0.9, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: 0x174531, roughness: 0.9, flatShading: true }),
  ];
  for (let i = 0; i < 26; i++) {
    const tree = new THREE.Group();
    const s = 0.5 + Math.random() * 0.7;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * s, 0.09 * s, 0.5 * s, 6), trunkMat);
    trunk.position.y = 0.25 * s;
    tree.add(trunk);
    for (let l = 0; l < 3; l++) {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry((0.42 - l * 0.1) * s, 0.6 * s, 6),
        leafMats[Math.floor(Math.random() * leafMats.length)]
      );
      cone.position.y = (0.55 + l * 0.38) * s;
      cone.castShadow = true;
      tree.add(cone);
    }
    const side = Math.random() > 0.5 ? 1 : -1;
    tree.position.set(side * (3.5 + Math.random() * 9), -1.2, -4 + Math.random() * 8);
    treeGroup.add(tree);
  }
  scene.add(treeGroup);

  /* Stylized road */
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 30),
    new THREE.MeshStandardMaterial({ color: 0x3d3f45, roughness: 0.95 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(1.5, -1.18, 0);
  road.receiveShadow = true;
  scene.add(road);

  const stripMat = new THREE.MeshStandardMaterial({ color: 0xf0b45c, roughness: 0.8 });
  for (let i = 0; i < 8; i++) {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 1.2), stripMat);
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(1.5, -1.17, 6 - i * 3.4);
    scene.add(strip);
  }

  /* Stylized car (box body + cabin + wheels) */
  const car = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.42, 2.1),
    new THREE.MeshStandardMaterial({ color: 0xe09a38, roughness: 0.45, metalness: 0.15 })
  );
  body.position.y = 0.42;
  body.castShadow = true;
  car.add(body);

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 0.4, 1.15),
    new THREE.MeshStandardMaterial({ color: 0x123527, roughness: 0.25, metalness: 0.3 })
  );
  cabin.position.set(0, 0.78, 0.05);
  cabin.castShadow = true;
  car.add(cabin);

  const wheelGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.16, 16);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1c1d1f, roughness: 0.9 });
  [[-0.52, 0.75], [0.52, 0.75], [-0.52, -0.75], [0.52, -0.75]].forEach(([x, z]) => {
    const wheel = new THREE.Mesh(wheelGeo, wheelMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(x, 0.22, z);
    car.add(wheel);
  });
  car.position.set(1.5, -1.05, 4.5);
  scene.add(car);

  /* Sun disc */
  const sunDisc = new THREE.Mesh(
    new THREE.CircleGeometry(2.4, 40),
    new THREE.MeshBasicMaterial({ color: 0xf6c26b, transparent: true, opacity: 0.85 })
  );
  sunDisc.position.set(-7, 6.5, -20);
  scene.add(sunDisc);

  const sunGlow = new THREE.Mesh(
    new THREE.CircleGeometry(3.6, 40),
    new THREE.MeshBasicMaterial({ color: 0xf6c26b, transparent: true, opacity: 0.28 })
  );
  sunGlow.position.set(-7, 6.5, -20.1);
  scene.add(sunGlow);

  /* Clouds */
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0.9 });
  const clouds = [];
  for (let i = 0; i < 5; i++) {
    const cloud = new THREE.Group();
    for (let p = 0; p < 3; p++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.5 + Math.random() * 0.4, 8, 8), cloudMat);
      puff.position.set(p * 0.7 - 0.7, (Math.random() - 0.5) * 0.2, (Math.random() - 0.5) * 0.3);
      cloud.add(puff);
    }
    cloud.position.set(-14 + Math.random() * 24, 6 + Math.random() * 3, -16 + Math.random() * 6);
    clouds.push(cloud);
    scene.add(cloud);
  }

  /* Pointer parallax */
  const pointer = { x: 0, y: 0 };
  window.addEventListener("pointermove", (e) => {
    pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
    pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  /* Resize */
  function resize() {
    const w = canvas.clientWidth || canvas.parentElement.clientWidth;
    const h = canvas.clientHeight || canvas.parentElement.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  resize();
  window.addEventListener("resize", resize);

  if (typeof gsap !== "undefined") {
    gsap.to(road.position, { z: 2.2, duration: 1.4, repeat: -1, ease: "none" });
    scene.children.forEach((c) => {
      if (c.geometry && c.geometry.type === "PlaneGeometry" && c.material === stripMat) {
        gsap.to(c.position, { z: "+=3.4", duration: 1.4, repeat: -1, ease: "none" });
      }
    });
    gsap.utils.toArray(car.children).forEach((wheel) => {
      if (wheel.geometry && wheel.geometry.type === "CylinderGeometry") {
        gsap.to(wheel.rotation, { x: Math.PI * 2, duration: 0.6, repeat: -1, ease: "none" });
      }
    });
  }

  /* Render loop */
  const clock = new THREE.Clock();
  let driving = 0;
  function tick() {
    const t = clock.getElapsedTime();
    driving = t;

    car.position.z = 4.5 - (t % 9) * 1.6;
    if (car.position.z < -10) car.position.set(1.5, -1.05, 4.5);
    car.position.y = -1.05 + Math.sin(t * 14) * 0.012;

    clouds.forEach((cloud, i) => {
      cloud.position.x += 0.004 * (i % 2 === 0 ? 1 : 1.4);
      if (cloud.position.x > 16) cloud.position.x = -16;
    });

    camera.position.x += (pointer.x * 1.1 - camera.position.x) * 0.03;
    camera.position.y += (3.2 - pointer.y * 0.5 - camera.position.y) * 0.03;
    camera.lookAt(0, 1.4, -6);

    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  tick();

  /* Scroll parallax: push camera up + fade as user scrolls */
  if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
    gsap.to(camera.position, {
      z: 20,
      y: 8,
      ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1 },
    });
    gsap.to(canvas, {
      opacity: 0.4,
      ease: "none",
      scrollTrigger: { trigger: ".hero", start: "30% top", end: "bottom top", scrub: 1 },
    });
  }
})();

/* ---------- Navbar ---------- */
(function initNav() {
  const nav = document.querySelector(".navbar");
  const toggle = document.querySelector(".nav-toggle");
  if (!nav) return;

  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 20);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  if (toggle) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    });
    document.querySelectorAll(".nav-links a").forEach((a) =>
      a.addEventListener("click", () => {
        nav.classList.remove("nav-open");
        document.body.style.overflow = "";
      })
    );
  }
})();

/* ---------- To-top button ---------- */
(function initToTop() {
  const btn = document.querySelector(".to-top");
  if (!btn) return;
  window.addEventListener("scroll", () => btn.classList.toggle("visible", window.scrollY > 600), { passive: true });
  btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" }));
})();

/* ---------- GSAP scroll reveals ---------- */
(function initReveals() {
  if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined" || prefersReduced) {
    document.querySelectorAll(".reveal").forEach((el) => (el.style.visibility = "visible"));
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  /* Hero entrance timeline (page-level containers; .reveal items handled below) */
  const hero = document.querySelector(".hero .hero-content, .page-hero .container");
  if (hero) {
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    const badges = hero.querySelectorAll(".eyebrow, .hero-badge, .breadcrumb");
    const titles = hero.querySelectorAll("h1");
    const subs = hero.querySelectorAll(".hero-sub, .section-sub");
    const actions = hero.querySelectorAll(".hero-actions, .hero-stats, .back-link, .article-meta");
    if (badges.length) tl.from(badges, { y: 20, opacity: 0, duration: 0.6, stagger: 0.1 });
    if (titles.length) tl.from(titles, { y: 46, opacity: 0, duration: 0.9 }, "-=0.25");
    if (subs.length) tl.from(subs, { y: 30, opacity: 0, duration: 0.7 }, "-=0.5");
    if (actions.length) tl.from(actions, { y: 24, opacity: 0, duration: 0.6, stagger: 0.12 }, "-=0.4");
  }

  /* Generic section reveals */
  gsap.utils.toArray(".reveal").forEach((el) => {
    gsap.fromTo(
      el,
      { y: 48, opacity: 0, autoAlpha: 0 },
      {
        y: 0,
        opacity: 1,
        autoAlpha: 1,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
      }
    );
  });

  /* Staggered grids */
  gsap.utils.toArray("[data-stagger]").forEach((grid) => {
    const items = grid.children;
    gsap.from(items, {
      y: 44,
      opacity: 0,
      autoAlpha: 0,
      duration: 0.7,
      ease: "power3.out",
      stagger: 0.1,
      scrollTrigger: { trigger: grid, start: "top 85%", once: true },
    });
  });

  /* Count-up stats */
  gsap.utils.toArray("[data-count]").forEach((el) => {
    const target = parseFloat(el.dataset.count);
    const obj = { v: 0 };
    gsap.to(obj, {
      v: target,
      duration: 1.8,
      ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
      onUpdate() {
        el.textContent = Math.round(obj.v).toLocaleString("en-IN");
      },
    });
  });
})();

/* ---------- FAQ accordion ---------- */
(function initAccordion() {
  document.querySelectorAll(".acc-item.open").forEach((item) => {
    const body = item.querySelector(".acc-body");
    body.style.maxHeight = body.scrollHeight + "px";
  });
  document.querySelectorAll(".acc-item").forEach((item) => {
    const btn = item.querySelector(".acc-btn");
    const body = item.querySelector(".acc-body");
    btn.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      item.closest(".accordion").querySelectorAll(".acc-item.open").forEach((other) => {
        other.classList.remove("open");
        other.querySelector(".acc-body").style.maxHeight = "0";
        other.querySelector(".acc-btn").setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("open");
        body.style.maxHeight = body.scrollHeight + "px";
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });
})();

/* ---------- Footer year ---------- */
(function initYear() {
  const el = document.getElementById("year");
  if (el) el.textContent = new Date().getFullYear();
})();

/* ---------- Booking form -> WhatsApp ---------- */
(function initForms() {
  const WA_NUMBER = "919914097356";

  function fieldValue(field) {
    if (!field.value) return "";
    if (field.type === "date") {
      const d = new Date(field.value + "T00:00:00");
      return isNaN(d) ? field.value : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    }
    return field.value;
  }

  document.querySelectorAll("form[data-wa]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const lines = [];
      form.querySelectorAll("input, select, textarea").forEach((field) => {
        const value = fieldValue(field);
        if (!value) return;
        const group = field.closest(".form-group");
        const label = (group && group.querySelector(".form-label")
          ? group.querySelector(".form-label").textContent
          : field.name
        ).replace("*", "").trim();
        lines.push(`• ${label}: ${value}`);
      });

      const text = encodeURIComponent(
        `🌄 New Booking Request — Travel with Bhandari\n\n${lines.join("\n")}\n\nSent from www.travelwithbhandari.com`
      );
      window.open(`https://wa.me/${WA_NUMBER}?text=${text}`, "_blank", "noopener");

      const success = form.querySelector(".form-success");
      if (success) {
        success.textContent = "Opening WhatsApp with your booking details… Please press Send in WhatsApp to confirm.";
        success.style.display = "block";
        setTimeout(() => (success.style.display = "none"), 8000);
      }
    });
  });
})();
