(() => {
  'use strict';

  const SKILLS = {
    nextjs: {
      name: 'Next.js',
      context: 'Used in Ledgerly',
      tiles: [
        ['15.4', 'Next.js App Router in Ledgerly, live on Vercel'],
        ['2', 'Middleware layers, Arcjet bot and rate limiting followed by Clerk auth'],
        ['Server Actions', 'All data mutations, with no separate API layer'],
        ['Gemini 2.5 Flash', 'Receipt scanning route']
      ]
    },
    'node-go': {
      name: 'Node.js & Go',
      context: 'Used in Ledgerly and Pacer',
      tiles: [
        ['~9x', 'Pacer dispatch throughput after a one-line Kafka producer fix found through load testing'],
        ['~3.7s', 'Leader failover after a hard crash with a 3s election TTL, under 1s on graceful shutdown'],
        ['~16%', 'Keys remapped when adding a sixth node to a five-node hash ring, versus ~83% for hash % N'],
        ['1 of 5', 'Goroutines winning a contested job claim, proven under go test -race']
      ],
      note: "Ledgerly's Server Actions, route handlers and Inngest functions run on Node.js."
    },
    postgresql: {
      name: 'PostgreSQL',
      context: 'Used in Ledgerly and Pacer',
      tiles: [
        ['4', 'Ledgerly tables modelled with Prisma 6, users, accounts, transactions and budgets'],
        ['Decimal', 'Money stored as Decimal, never Float'],
        ['SKIP LOCKED', 'Pacer workers claim runs with FOR UPDATE SKIP LOCKED and no external coordination'],
        ['UNIQUE', '(job_id, scheduled_for) prevents double-firing']
      ]
    }
  };

  const PROJECTS = {
    ledgerly: {
      description: 'Ledgerly is an AI finance platform built with the Next.js 15 App Router and Server Actions for mutations. Prisma connects PostgreSQL with Decimal money values and balance reconciliation inside a database transaction.',
      highlights: [
        'Arcjet runs before Clerk in middleware.',
        'Gemini 2.5 Flash scans receipts into transactions.',
        'Inngest cron handles recurring transactions and budget alert emails through Resend.'
      ],
      stack: ['Next.js', 'Prisma', 'PostgreSQL', 'Clerk', 'Arcjet', 'Gemini', 'Inngest'],
      links: [
        ['Live', 'https://ledgerly-finance-one.vercel.app/'],
        ['Repo', 'https://github.com/PrathamPeriwal/Ledgerly']
      ]
    },
    pacer: {
      description: 'Pacer is a distributed job scheduler in Go with etcd leader election so only one scheduler is active. Postgres is the source of truth for SKIP LOCKED claims and fencing, with at-least-once delivery and idempotent, fenced execution.',
      highlights: [
        'A transactional outbox sends jobs to Kafka, hash-partitioned by job.',
        'Redis provides per-tenant rate limiting.',
        'Load testing exposed a 1s Kafka linger. Fixing it gave ~9x throughput, and chaos tests used kill -9.'
      ],
      stack: ['Go', 'etcd', 'PostgreSQL', 'Kafka', 'Redis'],
      links: [['Repo', 'https://github.com/PrathamPeriwal/Pacer']]
    }
  };

  function initTheme() {
    const root = document.documentElement;
    const toggle = document.querySelector('.theme-toggle');
    const label = toggle.querySelector('.theme-label');
    const system = matchMedia('(prefers-color-scheme: light)');
    const themeColor = document.querySelector('meta[name="theme-color"]');
    let choice;
    try { choice = localStorage.getItem('profile-theme'); } catch {}
    if (choice !== 'light' && choice !== 'dark') choice = null;

    function apply(theme) {
      root.dataset.theme = theme;
      const next = theme === 'dark' ? 'Light' : 'Dark';
      label.textContent = next;
      toggle.setAttribute('aria-label', 'Switch to ' + next.toLowerCase() + ' theme');
      themeColor.setAttribute('content', theme === 'light' ? '#eef3f8' : '#050608');
    }

    apply(choice || (system.matches ? 'light' : 'dark'));
    toggle.addEventListener('click', () => {
      choice = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('profile-theme', choice); } catch {}
      apply(choice);
    });
    system.addEventListener('change', () => {
      if (!choice) apply(system.matches ? 'light' : 'dark');
    });
    window.addEventListener('storage', (event) => {
      if (event.key !== 'profile-theme' && event.key !== null) return;
      choice = event.newValue === 'light' || event.newValue === 'dark' ? event.newValue : null;
      apply(choice || (system.matches ? 'light' : 'dark'));
    });
    return () => toggle.click();
  }

  function initCardTilt() {
    const card = document.querySelector('[data-profile-card]');
    const pointer = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');

    function reset() {
      card.classList.remove('is-tilting');
      for (const key of ['--tilt-x', '--tilt-y', '--spot-x', '--spot-y']) card.style.removeProperty(key);
    }

    card.addEventListener('pointermove', (event) => {
      if (!pointer.matches || reduced.matches || event.pointerType !== 'mouse') return;
      const bounds = card.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
      const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
      let rx = (0.5 - y) * 6;
      let ry = (x - 0.5) * 6;
      const scale = Math.min(1, 3 / (Math.hypot(rx, ry) || 1));
      rx *= scale;
      ry *= scale;
      card.style.setProperty('--tilt-x', rx.toFixed(2) + 'deg');
      card.style.setProperty('--tilt-y', ry.toFixed(2) + 'deg');
      card.style.setProperty('--spot-x', x * 100 + '%');
      card.style.setProperty('--spot-y', y * 100 + '%');
      card.classList.add('is-tilting');
    });
    card.addEventListener('pointerleave', reset);
    card.addEventListener('pointercancel', reset);
    pointer.addEventListener('change', reset);
    reduced.addEventListener('change', reset);
  }

  function initNameAnimation() {
    const name = document.querySelector('.display-name');
    const letters = Array.from(name.querySelectorAll('.letter'));
    const pointer = matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const states = letters.map((letter, index) => {
      letter.style.setProperty('--letter-index', index);
      return { value: 0, velocity: 0, target: 0 };
    });
    let frame = 0;
    let flashTimer = 0;
    let flashEnd = 0;

    function tick() {
      let settling = false;
      states.forEach((state, index) => {
        state.velocity = (state.velocity + (state.target - state.value) * 0.16) * 0.72;
        state.value += state.velocity;
        if (Math.abs(state.target - state.value) < 0.002 && Math.abs(state.velocity) < 0.002) {
          state.value = state.target;
          state.velocity = 0;
        } else {
          settling = true;
        }
        const style = letters[index].style;
        style.setProperty('--letter-lift', (-5 * state.value).toFixed(2) + 'px');
        style.setProperty('--letter-skew', (-3 * state.value).toFixed(2) + 'deg');
        style.setProperty('--letter-weight', String(Math.round(850 + 50 * state.value)));
      });
      frame = settling ? requestAnimationFrame(tick) : 0;
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(tick);
    }

    function reset() {
      if (reduced.matches || !pointer.matches) {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        states.forEach((state, index) => {
          state.value = state.velocity = state.target = 0;
          for (const key of ['--letter-lift', '--letter-skew', '--letter-weight']) letters[index].style.removeProperty(key);
        });
      } else {
        states.forEach((state) => { state.target = 0; });
        schedule();
      }
    }

    document.addEventListener('pointermove', (event) => {
      if (!pointer.matches || reduced.matches || event.pointerType !== 'mouse') return;
      let changed = false;
      letters.forEach((letter, index) => {
        const word = letter.parentElement.getBoundingClientRect();
        const x = word.left + letter.offsetLeft + letter.offsetWidth / 2;
        const y = word.top + letter.offsetTop + letter.offsetHeight / 2;
        const distance = Math.hypot(event.clientX - x, event.clientY - y);
        const target = Math.max(0, 1 - distance / 130);
        if (Math.abs(target - states[index].target) > 0.001) changed = true;
        states[index].target = target;
      });
      if (changed) schedule();
    });
    document.documentElement.addEventListener('pointerleave', reset);
    window.addEventListener('blur', reset);

    function syncMotion() {
      clearInterval(flashTimer);
      clearTimeout(flashEnd);
      name.classList.remove('flash');
      const art = document.querySelector('.ambient-art');
      if (reduced.matches) {
        reset();
        if (art.pauseAnimations) art.pauseAnimations();
      } else {
        if (art.unpauseAnimations) art.unpauseAnimations();
        if (pointer.matches) {
          flashTimer = setInterval(() => {
            if (document.hidden) return;
            name.classList.add('flash');
            flashEnd = setTimeout(() => name.classList.remove('flash'), 150);
          }, 8000);
        }
      }
    }

    pointer.addEventListener('change', () => { reset(); syncMotion(); });
    reduced.addEventListener('change', syncMotion);
    syncMotion();
  }

  function initSkillDrawer() {
    const drawer = document.querySelector('.skill-drawer');
    const closeButton = drawer.querySelector('.drawer-close');
    const title = drawer.querySelector('#drawer-title');
    const context = drawer.querySelector('.drawer-context');
    const tiles = drawer.querySelector('.proof-tiles');
    const note = drawer.querySelector('.drawer-note');
    let trigger = null;

    function close() {
      if (!trigger) return false;
      const previous = trigger;
      trigger = null;
      previous.setAttribute('aria-expanded', 'false');
      previous.focus({ preventScroll: true });
      drawer.classList.remove('is-open');
      drawer.inert = true;
      drawer.setAttribute('aria-hidden', 'true');
      return true;
    }

    document.querySelectorAll('.stack-row').forEach((button) => {
      button.setAttribute('aria-controls', 'skill-drawer');
      button.setAttribute('aria-expanded', 'false');
      button.addEventListener('click', () => {
        const skill = SKILLS[button.dataset.skill];
        if (!skill) return;
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
        trigger = button;
        button.setAttribute('aria-expanded', 'true');
        title.textContent = skill.name;
        context.textContent = skill.context;
        note.textContent = skill.note || '';
        tiles.replaceChildren();
        skill.tiles.forEach(([value, label]) => {
          const tile = document.createElement('div');
          const number = document.createElement('strong');
          const caption = document.createElement('span');
          tile.className = 'proof-tile';
          number.className = 'proof-value';
          caption.className = 'proof-label';
          number.textContent = value;
          caption.textContent = label;
          tile.append(number, caption);
          tiles.append(tile);
        });
        drawer.inert = false;
        drawer.setAttribute('aria-hidden', 'false');
        drawer.classList.add('is-open');
        drawer.scrollTop = 0;
        requestAnimationFrame(() => requestAnimationFrame(() => {
          if (trigger === button) closeButton.focus({ preventScroll: true });
        }));
      });
    });
    closeButton.addEventListener('click', close);
    return close;
  }

  function initProjects() {
    const composition = document.querySelector('.composition');
    const projects = Array.from(document.querySelectorAll('.project'));
    let active = null;

    function fill(project) {
      const data = PROJECTS[project.dataset.project];
      const content = document.createElement('div');
      content.className = 'project-content';
      const description = document.createElement('p');
      description.textContent = data.description;
      const highlights = document.createElement('ul');
      data.highlights.forEach((line) => {
        const item = document.createElement('li');
        item.textContent = line;
        highlights.append(item);
      });
      const tags = document.createElement('div');
      tags.className = 'project-tags';
      tags.setAttribute('aria-label', 'Project stack');
      data.stack.forEach((name) => {
        const tag = document.createElement('span');
        tag.textContent = name;
        tags.append(tag);
      });
      const links = document.createElement('div');
      links.className = 'project-links';
      data.links.forEach(([label, url]) => {
        const link = document.createElement('a');
        link.textContent = label + ' ↗';
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        links.append(link);
      });
      content.append(description, highlights, tags, links);
      project.querySelector('.project-inner').append(content);
    }

    function close() {
      if (!active) return false;
      const trigger = active.querySelector('.project-trigger');
      if (active.contains(document.activeElement) && document.activeElement !== trigger) trigger.focus();
      trigger.setAttribute('aria-expanded', 'false');
      const panel = active.querySelector('.project-expand');
      panel.inert = true;
      panel.setAttribute('aria-hidden', 'true');
      active.classList.remove('is-open');
      composition.classList.remove('project-open');
      active = null;
      return true;
    }

    function open(id, focus = false) {
      const project = projects.find((item) => item.dataset.project === id);
      if (!project) return;
      if (active !== project) {
        close();
        active = project;
        project.querySelector('.project-trigger').setAttribute('aria-expanded', 'true');
        const panel = project.querySelector('.project-expand');
        panel.inert = false;
        panel.setAttribute('aria-hidden', 'false');
        project.classList.add('is-open');
        composition.classList.add('project-open');
      }
      if (focus) project.querySelector('.project-trigger').focus();
    }

    projects.forEach((project) => {
      fill(project);
      project.querySelector('.project-trigger').addEventListener('click', () => {
        if (active === project) close();
        else open(project.dataset.project);
      });
    });
    return { open, close };
  }

  function initToast() {
    const toast = document.querySelector('.toast');
    let timer;
    return (message) => {
      clearTimeout(timer);
      toast.textContent = message;
      toast.classList.add('is-visible');
      timer = setTimeout(() => {
        toast.classList.remove('is-visible');
        toast.textContent = '';
      }, 2400);
    };
  }

  function initCopyEmail(notify) {
    const email = 'prathamperiwal5@gmail.com';

    async function copy() {
      let copied = false;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(email);
          copied = true;
        } catch {}
      }
      if (!copied) {
        const previous = document.activeElement;
        const field = document.createElement('textarea');
        field.value = email;
        field.setAttribute('readonly', '');
        field.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        document.body.append(field);
        field.select();
        try { copied = document.execCommand('copy'); } catch {}
        field.remove();
        if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
      }
      notify(copied ? 'Email copied' : 'Could not copy email');
    }

    document.querySelector('.copy-button').addEventListener('click', copy);
    return copy;
  }

  function initVCard(notify) {
    document.querySelector('.save-button').addEventListener('click', () => {
      const vcard = [
        'BEGIN:VCARD', 'VERSION:3.0', 'FN:Pratham Periwal', 'N:Periwal;Pratham;;;',
        'TITLE:Software Engineer', 'EMAIL:prathamperiwal5@gmail.com',
        'URL:https://prathamperiwal.dev/', 'URL:https://github.com/PrathamPeriwal',
        'URL:https://www.linkedin.com/in/prathamperiwal/', 'END:VCARD', ''
      ].join('\r\n');
      const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Pratham-Periwal.vcf';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      notify('Contact download started');
    });
  }

  function initShortcuts({ toggleTheme, copyEmail, closeDrawer, projects }) {
    const dialog = document.querySelector('.shortcut-dialog');
    const help = document.querySelector('.help-trigger');
    let previous = null;

    function showHelp() {
      if (dialog.open) return;
      closeDrawer();
      previous = document.activeElement;
      dialog.showModal();
      dialog.querySelector('.help-close').focus();
    }

    help.addEventListener('click', showHelp);
    dialog.querySelector('.help-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('cancel', () => { projects.close(); });
    dialog.addEventListener('close', () => {
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
      previous = null;
    });
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'Tab') {
        const controls = Array.from(dialog.querySelectorAll('button, a[href], input, [tabindex]:not([tabindex="-1"])'));
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
    document.addEventListener('keydown', (event) => {
      if (dialog.open || event.ctrlKey || event.altKey || event.metaKey || event.repeat) return;
      const target = event.target;
      if (target instanceof Element && target.closest('input, textarea, select, [contenteditable="true"]')) return;
      const key = event.key.toLowerCase();
      if (key === 'escape') {
        const drawerClosed = closeDrawer();
        const projectClosed = projects.close();
        if (drawerClosed || projectClosed) event.preventDefault();
      } else if (key === 't') {
        event.preventDefault();
        toggleTheme();
      } else if (key === 'c') {
        event.preventDefault();
        copyEmail();
      } else if (key === '?') {
        event.preventDefault();
        showHelp();
      } else if (key === '1' || key === '2') {
        event.preventDefault();
        closeDrawer();
        projects.open(key === '1' ? 'ledgerly' : 'pacer', true);
      }
    });
  }

  const toggleTheme = initTheme();
  initCardTilt();
  initNameAnimation();
  const closeDrawer = initSkillDrawer();
  const projects = initProjects();
  const notify = initToast();
  const copyEmail = initCopyEmail(notify);
  initVCard(notify);
  initShortcuts({ toggleTheme, copyEmail, closeDrawer, projects });
})();
