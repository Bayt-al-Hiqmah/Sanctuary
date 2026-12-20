/* =====================================================================
 * Bayt al-Hikmah — Tier 2 Application Logic (app.js)
 * Drives the 4 locked views dynamically from data/manifest.xml
 * and resolves canonical XML repositories (quran.xml, math.xml).
 * ===================================================================== */

const state = {
    activeView: 'curriculum',
    modules: [],
    activeFilters: {
        'curriculum': 'All',
        'islamic-modules': 'All',
        'stem': 'All',
        'research': 'All'
    },
    quranMap: new Map(),
    mathTracks: new Map(),
    langIdx: 0
};

const viewMeta = {
    'curriculum': { sectionId: 'curriculum-view', tabId: 'tab-curriculum', activeCls: 'bg-gold-500 text-slate-950', inactiveCls: 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-gold-500/40', accent: 'gold' },
    'islamic-modules': { sectionId: 'islamic-modules-view', tabId: 'tab-islamic-modules', activeCls: 'bg-amber-400 text-slate-950', inactiveCls: 'bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500/25', accent: 'amber' },
    'stem': { sectionId: 'stem-view', tabId: 'tab-stem', activeCls: 'bg-cyan-400 text-slate-950', inactiveCls: 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/25', accent: 'cyan' },
    'research': { sectionId: 'research-view', tabId: 'tab-research', activeCls: 'bg-indigo-400 text-slate-950', inactiveCls: 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/25', accent: 'indigo' }
};

const i18n = {
    en: {
        dir: 'ltr', badge: 'EN ▾', brand_title: 'Bayt al-Hikmah',
        nav_curriculum: 'Curriculum', nav_islamic: 'Islamic Studies', nav_stem: 'STEM & Inquiry', nav_research: 'Research',
        view_curriculum_title: 'Curriculum', view_islamic_title: 'Islamic Studies', view_stem_title: 'STEM & Inquiry', view_research_title: 'Research',
        hero_eyebrow: 'Bayt al-Hikmah • Dynamic 4-View Knowledge Sanctuary',
        hero_headline: 'Sacred Knowledge, STEM & Inquiry, and Methodical Research',
        footer_brand: 'Bayt al-Hikmah', footer_copy: '© 2026 Bayt al-Hikmah • Digital Knowledge Sanctuary',
        footer_tagline: 'Curriculum • Islamic Studies • STEM & Inquiry • Research'
    },
    fr: {
        dir: 'ltr', badge: 'FR ▾', brand_title: 'Bayt al-Hikmah',
        nav_curriculum: 'Programme', nav_islamic: 'Études Islamiques', nav_stem: 'STEM & Enquête', nav_research: 'Recherche',
        view_curriculum_title: 'Programme', view_islamic_title: 'Études Islamiques', view_stem_title: 'STEM & Enquête', view_research_title: 'Recherche',
        hero_eyebrow: 'Bayt al-Hikmah • Sanctuaire Dynamique à 4 Vues',
        hero_headline: 'Savoir Sacré, STEM & Enquête, et Recherche Méthodique',
        footer_brand: 'Bayt al-Hikmah', footer_copy: '© 2026 Bayt al-Hikmah • Sanctuaire Numérique du Savoir',
        footer_tagline: 'Programme • Études Islamiques • STEM & Enquête • Recherche'
    },
    ar: {
        dir: 'rtl', badge: 'عربي ▾', brand_title: 'بَيْتُ الحِكْمَةِ',
        nav_curriculum: 'المنهج', nav_islamic: 'الدراسات الإسلامية', nav_stem: 'العلوم والرياضيات', nav_research: 'البحث',
        view_curriculum_title: 'المنهج الدراسي', view_islamic_title: 'الدراسات الإسلامية', view_stem_title: 'العلوم والرياضيات والاستقصاء', view_research_title: 'أدوات الدراسة والبحث',
        hero_eyebrow: 'بيت الحكمة • ملاذ المعرفة الديناميكي',
        hero_headline: 'العلوم الشرعية والرياضيات والعلوم والبحث المنهجي',
        footer_brand: 'بَيْتُ الحِكْمَةِ', footer_copy: '© ٢٠٢٦ بيت الحكمة • ملاذ المعرفة الرقمي',
        footer_tagline: 'المنهج • الدراسات الإسلامية • العلوم والرياضيات • البحث'
    }
};
const langOrder = ['en', 'fr', 'ar'];

function cycleLanguage() {
    state.langIdx = (state.langIdx + 1) % langOrder.length;
    const code = langOrder[state.langIdx];
    const dict = i18n[code];
    document.documentElement.lang = code;
    document.documentElement.dir = dict.dir;
    document.getElementById('lang-switcher-btn').textContent = dict.badge;
    document.getElementById('brand-title').textContent = dict.brand_title;
    document.querySelectorAll('[data-i18n]').forEach(el => {
        if (dict[el.dataset.i18n]) el.textContent = dict[el.dataset.i18n];
    });
}

async function fetchXmlWithFallback(primaryPath, fallbackPath) {
    try {
        const res = await fetch(primaryPath);
        if (res.ok) return new DOMParser().parseFromString(await res.text(), 'application/xml');
    } catch (_) {}
    if (fallbackPath) {
        const res2 = await fetch(fallbackPath);
        if (res2.ok) return new DOMParser().parseFromString(await res2.text(), 'application/xml');
    }
    throw new Error(`Could not load XML: ${primaryPath}`);
}

async function loadRepositories() {
    const banner = document.getElementById('status-banner');
    try {
        const [manifestDoc, quranDoc, mathDoc] = await Promise.all([
            fetchXmlWithFallback('data/manifest.xml', 'manifest.xml'),
            fetchXmlWithFallback('data/quran.xml', 'quran.xml'),
            fetchXmlWithFallback('data/math.xml', 'math.xml')
        ]);

        // Parse manifest.xml
        state.modules = Array.from(manifestDoc.querySelectorAll('module')).map(el => ({
            id: el.getAttribute('id') || '',
            view: el.getAttribute('view') || 'curriculum',
            subject: el.getAttribute('subject') || 'General',
            file: el.getAttribute('file') || '',
            badge: el.getAttribute('badge') || '',
            order: parseInt(el.getAttribute('order') || '99', 10),
            title: el.querySelector('title')?.textContent?.trim() || '',
            description: el.querySelector('description')?.textContent?.trim() || ''
        })).sort((a, b) => a.order - b.order);

        // Parse quran.xml into quranMap
        Array.from(quranDoc.querySelectorAll('verse')).forEach(v => {
            const id = v.getAttribute('id');
            if (!id) return;
            state.quranMap.set(id, {
                id,
                surah: v.getAttribute('surah'),
                surahName: v.getAttribute('surahName'),
                ayah: v.getAttribute('ayah'),
                type: v.getAttribute('type'),
                revelationRank: v.getAttribute('revelationRank'),
                arabic: v.querySelector('arabic')?.textContent?.trim() || '',
                translation: v.querySelector('translation')?.textContent?.trim() || ''
            });
        });

        // Parse math.xml into mathTracks
        Array.from(mathDoc.querySelectorAll('track')).forEach(t => {
            const id = t.getAttribute('id');
            const units = Array.from(t.querySelectorAll('unit')).map(u => ({
                id: u.getAttribute('id'),
                title: u.getAttribute('title'),
                concepts: Array.from(u.querySelectorAll('concept')).map(c => ({
                    id: c.getAttribute('id'),
                    summary: c.querySelector('summary')?.textContent?.trim() || ''
                })),
                drills: u.querySelector('drills') ? {
                    count: u.querySelector('drills').getAttribute('count'),
                    type: u.querySelector('drills').getAttribute('type')
                } : null
            }));
            state.mathTracks.set(id, {
                id,
                title: t.getAttribute('title'),
                level: t.getAttribute('level'),
                units
            });
        });

        renderAllViews();
        renderQuranPreview();
    } catch (err) {
        if (banner) {
            banner.classList.remove('hidden');
            banner.textContent = `Note: Serve this folder over HTTP (e.g. python -m http.server or GitHub Pages) so fetch() can load XML files. (${err.message})`;
        }
    }
}

function renderAllViews() {
    Object.keys(viewMeta).forEach(viewKey => {
        renderViewFilters(viewKey);
        renderViewGrid(viewKey);
    });
}

function renderViewFilters(viewKey) {
    const container = document.getElementById(`filters-${viewKey}`);
    if (!container) return;
    const mods = state.modules.filter(m => m.view === viewKey);
    const subjects = ['All', ...new Set(mods.map(m => m.subject))];
    const active = state.activeFilters[viewKey] || 'All';

    container.innerHTML = subjects.map(subj => {
        const isActive = subj === active;
        const cls = isActive
            ? 'bg-gold-400 text-slate-950 font-bold'
            : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-gold-500/40 font-medium';
        return `<button type="button" onclick="setSubjectFilter('${viewKey}', '${subj}')" class="px-3 py-1.5 rounded-xl text-xs transition-colors ${cls}">${subj}</button>`;
    }).join('');
}

function setSubjectFilter(viewKey, subject) {
    state.activeFilters[viewKey] = subject;
    renderViewFilters(viewKey);
    renderViewGrid(viewKey);
}

function renderViewGrid(viewKey) {
    const grid = document.getElementById(`grid-${viewKey}`);
    if (!grid) return;
    const active = state.activeFilters[viewKey] || 'All';
    const mods = state.modules.filter(m => m.view === viewKey && (active === 'All' || m.subject === active));

    if (!mods.length) {
        grid.innerHTML = `<div class="col-span-full text-xs text-slate-400 py-6 text-center">No modules registered for this filter yet.</div>`;
        return;
    }

    grid.innerHTML = mods.map(m => `
        <article class="flex flex-col justify-between rounded-2xl bg-navycard border border-slate-800/90 hover:border-gold-500/45 p-5 transition-colors">
            <div>
                <div class="flex items-center justify-between gap-2 mb-3">
                    <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-gold-500/10 text-gold-300 border border-gold-500/25">${m.subject}</span>
                    ${m.badge ? `<span class="text-[11px] font-medium text-emerald-400">${m.badge}</span>` : ''}
                </div>
                <h3 class="text-base font-bold text-white leading-snug mb-2">${m.title}</h3>
                <p class="text-xs text-slate-300 leading-relaxed">${m.description}</p>
            </div>
            <div class="flex items-center justify-between pt-4 mt-4 border-t border-slate-800/70 text-xs">
                <span class="text-slate-500 font-mono text-[10px]">${m.file}</span>
                <button type="button" onclick="openModuleModal('${m.id}')" class="text-gold-400 hover:text-amber-300 font-semibold transition-colors">Open &gt;</button>
            </div>
        </article>
    `).join('');
}

function openModuleModal(moduleId) {
    const mod = state.modules.find(m => m.id === moduleId);
    const modal = document.getElementById('module-detail-modal');
    if (!mod || !modal) return;

    document.getElementById('modal-module-badge').textContent = `${mod.subject} • ${mod.badge || mod.view}`;
    document.getElementById('modal-module-title').textContent = mod.title;
    document.getElementById('modal-module-desc').textContent = mod.description;

    const body = document.getElementById('modal-module-body');
    if (state.mathTracks.has(mod.id)) {
        const track = state.mathTracks.get(mod.id);
        body.innerHTML = `
            <div class="text-xs font-bold uppercase tracking-wider text-cyan-400">Level: ${track.level} • Loaded from data/math.xml</div>
            ${track.units.map(u => `
                <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-2">
                    <h4 class="text-sm font-bold text-white">${u.title}</h4>
                    ${u.concepts.map(c => `<p class="text-xs text-slate-300 leading-relaxed">• ${c.summary}</p>`).join('')}
                    ${u.drills ? `<span class="inline-block mt-1 px-2.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 text-[10px] font-bold">${u.drills.count} ${u.drills.type} drills</span>` : ''}
                </div>
            `).join('')}
        `;
    } else {
        body.innerHTML = `
            <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-4 text-xs text-slate-300 space-y-1">
                <div class="font-bold text-gold-400">Backing Dataset</div>
                <p>Configured to load <code class="text-emerald-300">${mod.file}</code>. Add this XML file to your <code>data/</code> directory to hydrate full content.</p>
            </div>
        `;
    }

    modal.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
}

function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
}

function renderQuranPreview() {
    const list = document.getElementById('quran-preview-list');
    const badge = document.getElementById('quran-count-badge');
    if (!list || !badge) return;
    badge.textContent = `${state.quranMap.size} verses indexed`;
    list.innerHTML = Array.from(state.quranMap.values()).map(v => `
        <div class="rounded-xl bg-slate-950/80 border border-slate-800 p-3.5 space-y-1.5">
            <div class="flex items-center justify-between text-[11px]">
                <span class="font-bold text-gold-400">${v.surahName} (${v.surah}:${v.ayah})</span>
                <span class="text-slate-400">${v.type} • Rank #${v.revelationRank} • ID: <code>${v.id}</code></span>
            </div>
            <p class="font-arabic text-xl text-white text-right leading-loose" dir="rtl">${v.arabic}</p>
            <p class="text-xs text-slate-300 italic">"${v.translation}"</p>
        </div>
    `).join('');
}

function switchView(viewKey) {
    if (!viewMeta[viewKey]) return;
    state.activeView = viewKey;
    Object.entries(viewMeta).forEach(([key, meta]) => {
        const sec = document.getElementById(meta.sectionId);
        const tab = document.getElementById(meta.tabId);
        const isActive = key === viewKey;
        if (sec) sec.classList.toggle('hidden', !isActive);
        if (tab) {
            tab.className = `px-2.5 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors ${isActive ? meta.activeCls : meta.inactiveCls}`;
        }
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

window.addEventListener('scroll', () => {
    const bar = document.getElementById('scroll-progress-bar');
    if (!bar) return;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = `${h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0}%`;
}, { passive: true });

document.addEventListener('DOMContentLoaded', () => {
    switchView('curriculum');
    loadRepositories();
});
