(function (root) {
  "use strict";

  const garden = document.querySelector(".garden-room-field");
  const theme = root.KojaGardenTheme;
  const season = root.KojaSantaSeason;
  if (!garden || !theme) return;

  const air = document.createElement("div");
  air.className = "garden-santa-air";
  air.setAttribute("aria-hidden", "true");
  garden.prepend(air);

  const artwork = `<svg class="garden-santa-sleigh" viewBox="0 0 228 94" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M5 58q9 2 18 0M2 68h21M10 77h27" stroke="#eff9fc" stroke-width="2.5"/>
      <path d="M111 75q8-2 12-10M20 77q-5-1-7 1 0 6 13 7h70q15 0 24-7l8-9" stroke="#a87955" stroke-width="3"/>
      <path d="m35 69 4 15m46-17-6 16" stroke="#8f6a50" stroke-width="3"/>
      <path d="M20 82q4 3 12 2l64 1q15 0 22-7" stroke="#ead3a0" stroke-width="1.5"/>
    </g>
    <path d="M21 62q-2-13 4-20 5-5 10-3l-1-5 8 2 4-3 2 5q13-4 22 8l3 15Z" fill="#93a388" stroke="#647e71" stroke-width="1.4"/>
    <path d="M37 40q3-3 11-2m-7-1-2-3m4 4 3-4" fill="none" stroke="#e4c78c" stroke-width="1.7" stroke-linecap="round"/>
    <path d="M24 54q5-8 12-8m14 5q6-5 12-4" fill="none" stroke="#b0b9a0" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M61 66q0-19 10-24 10-7 18 6l8 14Z" fill="#b96266" stroke="#89545a" stroke-width="1.4"/>
    <path d="M65 56q5 2 11 1l2 10H64" fill="#993f50" opacity=".56"/>
    <path d="m81 47 10 3 10-4 4 5-12 7-11-2" fill="#b96167" stroke="#89545a" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="m97 48 5 6 4-2-5-7Z" fill="#fff4df"/>
    <path d="M104 47q3-4 7-1 2 2 0 5l-5 1Z" fill="#6d675d" stroke="#514f4c" stroke-width="1.1"/>
    <path d="M83 42q12 1 11-9 8-1 7 4l-5 3q0 9-12 9-9 1-12-4Z" fill="#fff3e2" stroke="#a7a89f" stroke-width="1.1"/>
    <path d="M76 29q9-7 18-1l2 7q-3 7-11 7-6-1-8-5Z" fill="#efc2a4" stroke="#bc937b" stroke-width="1.2"/>
    <path d="M83 37q4 2 8 1-1 4-6 4l-3-2Z" fill="#fff2e3"/>
    <circle cx="91" cy="32" r="1.2" fill="#574f4c"/>
    <path d="M73 31q-1-14 5-19 8-5 15 7l5 7q-9 3-25 5Z" fill="#ba666b" stroke="#8b535b" stroke-width="1.4"/>
    <path d="M75 25q7-6 17-3l4 1 2 5q-9 2-24 6l-2-5Z" fill="#fff2df" stroke="#b8afa0" stroke-width="1.1"/>
    <circle cx="75" cy="13" r="4.5" fill="#fff2df" stroke="#b8afa0" stroke-width="1.1"/>
    <path d="M17 46q5 9 14 10 16 3 26 8l37 2q11 0 22-10l7-1q2 1 0 4l-8 10q-5 7-19 8l-64-2Q17 73 14 54q-1-9 3-8Z" fill="#ae5c66" stroke="#804959" stroke-width="1.8"/>
    <path d="M18 47q6 10 16 11l22 7 38 1q12 0 23-10" fill="none" stroke="#f1ce9a" stroke-width="2" stroke-linecap="round"/>
    <path d="M24 64q7 5 15 5l54 4q10 0 17-5" fill="none" stroke="#c98782" stroke-width="1.3" stroke-linecap="round"/>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M109 48q25 7 52 0 15-4 32-15" stroke="#a98362" stroke-width="1.5"/>
      <path d="M109 50q35 9 56-1 17-7 28-16" stroke="#b29275" stroke-width="1.1"/>
      <path d="M169 51q7 10 20 14l7 6m-41-16-10 13-11 5" stroke="#967761" stroke-width="3.3"/>
      <path d="M167 52q1 11 12 20m-23-17-9 9-12 2" stroke="#b58569" stroke-width="3.7"/>
      <path d="m196 71 4 1m-66 1-3 1m48-2 4 1m-48-7-3 1" stroke="#65594f" stroke-width="2.8"/>
      <path d="M191 24q-2-8 4-13m-3 7-5-4 1-4m7 11q5-6 4-13m-1 9 5-4" stroke="#866a54" stroke-width="1.8"/>
    </g>
    <path d="M150 50q-9 3-13-3 9-5 16 0" fill="#a9866a" stroke="#826751" stroke-width="1.3"/>
    <path d="M150 48q12-8 22-7l9-5q0-7 7-11l7-2q6 1 8 6l9 6q2 4-2 6l-11-1-7-4q-6 9-15 15-15 11-27 3-5-3 0-6Z" fill="#be9c7f" stroke="#8a705f" stroke-width="1.5"/>
    <path d="M188 35q4 4 6 5-7 8-9 12l-15 5-7 1q14-6 21-13Z" fill="#f1e5ce"/>
    <path d="M193 27q-7 1-10-6 4-4 10 1Z" fill="#b88e73" stroke="#8a705f" stroke-width="1.1"/>
    <circle cx="201" cy="31" r="1.3" fill="#514f4c"/>
    <path d="M211 35q4 0 2 3l-3 1q-2-2 1-4Z" fill="#766158"/>
    <path d="m189 35 4 3m-5 0q8 6 13 2" stroke="#a66265" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="192" cy="42" r="1.8" fill="#dfb677"/>
  </svg>`;

  const sparkle = `<svg viewBox="0 0 22 20" xmlns="http://www.w3.org/2000/svg" focusable="false">
    <path d="M11 1Q13 8 19 9Q13 11 11 17Q9 11 3 9Q9 8 11 1Z" fill="#fff0bd" stroke="#c09b62" stroke-width=".9" stroke-linejoin="round"/>
    <circle cx="2.4" cy="15.5" r="1.25" fill="#d2b078"/>
    <circle cx="20" cy="4" r="1.4" fill="#fdf9e7"/>
  </svg>`;

  const motion = root.matchMedia("(prefers-reduced-motion: reduce)");
  const canObserve = typeof root.IntersectionObserver === "function";
  let visible = !canObserve;
  let visited = false;
  let timer = null;
  let scheduledGrade = 0;
  let crossing = null;
  let dropTimer = null;
  let reducedMotionPass = false;

  function ready() {
    return visible && !document.hidden && theme.current() === "winter";
  }

  function grade() {
    return Number(
      document.querySelector("[data-garden-grade][aria-pressed='true']")?.dataset.gardenGrade ||
        location.hash.match(/^#garden-([1-4])$/)?.[1],
    );
  }

  function useReducedMotion() {
    return motion.matches || typeof air.animate !== "function";
  }

  function wait() {
    const activeGrade = grade();
    const needsGift = activeGrade >= 1 && activeGrade <= 4 && season?.status(activeGrade) === "waiting";
    scheduledGrade = activeGrade;
    if (useReducedMotion()) {
      if (needsGift) {
        timer = root.setTimeout(() => {
          timer = null;
          if (ready() && grade() === activeGrade) season.deliver(activeGrade);
        }, 1_200);
      }
      return;
    }
    const returning = visited && !needsGift;
    const minimum = returning ? 55_000 : 18_000;
    const spread = returning ? 70_000 : 22_000;
    timer = root.setTimeout(pass, minimum + Math.random() * spread);
  }

  function flightPath(width, distance) {
    const lift = 18 + Math.random() * 5;
    const sweep = 2.35 * Math.PI;
    return progress => {
      const phase = progress * sweep;
      const slope = (-lift * sweep * Math.cos(phase) - 15) / distance;
      return {
        x: progress * distance - width,
        y: 35 - lift * Math.sin(phase) - 15 * progress,
        pitch: Math.max(-9, Math.min(9, Math.atan(slope) * 180 / Math.PI)),
      };
    };
  }

  function leaveSparkles(sleigh, width, laneWidth, duration, position) {
    const distance = laneWidth + width;
    const fadeTime = 1_550;
    const first = (width * 0.9 + 16) / distance;
    const last = 1 - fadeTime / duration;
    const count = Math.min(10, Math.max(5, Math.round(laneWidth / 105)));
    const runnerHeight = sleigh.clientHeight * 0.72;
    for (let index = 0; index < count; index++) {
      const progress = first + (last - first) * index / (count - 1);
      const { x, y } = position(progress);
      const glint = document.createElement("span");
      glint.className = "garden-santa-sparkle";
      glint.style.left = `${x + width * 0.1}px`;
      glint.style.top = `${y + runnerHeight + (index % 3 - 1) * 4}px`;
      glint.innerHTML = sparkle;
      air.insertBefore(glint, sleigh);
      glint.animate([
        { opacity: 0, transform: "translate(-50%, -50%) scale(.55)" },
        { opacity: 0.85, transform: "translate(calc(-50% - 3px), -50%) scale(1)", offset: 0.2 },
        { opacity: 0, transform: "translate(calc(-50% - 14px), calc(-50% + 8px)) scale(.68)" },
      ], { delay: duration * progress, duration: fadeTime, fill: "both" });
    }
  }

  function pass() {
    timer = null;
    if (!ready()) return;
    air.innerHTML = artwork;
    const sleigh = air.firstElementChild;
    const width = sleigh.clientWidth;
    const laneWidth = air.clientWidth;
    const duration = 9_000 + Math.random() * 2_000;
    const position = flightPath(width, laneWidth + width);
    const frames = Array.from({ length: 25 }, (_, index) => {
      const offset = index / 24;
      const { x, y, pitch } = position(offset);
      return { offset, transform: `translate(${x}px, ${y}px) rotate(${pitch}deg)` };
    });
    crossing = sleigh.animate(frames, { duration });
    leaveSparkles(sleigh, width, laneWidth, duration, position);

    const activeGrade = grade();
    function deliver() {
      if (dropTimer !== null) root.clearTimeout(dropTimer);
      dropTimer = null;
      if (ready() && grade() === activeGrade) season?.deliver(activeGrade);
    }
    if (season?.status(activeGrade) === "waiting") {
      const lane = air.getBoundingClientRect();
      const patch = garden.querySelector(".garden-santa-patch")?.getBoundingClientRect();
      const destination = patch?.width ? patch.left + patch.width / 2 - lane.left : lane.width * 0.52;
      const progress = Math.max(0.15, Math.min(0.93, (destination + width * 0.68) / (lane.width + width)));
      dropTimer = root.setTimeout(deliver, duration * progress);
    }

    const current = crossing;
    current.onfinish = () => {
      if (current !== crossing) return;
      if (dropTimer !== null) deliver();
      visited = true;
      crossing = null;
      air.replaceChildren();
      reconcile();
    };
  }

  function reconcile() {
    const reduced = useReducedMotion();
    if (timer !== null && grade() !== scheduledGrade) {
      root.clearTimeout(timer);
      timer = null;
    }
    if (ready() && reduced === reducedMotionPass) {
      if (timer === null && crossing === null) wait();
      return;
    }
    reducedMotionPass = reduced;
    if (timer !== null) {
      root.clearTimeout(timer);
      timer = null;
    }
    if (crossing !== null) {
      crossing.cancel();
      crossing = null;
      air.replaceChildren();
    }
    if (dropTimer !== null) {
      root.clearTimeout(dropTimer);
      dropTimer = null;
    }
    if (ready()) wait();
  }

  if (canObserve) {
    const viewport = new root.IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        reconcile();
      },
      { threshold: 0.1 },
    );
    viewport.observe(air);
  }
  document.addEventListener("visibilitychange", reconcile);
  if (motion.addEventListener) motion.addEventListener("change", reconcile);
  else motion.addListener(reconcile);
  root.addEventListener("kojagardenthemechange", reconcile);
  root.addEventListener("kojagardenactivate", reconcile);
  reconcile();
})(window);
