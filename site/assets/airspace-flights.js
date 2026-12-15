(() => {
  const canvas = document.querySelector('.hero-flights');
  const context = canvas?.getContext('2d');
  const rain = document.querySelector('.hero-rain')?.getContext('2d');
  if (!context || !rain) return;

  const scene = canvas.closest('.hero-atmosphere');
  const fish = scene.querySelector('[data-river-fish]');
  const control = document.querySelector('.flight-motion');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const river = new Image();
  river.src = new URL('airspace-overcast.webp', document.currentScript.src).href;

  // The path and route coordinates follow the river image at its original size.
  const water = new Path2D();
  water.moveTo(995, 526);
  water.lineTo(1239, 524);
  water.bezierCurveTo(1285, 534, 1262, 582, 1309, 626);
  water.bezierCurveTo(1351, 671, 1433, 724, 1520, 756);
  water.lineTo(1534, 1024);
  water.lineTo(160, 1024);
  water.bezierCurveTo(356, 849, 584, 563, 995, 526);
  water.closePath();
  const waterBands = Array.from({ length: 36 }, (_, i) => 520 + i * 14);
  const drops = Array.from({ length: 87 }, (_, i) => {
    const x = 495 + (i * .618034 % 1) * 1040;
    const depth = i * .438447 % 1;
    const y = 542 + depth * 453;
    const drift = 60 + depth * 74;
    const fallTime = (y + 34) / (.59 + depth * .64);
    const rippleTime = 430 + depth * 235;
    return {
      x, y, depth, drift, fallTime, rippleTime,
      offset: i * .381966 % 1 * (fallTime + rippleTime),
      hitsWater: context.isPointInPath(water, x, y)
    };
  });
  const routes = [
    { color: '10,111,146', duration: 6400, starts: [.16, .66], curve: [[565, 767], [650, 802], [800, 815], [1031, 740]] },
    { color: '34,120,167', duration: 7700, starts: [.42], curve: [[805, 655], [908, 580], [1070, 533], [1320, 565]] },
    { color: '16,133,143', duration: 6800, starts: [.3], curve: [[975, 877], [1120, 832], [1274, 765], [1505, 758]] }
  ];
  const tail = .12;

  function drawWater(elapsed) {
    if (!river.naturalWidth) return;
    context.save();
    context.clip(water);
    context.globalAlpha = .84;
    for (const y of waterBands) {
      const depth = (y - 520) / 504;
      const shift = (1 + 7 * depth) * Math.sin(elapsed * .0022 - y * .046);
      const height = Math.min(14, canvas.height - y);
      context.drawImage(river, 0, y, canvas.width, height, shift, y, canvas.width, height);
    }
    context.restore();
  }

  function drawGlints(elapsed) {
    context.save();
    context.clip(water);
    context.lineCap = 'round';
    for (let i = 0; i < 19; i++) {
      const along = (elapsed / (5700 + i % 3 * 880) + i * .213) % 1;
      const across = (i * .37) % 1 - .5;
      const x = 1090 - along * 365 + across * (90 + along * 760);
      const y = 550 + along * 480;
      const size = 8 + along * (14 + i % 5 * 5);
      const shine = Math.sin(along * Math.PI) * (.24 + i % 3 * .10);
      const intensity = context.createLinearGradient(x - size, y, x + size, y);
      intensity.addColorStop(0, 'rgba(234,255,255,0)');
      intensity.addColorStop(.5, `rgba(244,255,253,${shine})`);
      intensity.addColorStop(1, 'rgba(234,255,255,0)');
      context.strokeStyle = intensity;
      context.lineWidth = 1 + along * 1.9;
      context.beginPath();
      context.moveTo(x - size, y + 1);
      context.quadraticCurveTo(x, y - 3 - along * 3, x + size, y - 2);
      context.stroke();
    }
    context.restore();
  }

  function drawRipple(drop, spread) {
    const radius = 2 + spread * (7 + drop.depth * 17);
    const height = radius * (.23 + drop.depth * .16);
    const opacity = (1 - spread) ** 1.35;
    rain.beginPath();
    rain.ellipse(drop.x, drop.y + 1, radius, height, -.07, 0, Math.PI * 2);
    rain.strokeStyle = `rgba(9,96,128,${opacity * .34})`;
    rain.lineWidth = 1.3;
    rain.stroke();
    rain.beginPath();
    rain.ellipse(drop.x, drop.y, radius * .92, height * .92, -.07, 0, Math.PI * 2);
    rain.strokeStyle = `rgba(247,255,255,${opacity * .82})`;
    rain.lineWidth = 1.2;
    rain.stroke();
  }

  function drawRain(elapsed) {
    for (const drop of drops) {
      const age = (elapsed + drop.offset) % (drop.fallTime + drop.rippleTime);
      if (age >= drop.fallTime) {
        if (drop.hitsWater) drawRipple(drop, (age - drop.fallTime) / drop.rippleTime);
        continue;
      }
      const progress = age / drop.fallTime;
      const y = -34 + progress * (drop.y + 34);
      const x = drop.x + (1 - progress) * drop.drift;
      const length = 21 + 24 * drop.depth;
      const contrast = Math.max(.25, Math.min(1, (x - 520) / 510));
      const top = y - length;
      const startX = x + length * drop.drift / (drop.y + 34);
      const streak = rain.createLinearGradient(startX, top, x, y);
      streak.addColorStop(0, 'rgba(101,174,192,0)');
      streak.addColorStop(.64, `rgba(162,197,219,${contrast * (.36 + drop.depth * .26)})`);
      streak.addColorStop(1, `rgba(229,245,255,${contrast * (.60 + drop.depth * .27)})`);
      rain.beginPath();
      rain.moveTo(startX, top);
      rain.lineTo(x, y);
      rain.lineWidth = .85 + drop.depth * .72;
      rain.strokeStyle = streak;
      rain.stroke();
    }
  }

  function pointOnCurve(curve, t) {
    const u = 1 - t;
    const weights = [u ** 3, 3 * u ** 2 * t, 3 * u * t ** 2, t ** 3];
    return curve.reduce(([x, y], [px, py], i) => [x + px * weights[i], y + py * weights[i]], [0, 0]);
  }

  function drawFlight(route, progress) {
    const [x, y] = pointOnCurve(route.curve, progress);
    const opacity = Math.min(1, progress * 14, (1 - progress) * 14);
    const gradient = context.createLinearGradient(...pointOnCurve(route.curve, Math.max(0, progress - tail)), x, y);
    gradient.addColorStop(0, `rgba(${route.color},0)`);
    gradient.addColorStop(1, `rgba(${route.color},${opacity * .8})`);
    context.beginPath();
    for (let i = 0; i <= 10; i++) {
      const at = Math.max(0, progress - tail * (1 - i / 10));
      const point = pointOnCurve(route.curve, at);
      if (i === 0) context.moveTo(...point);
      else context.lineTo(...point);
    }
    context.lineWidth = 3;
    context.lineCap = 'round';
    context.strokeStyle = gradient;
    context.stroke();

    const glow = context.createRadialGradient(x, y, 0, x, y, 18);
    glow.addColorStop(0, `rgba(253,255,255,${opacity})`);
    glow.addColorStop(.28, `rgba(207,252,255,${opacity * .92})`);
    glow.addColorStop(.55, `rgba(${route.color},${opacity * .34})`);
    glow.addColorStop(1, `rgba(${route.color},0)`);
    context.fillStyle = glow;
    context.fillRect(x - 18, y - 18, 36, 36);
    context.fillStyle = `rgba(240,255,255,${opacity})`;
    context.beginPath();
    context.arc(x, y, 3.7, 0, 2 * Math.PI);
    context.fill();
  }

  function draw(elapsed) {
    context.clearRect(0, 0, canvas.width, canvas.height);
    drawWater(elapsed);
    drawGlints(elapsed);
    fish?.dispatchEvent(new CustomEvent('draw-river-fish', { detail: elapsed }));
    rain.clearRect(0, 0, rain.canvas.width, rain.canvas.height);
    if (!motion.matches) drawRain(elapsed);
    for (const route of routes) {
      const [start, first, second, end] = route.curve;
      context.beginPath();
      context.moveTo(...start);
      context.bezierCurveTo(...first, ...second, ...end);
      context.lineWidth = 1.4;
      context.strokeStyle = `rgba(${route.color},.32)`;
      context.stroke();
      for (const offset of route.starts) drawFlight(route, (elapsed / route.duration + offset) % 1);
    }
  }

  let frame = 0;
  let elapsed = 0;
  let previous = 0;
  let paused = false;
  let visible = true;

  function animate(now) {
    if (previous === 0 || now - previous >= 30) {
      if (previous) elapsed += now - previous;
      previous = now;
      draw(elapsed);
    }
    frame = requestAnimationFrame(animate);
  }

  function updatePlayback() {
    const still = paused || motion.matches;
    const label = paused ? 'Play background animation' : 'Pause background animation';
    control.dataset.paused = String(paused);
    control.setAttribute('aria-label', label);
    control.title = label;
    control.hidden = motion.matches;
    cancelAnimationFrame(frame);
    previous = 0;
    draw(elapsed);
    if (!still && visible && !document.hidden) frame = requestAnimationFrame(animate);
  }

  control.addEventListener('click', () => {
    paused = !paused;
    updatePlayback();
  });
  river.addEventListener('load', updatePlayback);
  motion.addEventListener('change', updatePlayback);
  document.addEventListener('visibilitychange', updatePlayback);
  const hero = scene.closest('#about');
  if (hero && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updatePlayback();
    });
    observer.observe(hero);
  }
  updatePlayback();
})();
