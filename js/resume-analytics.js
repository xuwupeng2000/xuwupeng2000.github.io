// Count once per page after at least one work card stays in view for two seconds.
const visibleCards = new Set();
let timer;

function updateTimer() {
  if (document.hidden || !visibleCards.size) {
    clearTimeout(timer);
    timer = undefined;
  } else if (timer === undefined) {
    timer = setTimeout(recordView, 2000);
  }
}

function recordView() {
  observer.disconnect();
  document.removeEventListener('visibilitychange', updateTimer);
  const track = () => window.umami?.track('resume_view');
  if (window.umami) track();
  else document.getElementById('umami-tracker')?.addEventListener('load', track, {once: true});
}

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.intersectionRatio >= 0.25) visibleCards.add(entry.target);
    else visibleCards.delete(entry.target);
  }
  updateTimer();
}, {threshold: 0.25});

document.addEventListener('visibilitychange', updateTimer);
document.querySelectorAll('.experience-card').forEach(card => observer.observe(card));
