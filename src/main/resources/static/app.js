const form = document.querySelector('#scheme-form');
const results = document.querySelector('#results');
const resultCount = document.querySelector('#result-count');
const toast = document.querySelector('#toast');

const showToast = (message) => {
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3600);
};

const valueOrNull = (value) => value?.trim() || null;

const normaliseSchemes = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.schemes)) return payload.schemes;
  if (typeof payload === 'string') {
    try { return normaliseSchemes(JSON.parse(payload)); } catch { return []; }
  }
  return [];
};

const renderSchemes = (payload) => {
  const schemes = normaliseSchemes(payload);
  resultCount.textContent = `${schemes.length} match${schemes.length === 1 ? '' : 'es'}`;
  if (!schemes.length) {
    results.innerHTML = '<div class="error-state"><strong>No close matches yet</strong>Try adding your city, occupation, or income for a more useful recommendation.</div>';
    return;
  }
  results.innerHTML = schemes.map((scheme, index) => {
    const title = scheme.title || scheme.name || `Recommended scheme ${index + 1}`;
    const description = scheme.description || 'A government benefit that may be relevant to your profile.';
    const eligibility = scheme.eligibility_summary || scheme.eligibility || 'Review the official eligibility criteria before applying.';
    const link = scheme.link || scheme.url || '#';
    const source = scheme.source || 'Government scheme';
    return `<article class="scheme-card"><div class="scheme-meta"><span class="scheme-tag">${escapeHtml(source)}</span><span class="scheme-tag">MATCH ${String(index + 1).padStart(2, '0')}</span></div><h3>${escapeHtml(title)}</h3><p>${escapeHtml(description)}</p><div class="scheme-eligibility">${escapeHtml(eligibility)}</div><a class="scheme-link" href="${safeLink(link)}" target="_blank" rel="noopener">View official details ↗</a></article>`;
  }).join('');
};

const escapeHtml = (value) => String(value).replace(/[&<>'"]/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));
const safeLink = (value) => /^https?:\/\//i.test(String(value)) ? escapeHtml(value) : '#';

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const filters = {
    state: data.get('state'), age: Number(data.get('age')),
    city: valueOrNull(data.get('city')), income: valueOrNull(data.get('income')),
    gender: valueOrNull(data.get('gender')), occupation: valueOrNull(data.get('occupation')),
    caste: valueOrNull(data.get('caste')), disability: valueOrNull(data.get('disability')),
    student: data.get('student') === 'true'
  };
  Object.keys(filters).forEach((key) => filters[key] === null && delete filters[key]);
  results.innerHTML = '<div class="loading"><span class="spinner"></span><span>Finding schemes that fit your profile…</span></div>';
  resultCount.textContent = 'Searching…';
  try {
    const response = await fetch('/api/search', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(filters) });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error || `Request failed (${response.status})`);
    renderSchemes(body);
  } catch (error) {
    resultCount.textContent = 'Could not load';
    results.innerHTML = `<div class="error-state"><strong>We couldn’t load your matches</strong>${escapeHtml(error.message)}<br /><button class="primary-button" style="margin:22px auto 0;max-width:190px" onclick="document.querySelector('#scheme-form').requestSubmit()">Try again ↗</button></div>`;
    showToast('Please try again. Scheme search is temporarily unavailable.');
  }
});
