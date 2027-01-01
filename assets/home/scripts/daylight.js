// Always light mode on the cloned partners / case studies / closing experience.
const daylight = {
  work: false,
  update() {
    document.documentElement.classList.add('light');
    const meta = document.querySelector('meta[name=theme-color]');
    if (meta) meta.content = '#ffffff';
  }
};
daylight.update();
