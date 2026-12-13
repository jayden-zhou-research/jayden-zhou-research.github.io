const themeToggle = document.querySelector('.theme-toggle');
const darkSystem = window.matchMedia('(prefers-color-scheme: dark)');

function savedTheme() {
  try { return localStorage.getItem('zhou-homepage-theme'); }
  catch { return null; }
}

function setTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  themeToggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  themeToggle.firstElementChild.textContent = dark ? '☀' : '☾';
  drawAmbient();
}

themeToggle.hidden = false;
themeToggle.addEventListener('click', () => {
  const dark = document.documentElement.dataset.theme !== 'dark';
  try { localStorage.setItem('zhou-homepage-theme', dark ? 'dark' : 'light'); }
  catch { /* Some local previews do not allow storage. */ }
  setTheme(dark);
});
darkSystem.addEventListener('change', event => {
  if (!savedTheme()) setTheme(event.matches);
});

const toggleNews = document.querySelector('.news .text-button');
const newsArchive = document.getElementById('news-archive');
newsArchive.hidden = true;
toggleNews.hidden = false;
toggleNews.addEventListener('click', () => {
  const expanded = newsArchive.hidden;
  newsArchive.hidden = !expanded;
  toggleNews.setAttribute('aria-expanded', String(expanded));
  toggleNews.textContent = expanded ? 'Show recent news' : 'All news';
});

const filters = document.querySelector('.filters');
const tags = [...filters.querySelectorAll('button')];
const papers = [...document.querySelectorAll('.papers > li')];
const more = document.getElementById('papers-more');
const paperStatus = document.getElementById('paper-status');
const initialLimit = 6;
let activeTag = 'all';
let expandedPapers = false;

function matchesTopic(paper, tag) {
  return tag === 'all' || paper.dataset.topics.split(' ').includes(tag);
}

function renderPapers() {
  const matches = papers.filter(paper => matchesTopic(paper, activeTag));
  const bounded = activeTag === 'all' && !expandedPapers;
  const visible = new Set(bounded ? matches.slice(0, initialLimit) : matches);
  for (const paper of papers) paper.hidden = !visible.has(paper);
  for (const button of tags) button.setAttribute('aria-pressed', String(button.dataset.filter === activeTag));
  more.hidden = activeTag !== 'all' || matches.length <= initialLimit;
  more.setAttribute('aria-expanded', String(expandedPapers));
  more.textContent = expandedPapers ? 'Show fewer publications' : 'Show more publications';
  paperStatus.textContent = `Showing ${visible.size} of ${matches.length} matching publications.`;
}

for (const button of tags) {
  button.firstElementChild.textContent = papers.filter(paper => matchesTopic(paper, button.dataset.filter)).length;
  button.addEventListener('click', () => {
    activeTag = button.dataset.filter;
    renderPapers();
  });
}
more.addEventListener('click', () => {
  expandedPapers = !expandedPapers;
  renderPapers();
});
filters.hidden = false;
renderPapers();

const intro = document.querySelector('.intro-dialog');
const slides = {
  en: [
    ['Longyu Zhou', 'I am an Assistant Professor at United Arab Emirates University. My research spans network digital twins, AI-native wireless networks, and low-altitude aerial systems.'],
    ['Research', 'My work uses digital twins and AI to improve cooperative sensing, resource scheduling, and decision-making for UAVs and networked robots.'],
    ['Collaboration', 'I welcome conversations about digital twins, AI-RAN, and low-altitude networks. You can reach me at zhoulyfuture@outlook.com.']
  ],
  zh: [
    ['个人简介', '我是阿联酋大学计算与人工智能学院助理教授，研究方向包括网络数字孪生、人工智能无线网络和低空无人系统。'],
    ['研究方向', '我研究如何利用数字孪生和人工智能，提高无人机与联网机器人的协同感知、资源调度和自主决策能力。'],
    ['交流合作', '欢迎联系我交流数字孪生、AI-RAN 和低空网络。邮箱为 zhoulyfuture@outlook.com。']
  ]
};
let language = 'en';
let scene = 0;

function renderIntro() {
  const [title, description] = slides[language][scene];
  const panel = document.getElementById('intro-slide');
  panel.lang = language;
  panel.querySelector('h2').textContent = title;
  panel.querySelector('p').textContent = description;
  intro.querySelector('.slide-count').textContent = `${scene + 1} / ${slides[language].length}`;
  for (const button of intro.querySelectorAll('[data-language]')) {
    button.setAttribute('aria-pressed', String(button.dataset.language === language));
  }
}

const introOpen = document.querySelector('.intro-open');
introOpen.hidden = false;
introOpen.addEventListener('click', () => {
  scene = 0;
  renderIntro();
  intro.showModal();
});
for (const button of intro.querySelectorAll('[data-language]')) {
  button.addEventListener('click', () => {
    language = button.dataset.language;
    renderIntro();
  });
}
for (const button of intro.querySelectorAll('[data-slide]')) {
  button.addEventListener('click', () => {
    const count = slides[language].length;
    scene = (scene + Number(button.dataset.slide) + count) % count;
    renderIntro();
  });
}

const figure = document.querySelector('.figure-dialog');
for (const button of document.querySelectorAll('.figure-open')) {
  button.hidden = false;
  button.addEventListener('click', () => {
    const image = figure.querySelector('img');
    image.src = button.dataset.image;
    image.alt = `Figure from ${button.dataset.caption}`;
    figure.querySelector('h2').textContent = button.dataset.caption;
    figure.showModal();
  });
}

const nav = [...document.querySelectorAll('.nav a')];
const progress = document.querySelector('.progress');
function updateNavigation() {
  let selected = nav[0];
  for (const link of nav) {
    const section = document.getElementById(link.hash.slice(1));
    if (section.getBoundingClientRect().top < 135) selected = link;
    link.removeAttribute('aria-current');
  }
  selected.setAttribute('aria-current', 'location');
  const maxScroll = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${maxScroll > 0 ? scrollY / maxScroll : 0})`;
}

const canvas = document.querySelector('.ambient');
function drawAmbient() {
  if (innerWidth < 1060) {
    canvas.hidden = true;
    return;
  }
  canvas.hidden = false;
  const ratio = Math.min(devicePixelRatio, 2);
  canvas.width = Math.floor(innerWidth * ratio);
  canvas.height = Math.floor(innerHeight * ratio);
  const context = canvas.getContext('2d');
  if (!context) return;
  context.scale(ratio, ratio);
  let seed = 623;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const edge = (innerWidth - 800) / 2;
  const dark = document.documentElement.dataset.theme === 'dark';
  const ink = dark ? '153, 186, 212' : '55, 111, 145';
  for (const [side, centerY, direction] of [[0, .75, 1], [innerWidth, .28, -1]]) {
    for (let index = 0; index < 530; index++) {
      const step = random();
      const distance = .14 + step * .58 + (random() - .5) * (.09 + Math.sin(step * Math.PI) * .18);
      const x = side + direction * distance * edge;
      const y = (centerY + (step - .5) * (.18 + step * .08) + (random() - .5) * .085) * innerHeight;
      context.fillStyle = `rgba(${ink},${.11 + random() * .25})`;
      context.fillRect(x, y, .45 + random() * 1.25, .5 + random() * 1.2);
    }
    for (let index = 0; index < 35; index++) {
      const x = side + direction * random() * edge;
      const y = random() * innerHeight;
      context.fillStyle = `rgba(${ink},${.10 + random() * .19})`;
      context.fillRect(x, y, 1.2, 1.2);
    }
  }
}

window.addEventListener('scroll', updateNavigation, { passive: true });
window.addEventListener('resize', () => {
  drawAmbient();
  updateNavigation();
}, { passive: true });
const preferredTheme = savedTheme();
setTheme(preferredTheme ? preferredTheme === 'dark' : darkSystem.matches);
updateNavigation();
