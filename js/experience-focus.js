const timeline = document.querySelector('.experience-timeline');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const mobileTimeline = window.matchMedia('(max-width: 650px)');

if (timeline) {
  const stage = timeline.parentElement;
  const entries = Array.from(timeline.children, (row) => ({
    row,
    card: row.querySelector('.experience-card'),
    right: row.classList.contains('experience-right'),
  }));
  let pending = false;
  let previous;

  function clearFocus(entry) {
    entry.row.classList.remove('experience-focused');
    entry.card.style.removeProperty('transform');
  }

  function clearRotation() {
    timeline.style.removeProperty('transform');
    stage.style.removeProperty('--timeline-pivot');
  }

  function updateFocus() {
    pending = false;
    if (reducedMotion.matches) {
      if (previous) clearFocus(previous);
      previous = undefined;
      clearRotation();
      return;
    }

    const targetY = window.innerHeight * .48;
    const stageTop = stage.getBoundingClientRect().top;
    const mobile = mobileTimeline.matches;
    const positions = entries.map(({row}) => {
      const center = mobile ? Math.min(row.offsetHeight / 2, window.innerHeight * .33)
        : Math.min(row.offsetHeight / 2, 88);
      return stageTop + row.offsetTop + center;
    });

    let closest = 0;
    positions.forEach((y, index) => {
      if (Math.abs(y - targetY) < Math.abs(positions[closest] - targetY)) closest = index;
    });

    const y = positions[closest];
    const neighborGap = Math.min(y - (positions[closest - 1] ?? -Infinity),
      (positions[closest + 1] ?? Infinity) - y);
    const range = Math.min(155, neighborGap / 2);
    const intensity = Math.max(0, 1 - Math.abs(y - targetY) / range);
    const progress = 1 - (1 - intensity) ** 3;
    const next = progress > .015 ? entries[closest] : undefined;

    if (previous && previous !== next) clearFocus(previous);
    previous = next;
    if (!next) {
      clearRotation();
      return;
    }

    const {row, card, right} = next;
    if (mobile) {
      clearRotation();
      const css = getComputedStyle(timeline);
      const railGap = parseFloat(css.getPropertyValue('--rail-gap'));
      const distance = (stage.clientWidth / 2 - row.offsetLeft - card.offsetWidth / 2) * progress;
      const lift = Math.max(-70, Math.min(70, targetY - y)) * progress;
      const scale = 1 + .045 * progress;
      const lineX = railGap + distance - card.offsetWidth * (scale - 1) / 2;
      const lineY = lift + 30 * (scale - 1);

      row.style.setProperty('--focus-length', `${Math.hypot(lineX, lineY)}px`);
      row.style.setProperty('--focus-tilt', '0rad');
      row.style.setProperty('--focus-angle', `${Math.atan2(lineY, lineX)}rad`);
      row.style.setProperty('--focus-port-left', '0%');
      row.style.setProperty('--focus-port-top', '30px');
      card.style.transform = `translate(${distance}px, ${lift}px) scale(${scale})`;
      row.classList.add('experience-focused');
      return;
    }

    const axis = row.offsetWidth / 2;
    const width = card.offsetWidth;
    const homeCenter = card.offsetLeft + width / 2;
    const drop = 52 * progress;
    const side = right ? -1 : 1;
    const edge = side * width / 2 * (1 - progress);
    const portTop = 30 * (1 - progress);
    const turn = side * .58 * progress;
    const sine = Math.sin(turn);
    const cosine = Math.cos(turn);

    // Position the card in front of the rotated timeline, then convert back to its local coordinates.
    const front = axis * Math.abs(sine) + 40 * progress;
    const screenX = (homeCenter - axis) * cosine * (1 - progress);
    const distance = axis + screenX * cosine - front * sine - homeCenter;
    const depth = screenX * sine + front * cosine;
    const scale = (1 + .16 * progress) * (1 - front / 1200);
    const endX = homeCenter + distance + edge * scale * cosine;
    const endZ = depth + edge * scale * sine;
    const endY = drop + portTop * scale;
    const lineX = endX - axis;
    const lineY = endY - 30;

    row.style.setProperty('--focus-length', `${Math.hypot(lineX, lineY, endZ)}px`);
    row.style.setProperty('--focus-tilt', `${-Math.atan2(endZ, Math.hypot(lineX, lineY))}rad`);
    row.style.setProperty('--focus-angle', `${Math.atan2(lineY, lineX)}rad`);
    row.style.setProperty('--focus-port-left', `${50 + side * 50 * (1 - progress)}%`);
    row.style.setProperty('--focus-port-top', `${portTop}px`);
    stage.style.setProperty('--timeline-pivot', `${row.offsetTop + 30}px`);
    timeline.style.transform = `rotateY(${turn}rad)`;
    card.style.transform = `translate3d(${distance}px, ${drop}px, ${depth}px) rotateY(${-turn}rad) scale(${scale})`;
    row.classList.add('experience-focused');
  }

  function scheduleFocus() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(updateFocus);
  }

  const resize = new ResizeObserver(scheduleFocus);
  entries.forEach(({row}) => resize.observe(row));
  window.addEventListener('scroll', scheduleFocus, {passive: true});
  window.addEventListener('resize', scheduleFocus);
  reducedMotion.addEventListener('change', scheduleFocus);
  mobileTimeline.addEventListener('change', scheduleFocus);
  scheduleFocus();
}
