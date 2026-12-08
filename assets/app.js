const ACTIVE_PROVIDER = 'laurel';
const ACTIVE_PACK = null;
const INITIAL_RENDER = 20;
const MAX_RENDER = 240;
const SEARCH_DEBOUNCE_MS = 160;
const STORAGE_KEY = 'laurel_icon_view_mode';

const searchEl = document.getElementById('search');
const clearSearchEl = document.getElementById('clear-search');
const sizeModeEl = document.getElementById('size-mode');
const gridEl = document.getElementById('grid');
const statsEl = document.getElementById('stats');
const inspectorEl = document.getElementById('inspector');
const inspPreviewEl = document.getElementById('insp-preview');
const inspNameEl = document.getElementById('insp-name');
const inspIdLineEl = document.getElementById('insp-id-line');
const inspStatusEl = document.getElementById('insp-status');
const btnRbx = document.getElementById('btn-rbx');
const btnId = document.getElementById('btn-id');
const btnClose = document.getElementById('btn-close');

const flashTimers = new WeakMap();

let ICONS = [];
let iconDir = '';
let selectedItem = null;
let selectedCardEl = null;
let searchTimer = 0;
let renderFrame = 0;

function providerBase(providerId) {
  return `providers/${providerId}`;
}

function packBase(providerId, packId) {
  return `${providerBase(providerId)}/packs/${packId}`;
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`${url} HTTP ${response.status}`);
  }
  return response.json();
}

async function loadProviderCatalog(providerId, packId) {
  const provider = await fetchJson(`${providerBase(providerId)}/provider.json`);
  const pack = packId || provider.defaultPack || 'default';
  const packRoot = packBase(providerId, pack);
  const catalog = await fetchJson(`${packRoot}/catalog.json`);
  return {
    provider,
    packId: pack,
    iconDir: `${packRoot}/icons/`,
    icons: Array.isArray(catalog) ? catalog : [],
  };
}

function iconSrc(item) {
  return item.hasImg === false ? '' : `${iconDir}${item.id}.png`;
}

function applyViewMode(mode) {
  const valid = ['normal', 'large', 'compact'].includes(mode) ? mode : 'normal';
  sizeModeEl.value = valid;
  document.body.classList.remove('view-large', 'view-compact');
  if (valid === 'large') {
    document.body.classList.add('view-large');
  } else if (valid === 'compact') {
    document.body.classList.add('view-compact');
  }
  try {
    localStorage.setItem(STORAGE_KEY, valid);
  } catch (_) {
    /* ignore */
  }
}

function triggerFlash(el, className, durationMs, onReset) {
  const prevTimer = flashTimers.get(el);
  if (prevTimer) {
    clearTimeout(prevTimer);
  }
  el.classList.add(className);
  const timer = setTimeout(() => {
    el.classList.remove(className);
    flashTimers.delete(el);
    if (onReset) onReset();
  }, durationMs);
  flashTimers.set(el, timer);
}

function clearCardFlash(cardEl) {
  if (!cardEl) return;
  const prevTimer = flashTimers.get(cardEl);
  if (prevTimer) {
    clearTimeout(prevTimer);
    flashTimers.delete(cardEl);
  }
  cardEl.classList.remove('just-copied');
}

function fuzzyScore(query, target) {
  const q = query.trim().toLowerCase();
  if (!q) return 0;
  const t = target.toLowerCase();

  let qIdx = 0;
  let score = 0;
  let streak = 0;

  for (let i = 0; i < t.length && qIdx < q.length; i++) {
    if (t[i] === q[qIdx]) {
      streak += 1;
      score += 10 + streak * 5;
      if (i === 0 || t[i - 1] === ' ' || t[i - 1] === '-' || t[i - 1] === '_') {
        score += 8;
      }
      qIdx += 1;
    } else {
      streak = 0;
      score -= 1;
    }
  }

  if (qIdx < q.length) return null;
  score -= (t.length - q.length) * 0.25;
  return score;
}

function copyText(text, onSuccess) {
  const done = () => onSuccess && onSuccess();
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
  } else {
    fallbackCopy(text, done);
  }
}

function fallbackCopy(text, done) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
  done();
}

function flashButton(btn, label) {
  if (!btn.dataset.origLabel) {
    btn.dataset.origLabel = btn.textContent;
  }
  btn.textContent = label;
  triggerFlash(btn, 'copied', 1000, () => {
    btn.textContent = btn.dataset.origLabel;
  });
}

function escapeAttr(value) {
  return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

function openInspector(item, cardEl, autoCopiedRbx = false) {
  selectedItem = item;
  if (selectedCardEl && selectedCardEl !== cardEl) {
    selectedCardEl.classList.remove('selected');
    clearCardFlash(selectedCardEl);
  }
  selectedCardEl = cardEl || null;
  if (selectedCardEl) {
    selectedCardEl.classList.add('selected');
    triggerFlash(selectedCardEl, 'just-copied', 650);
  }

  inspectorEl.classList.add('open');
  inspNameEl.textContent = item.name;
  const rbxStr = `rbxassetid://${item.id}`;
  inspIdLineEl.textContent = `ID: ${item.id}  •  ${rbxStr}`;

  const src = iconSrc(item);
  if (src) {
    inspPreviewEl.innerHTML = `<img src="${src}" alt="${escapeAttr(item.name)}" />`;
  } else {
    inspPreviewEl.innerHTML = `<div class="no-img">No local PNG yet</div>`;
  }

  inspStatusEl.textContent = autoCopiedRbx ? `Copied ${rbxStr} to clipboard` : '';
}

function closeInspector() {
  inspectorEl.classList.remove('open');
  if (selectedCardEl) {
    selectedCardEl.classList.remove('selected');
    clearCardFlash(selectedCardEl);
  }
  selectedItem = null;
  selectedCardEl = null;
}

btnRbx.addEventListener('click', () => {
  if (!selectedItem) return;
  const rbxStr = `rbxassetid://${selectedItem.id}`;
  copyText(rbxStr, () => {
    inspStatusEl.textContent = `Copied ${rbxStr}`;
    flashButton(btnRbx, 'Copied rbxassetid://');
  });
});

btnId.addEventListener('click', () => {
  if (!selectedItem) return;
  copyText(selectedItem.id, () => {
    inspStatusEl.textContent = `Copied ID ${selectedItem.id}`;
    flashButton(btnId, 'Copied ID');
  });
});

btnClose.addEventListener('click', closeInspector);

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeInspector();
  }
});

sizeModeEl.addEventListener('change', () => {
  applyViewMode(sizeModeEl.value);
});

function syncClearButton() {
  clearSearchEl.classList.toggle('visible', searchEl.value.length > 0);
}

clearSearchEl.addEventListener('click', () => {
  searchEl.value = '';
  syncClearButton();
  render();
  searchEl.focus();
});

function render() {
  syncClearButton();
  const q = searchEl.value.trim();
  let matches;

  if (!q) {
    matches = ICONS.slice(0, INITIAL_RENDER).map((item) => ({ item, score: 0 }));
    statsEl.textContent = `Showing ${matches.length} of ${ICONS.length} icons`;
  } else {
    matches = [];
    for (const item of ICONS) {
      const sName = fuzzyScore(q, item.name);
      const sId = fuzzyScore(q, item.id);
      const best = sName === null ? sId : sId === null ? sName : Math.max(sName, sId);
      if (best !== null) {
        matches.push({ item, score: best });
      }
    }
    matches.sort((a, b) => b.score - a.score);
    const total = matches.length;
    matches = matches.slice(0, MAX_RENDER);
    statsEl.textContent = `Showing ${matches.length} of ${total} matches`;
  }

  gridEl.replaceChildren();
  selectedCardEl = null;
  const frag = document.createDocumentFragment();

  for (const { item } of matches) {
    const card = document.createElement('div');
    card.className = 'card';
    card.title = `${item.name} (${item.id})`;
    if (selectedItem && selectedItem.id === item.id && selectedItem.name === item.name) {
      card.classList.add('selected');
      selectedCardEl = card;
    }

    const thumb = document.createElement('div');
    thumb.className = 'thumb';
    const src = iconSrc(item);
    if (src) {
      const img = document.createElement('img');
      img.src = src;
      img.alt = item.name;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.width = 48;
      img.height = 48;
      img.addEventListener('error', () => {
        img.remove();
      });
      thumb.appendChild(img);
    }

    const label = document.createElement('div');
    label.className = 'card-name';
    label.textContent = item.name;

    card.append(thumb, label);
    card.addEventListener('click', () => {
      const rbxStr = `rbxassetid://${item.id}`;
      copyText(rbxStr, () => openInspector(item, card, true));
    });

    frag.appendChild(card);
  }

  gridEl.appendChild(frag);
}

function scheduleRender() {
  if (renderFrame) {
    cancelAnimationFrame(renderFrame);
  }
  renderFrame = requestAnimationFrame(() => {
    renderFrame = 0;
    render();
  });
}

function onSearchInput() {
  syncClearButton();
  clearTimeout(searchTimer);
  searchTimer = setTimeout(scheduleRender, SEARCH_DEBOUNCE_MS);
}

let savedMode = 'normal';
try {
  savedMode = localStorage.getItem(STORAGE_KEY) || 'normal';
} catch (_) {
  /* ignore */
}
applyViewMode(savedMode);

searchEl.addEventListener('input', onSearchInput);

statsEl.textContent = 'Loading catalog…';

loadProviderCatalog(ACTIVE_PROVIDER, ACTIVE_PACK)
  .then((loaded) => {
    ICONS = loaded.icons;
    iconDir = loaded.iconDir;
    render();
  })
  .catch((error) => {
    statsEl.textContent = `Could not load icon catalog (${error.message}).`;
  });
