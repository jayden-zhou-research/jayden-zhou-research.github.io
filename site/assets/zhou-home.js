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
  const groups = [...document.querySelectorAll('[data-publication-kind]')].map(section => ({
    section,
    rows: [...section.querySelectorAll('tr[data-tags]')],
    button: section.querySelector('.publication-group-toggle'),
    toggleRow: null,
    limit: Number(section.dataset.publicationLimit),
    kind: section.dataset.publicationKind,
    expanded: false,
  }));
  const previousTable = document.querySelector('table#publications');
  if (previousTable) {
    groups.push({
      section: previousTable,
      rows: [...previousTable.querySelectorAll('tr[data-tags]')],
      button: document.getElementById('publicationToggle'),
      toggleRow: document.getElementById('publicationToggleRow'),
      limit: 5,
      kind: '',
      expanded: false,
    });
  }
  if (!groups.length) return;

  const rows = groups.flatMap(group => group.rows);
  const filters = [...document.querySelectorAll('#tagFilter button')];
  const status = document.getElementById('paper-status');
  const empty = document.getElementById('paper-no-results');
  let tag = 'all';

  function matches(row, topic) {
    return topic === 'all' || row.dataset.tags.split(',').includes(topic);
  }

  function render() {
    let total = 0;
    let shown = 0;
    for (const group of groups) {
      const matching = group.rows.filter(row => matches(row, tag));
      const visible = new Set(group.expanded ? matching : matching.slice(0, group.limit));
      for (const row of group.rows) row.hidden = !visible.has(row);

      group.section.hidden = matching.length === 0;
      const hideToggle = matching.length <= group.limit;
      group.button.hidden = hideToggle;
      if (group.toggleRow) group.toggleRow.hidden = hideToggle;
      const groupLabel = group.kind ? group.kind + ' publications' : 'publications';
      group.button.setAttribute('aria-expanded', String(group.expanded));
      group.button.textContent = group.expanded
        ? 'Show fewer ' + groupLabel
        : 'Show all ' + matching.length + ' ' + groupLabel;
      total += matching.length;
      shown += visible.size;
    }

    for (const filter of filters) {
      const active = filter.dataset.tag === tag;
      filter.classList.toggle('active', active);
      filter.setAttribute('aria-pressed', String(active));
    }
    if (empty) empty.hidden = total !== 0;
    status.textContent = `Showing ${shown} of ${total} publications.`;
  }

  for (const filter of filters) {
    const count = document.createElement('span');
    count.className = 'tag-count';
    count.textContent = rows.filter(row => matches(row, filter.dataset.tag)).length;
    filter.append(count);
    filter.addEventListener('click', () => {
      tag = filter.dataset.tag;
      for (const group of groups) group.expanded = false;
      render();
    });
  }

  for (const group of groups) {
    group.button.addEventListener('click', () => {
      group.expanded = !group.expanded;
      render();
      if (!group.expanded) group.button.scrollIntoView({ block: 'nearest' });
    });
  }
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
