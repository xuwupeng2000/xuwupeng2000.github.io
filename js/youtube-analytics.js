// The portfolio and /rrr/ share this script on the same GitHub Pages domain.
window.onYouTubeIframeAPIReady = () => {
  document.querySelectorAll('iframe[data-play-event]').forEach(frame => {
    let recorded = false;
    new YT.Player(frame, {
      events: {
        onStateChange({data}) {
          if (data !== YT.PlayerState.PLAYING || recorded) return;
          recorded = true;
          const track = () => window.umami?.track(frame.dataset.playEvent);
          if (window.umami) track();
          else document.querySelector('script[data-website-id]')?.addEventListener('load', track, {once: true});
        },
      },
    });
  });
};

const api = document.createElement('script');
api.src = 'https://www.youtube.com/iframe_api';
document.head.appendChild(api);
