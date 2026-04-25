/* =========================================================
   Ting site — live demo logic
   Continuously animates the four question types on the demo
   stage to make the page feel like an open session.
   ========================================================= */
(function () {
  'use strict';

  // ----- MOBILE NAV (burger) -----
  const navToggle = document.getElementById('navToggle');
  const navMobile = document.getElementById('navMobile');
  function setNav(open) {
    if (!navToggle || !navMobile) return;
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    navMobile.setAttribute('data-open', open ? 'true' : 'false');
    navMobile.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.body.classList.toggle('nav-open', open);
  }
  if (navToggle && navMobile) {
    navToggle.addEventListener('click', () => {
      const open = navToggle.getAttribute('aria-expanded') !== 'true';
      setNav(open);
    });
    navMobile.querySelectorAll('[data-nav-link]').forEach(a => {
      a.addEventListener('click', () => setNav(false));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setNav(false);
    });
    // Close menu if viewport grows past mobile breakpoint
    const mql = window.matchMedia('(min-width: 901px)');
    mql.addEventListener('change', (e) => { if (e.matches) setNav(false); });
  }

  // ----- viewport helper -----
  const isMobile = () => window.matchMedia('(max-width: 560px)').matches;

  // ----- TAB SWITCHING -----
  const items = document.querySelectorAll('.demo-side .item');
  const panels = document.querySelectorAll('.panel');
  const slideLabel = document.getElementById('demoSlide');
  const ticker = document.getElementById('demoTicker');

  function showTab(name, idx) {
    items.forEach(i => {
      const active = i.dataset.tab === name;
      i.classList.toggle('active', active);
      i.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    panels.forEach(p => {
      const match = p.dataset.panel === name;
      // word-cloud panel uses display:contents in markup, others are block
      p.hidden = !match;
    });
    if (slideLabel) slideLabel.textContent = `Folie ${idx} / 4`;
  }
  items.forEach((it, idx) => {
    it.addEventListener('click', () => showTab(it.dataset.tab, idx + 1));
  });

  // ----- WORD CLOUD -----
  const wcStage = document.getElementById('wcStage');
  const wcWords = [
    { w: 'neugierig',  n: 24 },
    { w: 'gespannt',   n: 18 },
    { w: 'müde',       n: 12 },
    { w: 'bereit',     n: 9  },
    { w: 'skeptisch',  n: 7  },
    { w: 'hoffnungsvoll', n: 6 },
    { w: 'wach',       n: 5  },
    { w: 'unsicher',   n: 4  },
    { w: 'fokussiert', n: 4  },
    { w: 'koffeiniert',n: 3  },
    { w: 'da',         n: 3  },
    { w: 'zuhörend',   n: 2  },
    { w: 'motiviert',  n: 2  },
    { w: 'zweifelnd',  n: 1  },
  ];
  function sizeFor(n) {
    if (n >= 20) return 'size-xl';
    if (n >= 12) return 'size-lg';
    if (n >= 6)  return 'size-md';
    if (n >= 3)  return 'size-sm';
    return 'size-xs';
  }
  function renderCloud() {
    if (!wcStage) return;
    wcStage.innerHTML = '';
    // On mobile, show only the top words (heaviest first) so the cloud
    // doesn't overflow or become an unreadable wall of text.
    const limit = isMobile() ? 8 : wcWords.length;
    const top = wcWords.slice().sort((a, b) => b.n - a.n).slice(0, limit);
    // shuffle the visible subset a little for organic feel
    const arr = top.sort(() => Math.random() - 0.5);
    arr.forEach(({ w, n }) => {
      const el = document.createElement('span');
      el.className = `word ${sizeFor(n)}`;
      el.textContent = w;
      wcStage.appendChild(el);
    });
  }
  renderCloud();

  function bumpCloud() {
    // 80% bump existing word, 20% add a fresh one
    if (Math.random() < 0.2) {
      const fresh = ['inspiriert','still','offen','pragmatisch','rastlos','einig','entschlossen','präsent'];
      const word = fresh[Math.floor(Math.random()*fresh.length)];
      let entry = wcWords.find(x => x.w === word);
      if (entry) entry.n += 1;
      else wcWords.push({ w: word, n: 1 });
    } else {
      const entry = wcWords[Math.floor(Math.random()*Math.min(8, wcWords.length))];
      entry.n += 1;
    }
    renderCloud();
    // stamp animation on the heaviest matching one
    const target = wcStage && wcStage.querySelector('.word');
    if (target) {
      target.classList.remove('stamp-in');
      void target.offsetWidth;
      target.classList.add('stamp-in');
    }
  }

  // ----- POLL -----
  const pollStage = document.getElementById('pollStage');
  const pollData = [
    { letter: 'A', label: 'Berlin — zentral, große Location',  votes: 42 },
    { letter: 'B', label: 'Lissabon — wärmer, günstige Flüge', votes: 31 },
    { letter: 'C', label: 'München — gut erreichbar',          votes: 27 },
    { letter: 'D', label: 'Nur online — ganz einfach',         votes: 18 },
  ];
  function renderPoll() {
    if (!pollStage) return;
    const total = pollData.reduce((s, r) => s + r.votes, 0) || 1;
    const max = Math.max(...pollData.map(r => r.votes));
    pollStage.innerHTML = '';
    pollData.forEach(r => {
      const pct = Math.round((r.votes / total) * 100);
      const widthPct = Math.round((r.votes / max) * 100);
      const isLead = r.votes === max;
      const row = document.createElement('div');
      row.className = 'row' + (isLead ? ' lead' : '');
      row.innerHTML = `
        <div class="letter">${r.letter}</div>
        <div class="bar-track">
          <div class="bar" style="width: ${widthPct}%"></div>
          <div class="bar-label">${r.label}</div>
        </div>
        <div class="pct">${pct}%</div>
      `;
      pollStage.appendChild(row);
    });
  }
  renderPoll();

  function bumpPoll() {
    // weighted to grow the leader most often
    const weights = [0.45, 0.27, 0.18, 0.10];
    const r = Math.random();
    let acc = 0, idx = 0;
    for (let i = 0; i < weights.length; i++) {
      acc += weights[i];
      if (r < acc) { idx = i; break; }
    }
    pollData[idx].votes += 1 + Math.floor(Math.random() * 2);
    renderPoll();
  }

  // ----- SCALE -----
  const scaleStage = document.getElementById('scaleStage');
  const scaleData = [
    { label: 'Klarheit',     avg: 7.4 },
    { label: 'Ambition',     avg: 8.2 },
    { label: 'Machbarkeit',  avg: 5.6 },
    { label: 'Wirkung',      avg: 7.8 },
  ];
  function renderScale() {
    if (!scaleStage) return;
    scaleStage.innerHTML = '';
    scaleData.forEach(r => {
      const left = (r.avg / 10) * 100;
      const row = document.createElement('div');
      row.className = 'scale-row';
      row.innerHTML = `
        <div class="lab">${r.label}</div>
        <div class="track">
          <div class="ticks">${'<span></span>'.repeat(10)}</div>
          <div class="marker" style="left: ${left}%"></div>
        </div>
        <div class="avg">${r.avg.toFixed(1)} <span style="color: var(--fg3); font-weight: 500;">/10</span></div>
      `;
      scaleStage.appendChild(row);
    });
  }
  renderScale();

  function bumpScale() {
    const idx = Math.floor(Math.random() * scaleData.length);
    const drift = (Math.random() - 0.5) * 0.4;
    let v = scaleData[idx].avg + drift;
    v = Math.max(2.5, Math.min(9.5, v));
    scaleData[idx].avg = Math.round(v * 10) / 10;
    renderScale();
  }

  // ----- Q&A -----
  const qaStage = document.getElementById('qaStage');
  const qaData = [
    { body: 'Wie wird das Budget zwischen den Standorten verteilt?', who: 'Anonym', votes: 28, featured: true },
    { body: 'Bekommen Remote-Mitarbeiter dasselbe Equipment-Budget?', who: 'M. · Engineering', votes: 19 },
    { body: 'Wie sieht Erfolg für Q3 konkret aus?', who: 'Anonym', votes: 14 },
    { body: 'Können wir die meetingfreien Mittwoche nochmal diskutieren?', who: 'J. · Design', votes: 11 },
    { body: 'Wann öffnet das neue Büro?', who: 'Anonym', votes: 6 },
  ];
  function renderQA() {
    if (!qaStage) return;
    qaStage.innerHTML = '';
    qaData
      .slice()
      .sort((a, b) => b.votes - a.votes)
      .slice(0, 4)
      .forEach((q, i) => {
        const isFeatured = i === 0;
        const item = document.createElement('div');
        item.className = 'qa-item' + (isFeatured ? ' featured' : '');
        item.innerHTML = `
          <div class="vote-up">
            <span class="arrow">↑</span>
            <span>${q.votes}</span>
          </div>
          <div>
            <div class="body">${q.body}</div>
            <div class="who">${q.who}</div>
          </div>
          <div class="stamp">${isFeatured ? 'Hervorgehoben' : '#' + (i + 1)}</div>
        `;
        qaStage.appendChild(item);
      });
  }
  renderQA();

  function bumpQA() {
    if (Math.random() < 0.85) {
      // upvote a weighted item
      const weights = [0.45, 0.25, 0.15, 0.1, 0.05];
      const r = Math.random();
      let acc = 0, idx = 0;
      for (let i = 0; i < weights.length && i < qaData.length; i++) {
        acc += weights[i];
        if (r < acc) { idx = i; break; }
      }
      qaData[idx].votes += 1;
    } else {
      // a new question arrives
      const fresh = [
        { body: 'Ist ein Einstellungsstopp für nächstes Quartal geplant?', who: 'Anonym', votes: 1 },
        { body: 'Wie verändert KI-Tooling unsere Roadmap?', who: 'A. · Product', votes: 1 },
        { body: 'Gibt es nach jedem All-Hands eine Zusammenfassung per Mail?', who: 'Anonym', votes: 1 },
      ];
      const pick = fresh[Math.floor(Math.random()*fresh.length)];
      // avoid duplicates
      if (!qaData.find(q => q.body === pick.body)) qaData.push(pick);
    }
    renderQA();
  }

  // ----- TICKER -----
  const phrases = [
    '+ 3 Stimmen gerade eben',
    '+ 1 neue Frage',
    '+ 7 Stimmen diese Sekunde',
    'Wort „neugierig" im Trend',
    '+ 2 Bewertungen auf Wirkung',
    '128 stimmen ab',
    'Code · 482 109',
  ];
  let pIdx = 0;
  function tick() {
    if (!ticker) return;
    pIdx = (pIdx + 1) % phrases.length;
    ticker.textContent = phrases[pIdx];
  }

  // ----- HERO COUNT TICKER -----
  const heroCount = document.getElementById('hero-count');
  let count = 128;
  function bumpHero() {
    if (!heroCount) return;
    const delta = Math.random() < 0.7 ? 1 : 2;
    count += delta;
    if (count > 198) count = 128;
    heroCount.textContent = count;
  }

  // ----- HERO CODE: don't animate on hero (feels broken) -----

  // ----- LOOP -----
  // Drive each demo continuously so the page always feels live.
  setInterval(bumpCloud, 1100);
  setInterval(bumpPoll,  1500);
  setInterval(bumpScale, 1700);
  setInterval(bumpQA,    1900);
  setInterval(tick,       900);
  setInterval(bumpHero,  1400);

})();
