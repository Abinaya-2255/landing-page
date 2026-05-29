(function () {
  "use strict";

  const FLOW_SCROLL_STEP = 330;

  /* ——— Flows gallery (Figma: scroll row, arrows at y:2986) ——— */
  const flowsGallery = document.getElementById("flows-gallery");
  const flowsPrev = document.querySelector(".flows__nav-btn--prev");
  const flowsNext = document.querySelector(".flows__nav-btn--next");

  if (flowsGallery && flowsPrev && flowsNext) {
    flowsPrev.addEventListener("click", () => {
      flowsGallery.scrollBy({ left: -FLOW_SCROLL_STEP, behavior: "smooth" });
    });
    flowsNext.addEventListener("click", () => {
      flowsGallery.scrollBy({ left: FLOW_SCROLL_STEP, behavior: "smooth" });
    });
  }

  /* ——— Testimonials: seamless infinite auto-scroll + hover pause + touch ——— */
  const viewport = document.getElementById("testimonials-viewport");
  const track = document.getElementById("testimonials-track");
  const groupA = document.getElementById("testimonials-group-a");
  const groupB = document.getElementById("testimonials-group-b");

  if (!viewport || !track || !groupA || !groupB) return;

  groupB.innerHTML = groupA.innerHTML;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let offset = 0;
  let groupWidth = 0;
  let paused = false;
  let dragging = false;
  let pointerStartX = 0;
  let offsetAtDragStart = 0;
  let rafId = null;
  const speed = 0.45;

  function measure() {
    groupWidth = groupA.getBoundingClientRect().width;
    if (groupWidth <= 0) return;
    while (offset >= groupWidth) offset -= groupWidth;
    while (offset < 0) offset += groupWidth;
    applyTransform();
  }

  function applyTransform() {
    track.style.transform = `translate3d(${-offset}px, 0, 0)`;
  }

  function tick() {
    if (!paused && !dragging && !prefersReducedMotion && groupWidth > 0) {
      offset += speed;
      if (offset >= groupWidth) {
        offset -= groupWidth;
      }
      applyTransform();
    }
    rafId = requestAnimationFrame(tick);
  }

  function pause() {
    paused = true;
    viewport.classList.add("is-paused");
  }

  function resume() {
    if (!dragging) {
      paused = false;
      viewport.classList.remove("is-paused");
    }
  }

  viewport.addEventListener("mouseenter", pause);
  viewport.addEventListener("mouseleave", () => {
    if (!dragging) resume();
  });

  viewport.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    dragging = true;
    paused = true;
    pointerStartX = e.clientX;
    offsetAtDragStart = offset;
    viewport.classList.add("is-dragging");
    viewport.setPointerCapture(e.pointerId);
  });

  viewport.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const delta = pointerStartX - e.clientX;
    let next = offsetAtDragStart + delta;
    if (groupWidth > 0) {
      while (next >= groupWidth) next -= groupWidth;
      while (next < 0) next += groupWidth;
    }
    offset = next;
    applyTransform();
  });

  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    viewport.classList.remove("is-dragging");
    try {
      viewport.releasePointerCapture(e.pointerId);
    } catch (_) {
      /* already released */
    }
    resume();
  }

  viewport.addEventListener("pointerup", endDrag);
  viewport.addEventListener("pointercancel", endDrag);

  viewport.addEventListener(
    "touchstart",
    () => {
      pause();
    },
    { passive: true }
  );

  viewport.addEventListener(
    "touchend",
    () => {
      if (!dragging) resume();
    },
    { passive: true }
  );

  const resizeObserver = new ResizeObserver(() => {
    measure();
  });
  resizeObserver.observe(groupA);

  window.addEventListener("load", measure);
  window.addEventListener("resize", measure);

  measure();
  if (!prefersReducedMotion) {
    rafId = requestAnimationFrame(tick);
  }
})();
