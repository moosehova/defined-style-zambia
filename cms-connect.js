// Defined Style Fitness — CMS Live Data Connector
// Fetches content from the CMS API and renders it into the page
const CMS = 'https://admin.definedstylefitness.com';

// ── Utilities ────────────────────────────────────────────────────────────────
function fmtDate(d) {
  if (!d) return '';
  return new Date(d).toLocaleDateString('en-ZM', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
}
function fmtShortDate(d) {
  if (!d) return '';
  const dt = new Date(d);
  return dt.toLocaleDateString('en-ZM', { day:'2-digit', month:'short', year:'numeric' });
}

// ── Events ───────────────────────────────────────────────────────────────────
function eventCard(e) {
  return `
  <article class="p-space-lg rounded-2xl bg-surface shadow-sm hover:shadow-md transition-all flex flex-col gap-space-md border border-outline-variant/20">
    <div class="flex items-center gap-space-sm">
      <div class="w-12 h-12 rounded-xl bg-primary-fixed text-primary flex items-center justify-center shrink-0">
        <span class="material-symbols-outlined">event</span>
      </div>
      <div class="min-w-0">
        <span class="font-label-sm text-primary uppercase tracking-wider font-semibold">${e.type || 'event'}</span>
        <h3 class="font-title-md font-semibold text-on-surface leading-tight truncate">${e.title}</h3>
      </div>
    </div>
    ${e.description ? `<p class="font-body-md text-on-surface-variant leading-relaxed">${e.description}</p>` : ''}
    <div class="flex flex-col gap-1 text-sm text-on-surface-variant">
      ${e.event_date ? `<div class="flex items-center gap-2"><span class="material-symbols-outlined text-[16px]">calendar_today</span><span>${fmtDate(e.event_date)}</span></div>` : ''}
      ${e.event_time ? `<div class="flex items-center gap-2"><span class="material-symbols-outlined text-[16px]">schedule</span><span>${e.event_time}</span></div>` : ''}
      ${e.location ? `<div class="flex items-center gap-2"><span class="material-symbols-outlined text-[16px]">location_on</span><span>${e.location}</span></div>` : ''}
    </div>
    <div class="flex items-center justify-between">
      <span class="px-3 py-1 rounded-full text-xs font-medium ${e.free_entry ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}">${e.free_entry ? '🆓 Free Entry' : '💰 Paid Entry'}</span>
      <span class="px-3 py-1 rounded-full text-xs font-medium ${e.status === 'upcoming' ? 'bg-primary-fixed text-primary' : 'bg-surface-container text-on-surface-variant'}">${e.status}</span>
    </div>
  </article>`;
}

function newsCard(n) {
  return `
  <article class="p-space-lg rounded-2xl bg-surface shadow-sm hover:shadow-md transition-all flex flex-col gap-space-md border border-outline-variant/20" data-category="${n.category}">
    ${n.image_url ? `<div class="h-44 w-full rounded-xl overflow-hidden bg-surface-container-high"><img src="${n.image_url}" alt="${n.title}" class="w-full h-full object-cover transition-transform hover:scale-105 duration-300"></div>` : '<div class="h-44 w-full rounded-xl bg-primary-fixed flex items-center justify-center"><span class="material-symbols-outlined text-primary text-[48px]">newspaper</span></div>'}
    <div class="flex flex-col gap-space-xs flex-1">
      <span class="font-label-sm uppercase tracking-wider text-primary font-semibold">${n.category}</span>
      <h3 class="font-title-md font-semibold text-on-surface leading-snug">${n.title}</h3>
      ${n.excerpt ? `<p class="font-body-md text-on-surface-variant leading-relaxed line-clamp-3">${n.excerpt}</p>` : ''}
    </div>
    <div class="flex items-center justify-between pt-space-xs border-t border-outline-variant/20">
      <span class="font-label-sm text-on-surface-variant">${fmtShortDate(n.published_at || n.created_at)}</span>
    </div>
  </article>`;
}

// ── Page: events-marathons.html ───────────────────────────────────────────────
async function loadEventsPage() {
  const el = document.getElementById('events-calendar');
  if (!el) return;
  try {
    const events = await fetch(`${CMS}/api/events`).then(r => r.json());
    const upcoming = events.filter(e => e.status === 'upcoming');
    const past = events.filter(e => e.status === 'past');
    const inner = el.querySelector('.max-w-\\[1280px\\]') || el.querySelector('div');
    if (!inner) return;
    // Replace inner content after the header divs
    const header = inner.querySelector('.flex.flex-col.md\\:flex-row') || inner.children[0];
    // Clear everything after header
    while (inner.children.length > 1) inner.removeChild(inner.lastChild);
    // Render upcoming
    if (upcoming.length) {
      const grid = document.createElement('div');
      grid.className = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-md';
      grid.innerHTML = upcoming.map(eventCard).join('');
      inner.appendChild(grid);
    } else {
      inner.innerHTML += `<div class="rounded-3xl bg-surface-container-low border border-outline-variant/30 p-space-lg flex flex-col items-center text-center gap-space-md shadow-sm"><div class="w-16 h-16 rounded-2xl bg-primary-fixed text-primary flex items-center justify-center"><span class="material-symbols-outlined text-[32px]">event_upcoming</span></div><div class="max-w-xl flex flex-col gap-2"><h3 class="font-headline-sm font-bold text-on-surface">Upcoming Events Being Finalized</h3><p class="font-body-md text-on-surface-variant leading-relaxed">Confirmed events will appear here. Register below to be notified.</p></div><a class="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-primary text-on-primary font-label-md hover:bg-primary-container transition-all shadow-sm" href="#inquiries"><span class="material-symbols-outlined text-[18px]">notifications</span><span>Get Event Notifications</span></a></div>`;
    }
  } catch(err) { console.warn('[CMS] Events load failed', err); }
}

// ── Page: aerobics-mania.html ─────────────────────────────────────────────────
async function loadAerobicsPage() {
  const el = document.getElementById('upcoming-events');
  if (!el) return;
  try {
    const events = await fetch(`${CMS}/api/events`).then(r => r.json());
    const aero = events.filter(e => (e.type === 'aerobics' || e.type === 'community') && e.status === 'upcoming');
    const inner = el.querySelector('.max-w-\\[1280px\\]') || el.querySelector('div');
    if (!inner) return;
    while (inner.children.length > 1) inner.removeChild(inner.lastChild);
    if (aero.length) {
      const grid = document.createElement('div');
      grid.className = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-md';
      grid.innerHTML = aero.map(eventCard).join('');
      inner.appendChild(grid);
    }
  } catch(err) { console.warn('[CMS] Aerobics events load failed', err); }
}

// ── Page: media-press.html ────────────────────────────────────────────────────
async function loadMediaPage() {
  const grid = document.getElementById('releases-grid');
  if (!grid) return;
  try {
    const news = await fetch(`${CMS}/api/news?published=true`).then(r => r.json());
    if (news.length) {
      grid.innerHTML = news.map(newsCard).join('');
      // Wire filter buttons
      document.querySelectorAll('[data-filter]').forEach(btn => {
        btn.addEventListener('click', () => {
          const f = btn.dataset.filter;
          document.querySelectorAll('[data-filter]').forEach(b => b.classList.remove('bg-secondary-container','text-on-secondary-container'));
          btn.classList.add('bg-secondary-container','text-on-secondary-container');
          document.querySelectorAll('#releases-grid article').forEach(a => {
            a.style.display = (f === 'all' || a.dataset.category === f) ? '' : 'none';
          });
        });
      });
    }
  } catch(err) { console.warn('[CMS] News load failed', err); }
}

// ── Page: contact.html ────────────────────────────────────────────────────────
function wireContactForm() {
  const form = document.getElementById('contactEnquiryForm');
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('submitEnquiryBtn');
    const success = document.getElementById('enquirySubmittedSuccess');
    if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
    try {
      const payload = {
        name: document.getElementById('fullName')?.value || '',
        email: document.getElementById('emailAddress')?.value || '',
        phone: document.getElementById('phoneNumber')?.value || '',
        subject: document.getElementById('subject')?.value || (document.getElementById('enquiryCategory')?.value || ''),
        message: document.getElementById('message')?.value || '',
      };
      const r = await fetch(`${CMS}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (r.ok) {
        form.reset();
        if (success) { success.classList.remove('hidden'); success.scrollIntoView({ behavior:'smooth' }); }
      } else {
        alert('Submission failed. Please try WhatsApp instead.');
      }
    } catch(err) {
      alert('Could not connect. Please try WhatsApp instead.');
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = 'Send Message'; }
    }
  });
}

// ── Helpers: apply text/src to elements with [data-cms] attribute ─────────────
function cmsSet(field, value) {
  if (!value) return;
  document.querySelectorAll(`[data-cms="${field}"]`).forEach(el => {
    if (el.tagName === 'IMG') el.src = value;
    else if (el.tagName === 'A') el.href = value;
    else el.textContent = value;
  });
}

// ── Page: index.html ──────────────────────────────────────────────────────────
async function loadHomepage() {
  try {
    const [events, homepage] = await Promise.all([
      fetch(`${CMS}/api/events`).then(r => r.json()),
      fetch(`${CMS}/api/homepage`).then(r => r.json()).catch(() => ({})),
    ]);

    // Apply hero content via [data-cms] attributes on HTML elements
    const h = homepage.hero || {};
    cmsSet('hero-heading', h.heading);
    cmsSet('hero-subheading', h.subheading);
    cmsSet('hero-btn-primary', h.btn_primary_label);
    cmsSet('hero-btn-secondary', h.btn_secondary_label);
    cmsSet('hero-stat1-value', h.stat1_value);
    cmsSet('hero-stat1-label', h.stat1_label);
    cmsSet('hero-stat2-value', h.stat2_value);
    cmsSet('hero-stat2-label', h.stat2_label);
    cmsSet('hero-stat3-value', h.stat3_value);
    cmsSet('hero-stat3-label', h.stat3_label);
    cmsSet('hero-stat4-value', h.stat4_value);
    cmsSet('hero-stat4-label', h.stat4_label);

    // Apply spotlight section
    const sp = homepage.spotlight || {};
    cmsSet('spotlight-heading', sp.heading);
    cmsSet('spotlight-subheading', sp.subheading);
    cmsSet('spotlight-cta', sp.cta_label);
    if (sp.image_url) cmsSet('spotlight-image', sp.image_url);

    // Apply founder section
    const f = homepage.founder || {};
    cmsSet('founder-heading', f.heading);
    cmsSet('founder-name', f.name);
    cmsSet('founder-bio', f.bio);
    if (f.image_url) cmsSet('founder-image', f.image_url);

    // Apply CTA section
    const cta = homepage.cta || {};
    cmsSet('cta-heading', cta.heading);
    cmsSet('cta-subheading', cta.subheading);
    cmsSet('cta-btn', cta.btn_label);

    // Apply partners heading
    cmsSet('partners-heading', (homepage.partners || {}).heading);

    // Inject upcoming events strip after the hero
    const upcoming = events.filter(e => e.status === 'upcoming').slice(0, 3);
    if (upcoming.length) {
      const sections = document.querySelectorAll('section');
      if (sections.length > 1) {
        const strip = document.createElement('section');
        strip.className = 'w-full py-space-xl bg-surface-container-low';
        strip.innerHTML = `<div class="max-w-[1280px] mx-auto px-margin lg:px-margin-lg flex flex-col gap-space-lg">
          <div class="flex items-center justify-between">
            <div><span class="font-label-md uppercase tracking-wider text-primary font-bold">What's On</span>
            <h2 class="font-headline-sm font-bold text-on-surface">Upcoming Events</h2></div>
            <a href="events-marathons.html" class="font-label-md text-primary hover:underline">View all →</a>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-space-md">${upcoming.map(eventCard).join('')}</div>
        </div>`;
        sections[1].before(strip);
      }
    }
  } catch(err) { console.warn('[CMS] Homepage load failed', err); }
}

// ── Page: our-programmes.html ─────────────────────────────────────────────────
async function loadProgrammesPage() {
  try {
    const progs = await fetch(`${CMS}/api/programmes`).then(r => r.json());
    if (!progs.length) return;
    // Find first main section with programme content
    const sections = document.querySelectorAll('section');
    sections.forEach(sec => {
      if (sec.textContent.includes('Aerobics') || sec.textContent.includes('programme') || sec.textContent.includes('Programme')) {
        // Insert dynamic programme cards at end of this section
        const container = sec.querySelector('.max-\\[1280px\\]') || sec.querySelector('div');
        if (container && !container.dataset.cmsLoaded) {
          container.dataset.cmsLoaded = '1';
          const grid = document.createElement('div');
          grid.className = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-md mt-space-lg';
          grid.innerHTML = progs.map(p => `
            <div class="rounded-2xl bg-surface border border-outline-variant/20 shadow-sm flex flex-col overflow-hidden">
              ${p.image_url
                ? `<div class="h-44 w-full overflow-hidden bg-surface-container-high"><img src="${p.image_url}" alt="${p.name}" class="w-full h-full object-cover transition-transform hover:scale-105 duration-300"></div>`
                : `<div class="h-44 w-full bg-primary-fixed flex items-center justify-center"><span class="material-symbols-outlined text-primary text-[48px]">fitness_center</span></div>`}
              <div class="p-space-lg flex flex-col gap-space-sm flex-1">
                <span class="font-label-sm text-primary uppercase tracking-wider font-semibold">${p.type}</span>
                <h3 class="font-title-md font-semibold text-on-surface">${p.name}</h3>
                ${p.description ? `<p class="font-body-md text-on-surface-variant">${p.description}</p>` : ''}
                ${p.schedule ? `<div class="text-sm text-on-surface-variant flex items-center gap-1"><span class="material-symbols-outlined text-[16px]">schedule</span>${p.schedule}</div>` : ''}
                ${p.price ? `<div class="text-sm font-semibold text-primary">${p.price}</div>` : ''}
              </div>
            </div>`).join('');
          container.appendChild(grid);
        }
      }
    });
  } catch(err) { console.warn('[CMS] Programmes load failed', err); }
}

// ── Page: partners-sponsors.html ──────────────────────────────────────────────
async function loadPartnersPage() {
  try {
    const partners = await fetch(`${CMS}/api/partners`).then(r => r.json());
    if (!partners.length) return;
    const sections = document.querySelectorAll('section');
    if (sections.length > 0) {
      const grid = document.createElement('section');
      grid.className = 'w-full py-space-xl bg-surface-container-low';
      grid.innerHTML = `<div class="max-w-[1280px] mx-auto px-margin lg:px-margin-lg flex flex-col gap-space-lg">
        <span class="font-label-md uppercase tracking-wider text-primary font-bold">Our Partners</span>
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-space-md">
          ${partners.map(p => `
            <a href="${p.website || '#'}" target="_blank" class="flex items-center justify-center p-space-md rounded-xl bg-white border border-outline-variant/20 shadow-sm hover:shadow-md transition-all">
              ${p.logo_url ? `<img src="${p.logo_url}" alt="${p.name}" class="max-h-12 object-contain">` : `<span class="font-label-md font-bold text-on-surface text-center">${p.name}</span>`}
            </a>`).join('')}
        </div>
      </div>`;
      sections[0].after(grid);
    }
  } catch(err) { console.warn('[CMS] Partners load failed', err); }
}

// ── Page: about-us.html ───────────────────────────────────────────────────────
async function loadAboutPage() {
  try {
    const [staff, pageContent] = await Promise.all([
      fetch(`${CMS}/api/staff`).then(r => r.json()).catch(() => []),
      fetch(`${CMS}/api/page-content/about`).then(r => r.json()).catch(() => ({})),
    ]);

    // Apply editable text content via data-cms attributes
    const pc = pageContent || {};
    if (pc.hero) {
      cmsSet('about-hero-heading', pc.hero.heading);
      cmsSet('about-hero-subheading', pc.hero.subheading);
    }
    if (pc.story) {
      cmsSet('about-story-heading', pc.story.heading);
      cmsSet('about-story-body', pc.story.body);
      cmsSet('about-story-location', pc.story.location);
      cmsSet('about-story-year', pc.story.founded_year);
    }
    if (pc.founder) {
      cmsSet('about-founder-name', pc.founder.name);
      cmsSet('about-founder-title', pc.founder.title);
      cmsSet('about-founder-bio', pc.founder.bio);
      cmsSet('about-founder-quote', pc.founder.quote);
      if (pc.founder.photo_url) cmsSet('about-founder-photo', pc.founder.photo_url);
    }
    if (pc.vision) {
      cmsSet('about-vision-heading', pc.vision.heading);
      cmsSet('about-vision-body', pc.vision.body);
    }
    if (pc.cta) {
      cmsSet('about-cta-heading', pc.cta.heading);
      cmsSet('about-cta-subheading', pc.cta.subheading);
      cmsSet('about-cta-btn', pc.cta.btn_label);
    }

    // Inject team section before footer
    if (staff.length) {
      const footer = document.querySelector('footer');
      if (!footer) return;
      const sec = document.createElement('section');
      sec.className = 'w-full py-space-xl bg-surface';
      sec.innerHTML = `<div class="max-w-[1280px] mx-auto px-margin lg:px-margin-lg flex flex-col gap-space-lg">
        <div><span class="font-label-md uppercase tracking-wider text-primary font-bold">Our People</span>
        <h2 class="font-headline-md font-bold text-on-surface">Meet the Team</h2></div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-lg">
          ${staff.map(s => `
            <div class="flex flex-col gap-space-sm items-center text-center p-space-lg rounded-2xl bg-surface-container-low border border-outline-variant/20">
              ${s.photo_url ? `<img src="${s.photo_url}" alt="${s.name}" class="w-24 h-24 rounded-full object-cover shadow-md">` : `<div class="w-24 h-24 rounded-full bg-primary-fixed flex items-center justify-center text-primary text-3xl font-bold">${s.name[0]}</div>`}
              <div>
                <h3 class="font-title-md font-semibold text-on-surface">${s.name}</h3>
                ${s.role ? `<p class="font-body-sm text-primary font-medium">${s.role}</p>` : ''}
              </div>
              ${s.bio ? `<p class="font-body-md text-on-surface-variant leading-relaxed">${s.bio}</p>` : ''}
            </div>`).join('')}
        </div>
      </div>`;
      footer.before(sec);
    }
  } catch(err) { console.warn('[CMS] About page load failed', err); }
}

// ── Page: aerobics-mania.html ─────────────────────────────────────────────────
async function loadAerobicsContent() {
  try {
    const pc = await fetch(`${CMS}/api/page-content/aerobics`).then(r => r.json()).catch(() => ({}));
    if (!pc || !Object.keys(pc).length) return;
    if (pc.hero) {
      cmsSet('aerobics-hero-tagline', pc.hero.tagline);
      cmsSet('aerobics-hero-heading', pc.hero.heading);
      cmsSet('aerobics-hero-subheading', pc.hero.subheading);
    }
    if (pc.about) {
      cmsSet('aerobics-about-heading', pc.about.heading);
      cmsSet('aerobics-about-body', pc.about.body);
    }
    if (pc.registration) {
      cmsSet('aerobics-reg-heading', pc.registration.heading);
      cmsSet('aerobics-reg-subheading', pc.registration.subheading);
      cmsSet('aerobics-reg-note', pc.registration.note);
    }
    if (pc.gallery) {
      cmsSet('aerobics-gallery-heading', pc.gallery.heading);
      cmsSet('aerobics-gallery-subheading', pc.gallery.subheading);
    }
  } catch(err) { console.warn('[CMS] Aerobics page content load failed', err); }
}

// ── Router — run correct loader based on current page ────────────────────────
function routePage() {
  // Support both clean URLs (/media-press) and .html URLs (/media-press.html)
  const raw = location.pathname.split('/').pop() || '';
  const page = raw.replace(/\.html$/, '') || 'index';
  if (page === 'events-marathons') loadEventsPage();
  else if (page === 'aerobics-mania') { loadAerobicsPage(); loadAerobicsContent(); }
  else if (page === 'media-press') loadMediaPage();
  else if (page === 'contact') wireContactForm();
  else if (page === 'index' || page === '') loadHomepage();
  else if (page === 'our-programmes') loadProgrammesPage();
  else if (page === 'partners-sponsors') loadPartnersPage();
  else if (page === 'about-us') loadAboutPage();
}
// Script is at end of body — DOM is already ready; guard for edge cases
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', routePage);
} else {
  routePage();
}
