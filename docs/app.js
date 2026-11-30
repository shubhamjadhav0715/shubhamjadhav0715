'use strict';

const user = 'shubhamjadhav0715';
const github = `https://github.com/${user}`;
const portfolio = 'https://shubham-premium-portfolio.vercel.app';
const byId = id => document.getElementById(id);
const number = new Intl.NumberFormat('en');
const month = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' });
const dayLabel = new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' });

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function link(text, url) {
  const element = node('a', '', text);
  element.href = url;
  return element;
}

function icon(name) {
  if (name === 'Lr' || name === '◇' || name === '✉' || name === '◎' || name === '◉') {
    const symbol = node('i', 'tile-symbol', name);
    symbol.setAttribute('aria-hidden', 'true');
    return symbol;
  }
  const image = node('img', `icon-${name}`);
  image.src = `media/icons/${name}.svg`;
  image.alt = '';
  image.width = 26;
  image.height = 26;
  return image;
}

const technologies = [
  ['HTML / CSS', 'html5', 26, 19], ['React', 'react', 53, 9],
  ['Node.js', 'nodejs', 80, 20], ['Express', 'express', 92, 45],
  ['MongoDB', 'mongodb', 81, 72], ['MySQL', 'mysql', 65, 89],
  ['Next.js', 'nextjs', 41, 89], ['Three.js', 'threejs', 22, 72],
  ['JavaScript', 'javascript', 13, 45],
];

for (const [label, mark, x, y] of technologies) {
  const planet = node('div', 'planet');
  planet.style.setProperty('--x', `${x}%`);
  planet.style.setProperty('--y', `${y}%`);
  planet.append(icon(mark), node('span', '', label));
  byId('planets').append(planet);
}

const toolTiles = [
  ['GitHub', 'github'], ['Git', 'git'], ['VS Code', 'vscode'], ['Vercel', 'vercel'],
  ['Netlify', 'netlify'], ['PostgreSQL', 'postgresql'], ['Python', 'python'], ['Selenium', 'selenium'],
];
const designTiles = [['Adobe LR', 'Lr'], ['Figma', 'figma'], ['Canva', 'canva'], ['UI / UX', '◇']];

for (const [id, tiles] of [['tools', toolTiles], ['design', designTiles]]) {
  for (const [label, mark] of tiles) {
    const tile = node('div', 'tile');
    tile.append(icon(mark), node('span', '', label));
    byId(id).append(tile);
  }
}

const projects = [
  ['Premium Portfolio 3.0', 'portfolio', 'Interactive developer portfolio with animations & multilingual support.', ['React', 'Three.js', 'Next.js'], portfolio],
  ['ShubhInvite', 'invite', 'Digital wedding invitation platform with premium & responsive design.', ['HTML', 'CSS', 'JS'], 'https://shubhinvite.netlify.app'],
  ['SJ Nex', 'nex', 'Digital services & technology business platform.', ['Business', 'Web'], 'https://sjnex.netlify.app'],
  ['SJ Crypto Algo', 'crypto', 'Algorithmic trading research, strategy development & backtesting.', ['Python', 'Algo', 'Research']],
  ['Personal AI Assistant', 'assistant', 'AI companion for productivity, automation and personal use.', ['AI', 'Python', 'Automation'], `${github}/JARVIS`],
];

const caseStudy = node('dialog');
const closeForm = node('form');
closeForm.method = 'dialog';
closeForm.append(node('button', '', 'Close'));
caseStudy.append(node('h2', '', 'SJ Crypto Algo'),
  node('p', '', 'Quantitative crypto strategy research with ₹1,000 virtual capital. The project evaluates trading costs, execution feasibility, risk controls and paper-trading performance.'),
  node('p', '', 'Research remains in progress. A public release and verified performance figures are unavailable.'), closeForm);
document.body.append(caseStudy);

for (const [title, art, description, tags, url] of projects) {
  const card = node('article', 'card');
  const image = node('img');
  image.src = `media/${art}.webp`;
  image.alt = '';
  image.width = 196;
  image.height = 70;
  const body = node('div', 'card-body');
  const heading = node('h3');
  const action = url ? link(title, url) : node('button', 'project-detail', title);
  if (!url) action.addEventListener('click', () => caseStudy.showModal());
  const arrow = node('span', 'project-arrow');
  arrow.setAttribute('aria-hidden', 'true');
  action.append(arrow);
  heading.append(action);
  const badges = node('div', 'tags');
  badges.append(...tags.map(tag => node('span', '', tag)));
  body.append(heading, node('p', '', description), badges);
  card.append(image, body);
  byId('project-cards').append(card);
}

const socials = [
  ['GitHub', 'github', github],
  ['LinkedIn', 'linkedin', 'https://www.linkedin.com/in/shubhamjadhav7066149532'],
  ['Instagram', 'instagram', 'https://www.instagram.com/Itzz_shubzz_07'],
  ['Email', '✉', 'mailto:shubhamjadhav0715@gmail.com'],
  ['Portfolio', '◎', portfolio],
];
for (const [label, mark, url] of socials) {
  const social = link('', url);
  social.setAttribute('aria-label', label);
  social.append(icon(mark));
  byId('socials').append(social);
}

function renderStats(data) {
  for (const field of ['repos', 'commits', 'stars']) {
    if (!Number.isSafeInteger(data[field])) continue;
    document.querySelectorAll(`[data-stat="${field}"]`).forEach(el => {
      el.textContent = number.format(data[field]);
    });
  }
}

function renderCalendar(days, updated) {
  const first = new Date(`${days[0][0]}T00:00:00Z`);
  const offset = first.getUTCDay();
  let previousLabelWeek = -3;
  const weeks = Math.ceil((days.length + offset) / 7);
  const calendar = byId('calendar');
  calendar.parentElement.style.setProperty('--weeks', weeks);
  const totals = new Map();
  let lastMonth = '';
  let current = 0;
  let longest = 0;
  const fragment = document.createDocumentFragment();
  for (let index = 0; index < offset; index++) fragment.append(node('span'));

  for (const [index, [date, count, level]] of days.entries()) {
    const utc = new Date(`${date}T00:00:00Z`);
    const key = date.slice(0, 7);
    const week = Math.floor((index + offset) / 7);
    if (key !== lastMonth && week - previousLabelWeek >= 3) {
      const label = node('span', '', month.format(utc));
      label.style.gridColumn = week + 1;
      byId('months').append(label);
      lastMonth = key;
      previousLabelWeek = week;
    }
    const cell = node('span', 'day');
    cell.dataset.level = level;
    cell.title = `${dayLabel.format(utc)} · ${number.format(count)} contribution${count === 1 ? '' : 's'}`;
    cell.setAttribute('role', 'img');
    cell.setAttribute('aria-label', cell.title);
    fragment.append(cell);
    totals.set(key, (totals.get(key) ?? 0) + count);
    current = count > 0 ? current + 1 : 0;
    longest = Math.max(longest, current);
  }

  if (days.at(-1)[1] === 0) {
    for (let index = days.length - 2; index >= 0 && days[index][1] > 0; index--) current++;
  }
  calendar.append(fragment);
  byId('current').textContent = `${current} ${current === 1 ? 'Day' : 'Days'}`;
  byId('longest').textContent = `${longest} ${longest === 1 ? 'Day' : 'Days'}`;
  const total = days.reduce((sum, day) => sum + day[1], 0);
  byId('calendar-note').textContent = `${number.format(total)} contributions · Updated ${dayLabel.format(new Date(updated))}`;

  const months = [...totals];
  const recent = months.slice(-12);
  const max = Math.max(1, ...recent.map(([, count]) => count));
  for (const [key, count] of recent) {
    const bar = node('span');
    bar.style.height = `${count / max * 100}%`;
    bar.title = `${month.format(new Date(`${key}-01T00:00:00Z`))} ${key.slice(0, 4)} · ${number.format(count)} contributions`;
    bar.setAttribute('role', 'img');
    bar.setAttribute('aria-label', bar.title);
    byId('bars').append(bar);
  }
}

function renderLanguages(values) {
  const sorted = Object.entries(values).sort((a, b) => b[1] - a[1]);
  const total = sorted.reduce((sum, [, bytes]) => sum + bytes, 0);
  if (!total) return;
  const top = sorted.slice(0, 5);
  const remainder = sorted.slice(5).reduce((sum, [, bytes]) => sum + bytes, 0);
  if (remainder) top.push(['Other', remainder]);
  const colors = ['#f8e646', '#2cabe5', '#4599f8', '#fa7547', '#ad53fa', '#c8bbe0'];
  for (const [index, [language, bytes]] of top.entries()) {
    const percentage = bytes / total * 100;
    const item = node('li');
    const track = node('span', 'track');
    const fill = node('span');
    fill.style.width = `${percentage}%`;
    fill.style.setProperty('--color', colors[index]);
    track.append(fill);
    item.append(node('span', '', language), track, node('span', '', `${percentage >= 10 ? percentage.toFixed(0) : percentage.toFixed(1)}%`));
    byId('languages').append(item);
  }
}

async function json(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(9000) });
  if (!response.ok) throw new Error(`GitHub data request returned ${response.status}`);
  return response.json();
}

async function loadData() {
  try {
    const snapshot = await json('github-data.json');
    renderStats(snapshot);
    renderCalendar(snapshot.days, snapshot.updated);
    renderLanguages(snapshot.languages);
  } catch {
    byId('calendar-note').replaceChildren(link('View contribution data on GitHub', `${github}?tab=overview`));
  }

  try {
    let page = 1;
    const repos = [];
    for (;;) {
      const batch = await json(`https://api.github.com/users/${user}/repos?type=owner&per_page=100&page=${page}`);
      repos.push(...batch);
      if (batch.length < 100) break;
      page++;
    }
    renderStats({ repos: repos.length, stars: repos.reduce((total, repo) => total + repo.stargazers_count, 0) });
  } catch {
    // The public snapshot remains visible during API rate limits or outages.
  }
}

document.querySelectorAll('.menu a').forEach(item => {
  item.addEventListener('click', () => item.closest('details').open = false);
});

const terminal = byId('terminal');
byId('terminal-open').addEventListener('click', () => terminal.showModal());
const destinations = { projects: '#projects', about: '#about', analytics: '#analytics', github, portfolio };
byId('command').addEventListener('submit', event => {
  event.preventDefault();
  const input = byId('terminal-input');
  const command = input.value.trim().toLowerCase();
  input.value = '';
  const output = byId('terminal-output');
  if (Object.hasOwn(destinations, command)) {
    terminal.close();
    location.href = destinations[command];
    return;
  }
  output.textContent = command === 'clear' ? '' :
    command === 'help' ? 'Commands: about, projects, analytics, github, portfolio, whoami, clear' :
    command === 'whoami' ? 'Shubham Jadhav · Full-Stack Developer · Pune, India' :
    command ? `Unknown command: ${command}` : output.textContent;
});

function animateParticles() {
  const canvas = byId('particles');
  const context = canvas.getContext('2d');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const dots = Array.from({ length: 70 }, () => [Math.random(), Math.random(), Math.random()]);
  let frame;
  let width;
  let height;
  function draw(time = 0) {
    context.clearRect(0, 0, width, height);
    for (const [x, y, seed] of dots) {
      const pos = (x + time * (.000003 + seed * .000009)) % 1;
      context.beginPath();
      context.arc(pos * width, y * height, .4 + seed * 1.15, 0, Math.PI * 2);
      context.fillStyle = `rgba(220,145,255,${.15 + .45 * Math.abs(Math.sin(time * .001 + seed * 5))})`;
      context.fill();
    }
  }
  function tick(time) {
    draw(time);
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    draw();
    if (!motion.matches && !document.hidden) frame = requestAnimationFrame(tick);
  }
  new ResizeObserver(() => {
    const scale = Math.min(2, devicePixelRatio);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * scale;
    canvas.height = height * scale;
    context.scale(scale, scale);
    sync();
  }).observe(canvas);
  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
}

loadData();
animateParticles();
