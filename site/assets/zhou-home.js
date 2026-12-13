(() => {
  const entries = [...document.querySelectorAll('#news > .updates > li')];
  const archive = document.getElementById('news-archive');
  const archiveList = archive.querySelector('.updates');
  entries.slice(5).forEach(entry => { entry.hidden = true; });
  document.getElementById('all-news').addEventListener('click', () => {
    archiveList.replaceChildren(...entries.map(entry => {
      const copy = entry.cloneNode(true);
      copy.hidden = false;
      return copy;
    }));
    archive.showModal();
    archiveList.scrollTop = 0;
  });
  archive.querySelector('button').addEventListener('click', () => archive.close());
  archive.addEventListener('click', event => {
    if (event.target === archive) archive.close();
  });
})();

(() => {
  const rows = [...document.querySelectorAll('#publications tr[data-tags]')];
  const filters = [...document.querySelectorAll('#tagFilter button')];
  const toggleRow = document.getElementById('publicationToggleRow');
  const toggle = document.getElementById('publicationToggle');
  const status = document.getElementById('paper-status');
  const limit = 5;
  let tag = 'all';
  let expanded = false;

  function matches(row, topic) {
    return topic === 'all' || row.dataset.tags.split(',').includes(topic);
  }

  function render() {
    const matching = rows.filter(row => matches(row, tag));
    const visible = expanded ? matching : matching.slice(0, limit);
    for (const row of rows) row.hidden = !visible.includes(row);
    for (const filter of filters) {
      const active = filter.dataset.tag === tag;
      filter.classList.toggle('active', active);
      filter.setAttribute('aria-pressed', String(active));
    }
    toggleRow.hidden = matching.length <= limit;
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.textContent = expanded ? 'Show fewer publications' : `Show all ${matching.length} publications`;
    status.textContent = `Showing ${visible.length} of ${matching.length} publications.`;
  }

  for (const filter of filters) {
    const count = document.createElement('span');
    count.className = 'tag-count';
    count.textContent = rows.filter(row => matches(row, filter.dataset.tag)).length;
    filter.append(count);
    filter.addEventListener('click', () => {
      tag = filter.dataset.tag;
      expanded = false;
      render();
    });
  }

  toggle.addEventListener('click', () => {
    expanded = !expanded;
    render();
    if (!expanded) toggle.scrollIntoView({ block: 'nearest' });
  });
  render();
})();

const backToTop = document.getElementById('backToTop');
function updateBackToTop() {
  backToTop.classList.toggle('visible', window.scrollY > 300);
}
window.addEventListener('scroll', updateBackToTop, { passive: true });
backToTop.addEventListener('click', () => {
  const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  window.scrollTo({ top: 0, behavior });
});
updateBackToTop();
