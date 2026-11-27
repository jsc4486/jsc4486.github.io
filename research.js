(() => {
  document.documentElement.classList.add('js');
  const sectionTabs = document.querySelector('.section-tabs');
  const panelButtons = [...sectionTabs.querySelectorAll('button')];
  const panels = [...document.querySelectorAll('.content-panel')];
  sectionTabs.hidden = false;
  sectionTabs.setAttribute('role', 'tablist');
  panelButtons.forEach(button => {
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', button.dataset.panel);
    const panel = document.getElementById(button.dataset.panel);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', button.id);
    panel.tabIndex = 0;
  });
  function showPanel(panelId) {
    panels.forEach(panel => { panel.hidden = panel.id !== panelId; });
    panelButtons.forEach(button => {
      const selected = button.dataset.panel === panelId;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
  }
  function revealHash(scroll = true) {
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    const target = document.getElementById(id);
    const panel = target?.closest('.content-panel');
    if (panel) {
      showPanel(panel.id);
      for (let parent = target.parentElement; parent && parent !== panel; parent = parent.parentElement) {
        if (parent.tagName === 'DETAILS') parent.open = true;
      }
      if (scroll) target.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  panelButtons.forEach((button, index) => {
    button.addEventListener('click', () => {
      showPanel(button.dataset.panel);
      const panel = document.getElementById(button.dataset.panel);
      history.pushState(null, '', '#' + panel.dataset.default);
      const offset = document.querySelector('.site-header').offsetHeight + sectionTabs.offsetHeight + 20;
      window.scrollTo({top:window.scrollY + panel.getBoundingClientRect().top - offset,behavior:'instant'});
    });
    button.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % panelButtons.length;
      if (event.key === 'ArrowLeft') next = (index - 1 + panelButtons.length) % panelButtons.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = panelButtons.length - 1;
      if (next !== undefined) { event.preventDefault(); panelButtons[next].focus(); panelButtons[next].click(); }
    });
  });
  document.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener('click', event => {
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    const panel = target.closest('.content-panel');
    if (panel) showPanel(panel.id);
    event.preventDefault();
    history.pushState(null, '', link.hash);
    target.scrollIntoView({block:'start',behavior:'instant'});
  }));
  window.addEventListener('hashchange', () => revealHash());
  window.addEventListener('popstate', () => {
    if (!location.hash || location.hash === '#top') { showPanel('panel-research'); window.scrollTo(0,0); }
    else revealHash();
  });
  showPanel('panel-research');
  revealHash();
  const menuButton = document.querySelector('.menu-toggle');
  const mainNav = document.querySelector('#main-nav');
  menuButton.hidden = false;
  function closeMenu() {
    mainNav.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.textContent = '메뉴';
  }
  menuButton.addEventListener('click', () => {
    const open = mainNav.classList.toggle('is-open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.textContent = open ? '닫기' : '메뉴';
  });
  mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && mainNav.classList.contains('is-open')) {
      closeMenu(); menuButton.focus();
    }
  });
  const filters = document.querySelector('.publication-filters');
  filters.hidden = false;
  function filterPapers(category) {
    let count = 0;
    document.querySelectorAll('.publication-category').forEach(group => {
      group.hidden = category !== 'all' && group.dataset.category !== category;
      if (!group.hidden) count += group.querySelectorAll('.publication').length;
    });
    filters.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
    filters.querySelector('.filter-count').textContent = `${count}편`;
  }
  filters.querySelectorAll('button').forEach(button => button.addEventListener('click', () => filterPapers(button.dataset.filter)));
  filterPapers('all');
  const dialog = document.querySelector('#figure-dialog');
  const host = dialog.querySelector('.dialog-image');
  const caption = dialog.querySelector('#figure-caption');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !reducedMotion.matches;
  let opener;
  function syncMotion() {
    document.querySelectorAll('img[data-motion]').forEach(img => {
      const source = playing ? img.dataset.motion : img.dataset.poster;
      if (img.getAttribute('src') !== source) img.src = source;
    });
    document.querySelectorAll('.motion-toggle').forEach(button => {
      button.textContent = playing ? '동작 정지' : '동작 재생';
      button.setAttribute('aria-pressed', String(playing));
    });
  }
  document.querySelectorAll('.motion-toggle').forEach(button => {
    button.addEventListener('click', () => { playing = !playing; syncMotion(); });
  });
  document.querySelectorAll('.figure-open').forEach(button => {
    button.addEventListener('click', () => {
      opener = button;
      host.replaceChildren(button.querySelector('.image-frame').cloneNode(true));
      host.querySelectorAll('img').forEach(img => { img.loading = 'eager'; });
      caption.textContent = button.dataset.caption;
      dialog.querySelector('.dialog-motion').hidden = !host.querySelector('[data-motion]');
      syncMotion();
      dialog.showModal();
    });
  });
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { host.replaceChildren(); opener?.focus(); });
  reducedMotion.addEventListener('change', event => { playing = !event.matches; syncMotion(); });
  syncMotion();
})();
