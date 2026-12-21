/* =====================================================================
 * Bayt al-Hikmah — Tier 2 Application Logic (app.js)
 * Loads all XML repositories in parallel with resilient fallbacks,
 * resolves canonical quranRef / hadithRef IDs, drives the 4 locked views,
 * and renders interactive detail modals + quizzes for every module.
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
    hadithMap: new Map(),
    mathTracks: new Map(),
    curriculumStages: [],
    seerahData: { eraSpan: '', totalMilestones: 0, pins: [], milestones: [] },
    anbiyaData: { heavens: [], terms: [], quiz: [] },
    aqeedahData: { schools: [], matrix: [], quiz: [] },
    dalailData: { units: [], quiz: [] },
    scienceData: { origins: null, astronomy: null },
    tamkeenData: { pillars: [], checklist: [], quiz: [] },
    loadedFiles: {},
    quizState: {},
    tamkeenChecklist: {},
    langIdx: 0
};

const viewMeta = {
    'curriculum': {
        sectionId: 'curriculum-view',
        tabId: 'tab-curriculum',
        activeCls: 'bg-gold-500 text-slate-950',
        inactiveCls: 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-gold-500/40'
    },
    'islamic-modules': {
        sectionId: 'islamic-modules-view',
        tabId: 'tab-islamic-modules',
        activeCls: 'bg-amber-400 text-slate-950',
        inactiveCls: 'bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500/25'
    },
    'stem': {
        sectionId: 'stem-view',
        tabId: 'tab-stem',
        activeCls: 'bg-cyan-400 text-slate-950',
        inactiveCls: 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/25'
    },
    'research': {
        sectionId: 'research-view',
        tabId: 'tab-research',
        activeCls: 'bg-indigo-400 text-slate-950',
        inactiveCls: 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/25'
    }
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

function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function cycleLanguage() {
    state.langIdx = (state.langIdx + 1) % langOrder.length;
    const code = langOrder[state.langIdx];
    const dict = i18n[code];
    document.documentElement.lang = code;
    document.documentElement.dir = dict.dir;
    const btn = document.getElementById('lang-switcher-btn');
    if (btn) btn.textContent = dict.badge;
    const brand = document.getElementById('brand-title');
    if (brand) brand.textContent = dict.brand_title;
    document.querySelectorAll('[data-i18n]').forEach(el => {
        if (dict[el.dataset.i18n]) el.textContent = dict[el.dataset.i18n];
    });
}

async function fetchXml(filename) {
    const candidates = [`data/${filename}`, filename];
    for (const path of candidates) {
        try {
            const res = await fetch(path);
            if (!res.ok) continue;
            const text = await res.text();
            const doc = new DOMParser().parseFromString(text, 'application/xml');
            if (!doc.querySelector('parsererror')) {
                return { ok: true, doc, path };
            }
        } catch (_) {}
    }
    return { ok: false, doc: null, path: `data/${filename}` };
}

function parseQuiz(doc) {
    if (!doc) return [];
    return Array.from(doc.querySelectorAll('quiz > question')).map((q, idx) => ({
        index: idx,
        correct: parseInt(q.getAttribute('correct') || '0', 10),
        prompt: q.querySelector('prompt')?.textContent?.trim() || '',
        options: Array.from(q.querySelectorAll('option')).map(o => o.textContent?.trim() || ''),
        explanation: q.querySelector('explanation')?.textContent?.trim() || ''
    }));
}

async function loadAllRepositories() {
    const files = [
        'manifest.xml', 'quran.xml', 'hadith.xml', 'math.xml',
        'curriculum.xml', 'seerah.xml', 'anbiya.xml', 'aqeedah.xml',
        'dalail.xml', 'science.xml', 'tamkeen.xml'
    ];

    const results = await Promise.all(files.map(async name => ({ name, res: await fetchXml(name) })));
    const docs = {};
    const missing = [];

    results.forEach(({ name, res }) => {
        state.loadedFiles[name] = res.ok ? res.path : null;
        if (res.ok) docs[name] = res.doc;
        else missing.push(name);
    });

    // 1. manifest.xml
    if (docs['manifest.xml']) {
        state.modules = Array.from(docs['manifest.xml'].querySelectorAll('module')).map(el => ({
            id: el.getAttribute('id') || '',
            view: el.getAttribute('view') || 'curriculum',
            subject: el.getAttribute('subject') || 'General',
            file: el.getAttribute('file') || '',
            badge: el.getAttribute('badge') || '',
            order: parseInt(el.getAttribute('order') || '99', 10),
            title: el.querySelector('title')?.textContent?.trim() || '',
            description: el.querySelector('description')?.textContent?.trim() || ''
        })).sort((a, b) => a.order - b.order);
    }

    // 2. quran.xml
    if (docs['quran.xml']) {
        docs['quran.xml'].querySelectorAll('verse').forEach(v => {
            const id = v.getAttribute('id');
            if (!id) return;
            state.quranMap.set(id, {
                id,
                surah: v.getAttribute('surah') || '',
                surahName: v.getAttribute('surahName') || '',
                ayah: v.getAttribute('ayah') || '',
                type: v.getAttribute('type') || '',
                revelationRank: v.getAttribute('revelationRank') || '',
                arabic: v.querySelector('arabic')?.textContent?.trim() || '',
                translation: v.querySelector('translation')?.textContent?.trim() || ''
            });
        });
    }

    // 3. hadith.xml
    if (docs['hadith.xml']) {
        docs['hadith.xml'].querySelectorAll('hadith').forEach(h => {
            const id = h.getAttribute('id');
            if (!id) return;
            state.hadithMap.set(id, {
                id,
                collection: h.getAttribute('collection') || '',
                number: h.getAttribute('number') || '',
                grade: h.getAttribute('grade') || '',
                narrator: h.getAttribute('narrator') || '',
                arabic: h.querySelector('arabic')?.textContent?.trim() || '',
                translation: h.querySelector('translation')?.textContent?.trim() || '',
                topic: h.querySelector('topic')?.textContent?.trim() || ''
            });
        });
    }

    // 4. math.xml
    if (docs['math.xml']) {
        docs['math.xml'].querySelectorAll('track').forEach(t => {
            const id = t.getAttribute('id');
            if (!id) return;
            const units = Array.from(t.querySelectorAll('unit')).map(u => ({
                id: u.getAttribute('id') || '',
                title: u.getAttribute('title') || '',
                concepts: Array.from(u.querySelectorAll('concept')).map(c => ({
                    id: c.getAttribute('id') || '',
                    summary: c.querySelector('summary')?.textContent?.trim() || ''
                })),
                drills: u.querySelector('drills') ? {
                    count: u.querySelector('drills').getAttribute('count') || '',
                    type: u.querySelector('drills').getAttribute('type') || ''
                } : null
            }));
            state.mathTracks.set(id, {
                id,
                title: t.getAttribute('title') || '',
                level: t.getAttribute('level') || '',
                units
            });
        });
    }

    // 5. curriculum.xml
    if (docs['curriculum.xml']) {
        state.curriculumStages = Array.from(docs['curriculum.xml'].querySelectorAll('stage')).map(s => ({
            id: s.getAttribute('id') || '',
            order: parseInt(s.getAttribute('order') || '99', 10),
            level: s.getAttribute('level') || '',
            badge: s.getAttribute('badge') || '',
            title: s.querySelector('title')?.textContent?.trim() || '',
            arabicTitle: s.querySelector('arabicTitle')?.textContent?.trim() || '',
            description: s.querySelector('description')?.textContent?.trim() || '',
            moduleRefs: Array.from(s.querySelectorAll('moduleRef')).map(m => m.getAttribute('id') || '')
        })).sort((a, b) => a.order - b.order);
    }

    // 6. seerah.xml
    if (docs['seerah.xml']) {
        const root = docs['seerah.xml'].querySelector('seerahModule');
        state.seerahData = {
            eraSpan: root?.getAttribute('eraSpan') || '',
            totalMilestones: parseInt(root?.getAttribute('totalMilestones') || '0', 10),
            pins: Array.from(docs['seerah.xml'].querySelectorAll('mapPins > pin')).map(p => ({
                id: p.getAttribute('id') || '',
                name: p.getAttribute('name') || '',
                arabic: p.getAttribute('arabic') || '',
                description: p.querySelector('description')?.textContent?.trim() || ''
            })),
            milestones: Array.from(docs['seerah.xml'].querySelectorAll('milestones > milestone')).map(m => ({
                stop: m.getAttribute('stop') || '',
                era: m.getAttribute('era') || '',
                pinId: m.getAttribute('pinId') || '',
                date: m.getAttribute('date') || '',
                location: m.getAttribute('location') || '',
                ref: m.getAttribute('ref') || '',
                title: m.querySelector('title')?.textContent?.trim() || '',
                summary: m.querySelector('summary')?.textContent?.trim() || '',
                quranRef: m.querySelector('quranRef')?.getAttribute('id') || '',
                hadithRef: m.querySelector('hadithRef')?.getAttribute('id') || '',
                sourceDetail: {
                    category: m.querySelector('sourceDetail')?.getAttribute('category') || '',
                    citation: m.querySelector('sourceDetail')?.getAttribute('citation') || '',
                    note: m.querySelector('sourceDetail')?.getAttribute('note') || ''
                },
                arabicStudy: {
                    arabic: m.querySelector('arabicStudy > arabic')?.textContent?.trim() || '',
                    meaning: m.querySelector('arabicStudy > meaning')?.textContent?.trim() || '',
                    roots: Array.from(m.querySelectorAll('arabicStudy roots > root')).map(r => ({
                        word: r.getAttribute('word') || '',
                        root: r.getAttribute('root') || '',
                        meaning: r.getAttribute('meaning') || ''
                    }))
                }
            }))
        };
    }

    // 7. anbiya.xml
    if (docs['anbiya.xml']) {
        state.anbiyaData = {
            heavens: Array.from(docs['anbiya.xml'].querySelectorAll('heavens > station')).map(st => ({
                level: st.getAttribute('level') || '',
                prophet: st.getAttribute('prophet') || '',
                arabic: st.getAttribute('arabic') || '',
                quranRef: st.getAttribute('quranRef') || '',
                takeaway: st.querySelector('takeaway')?.textContent?.trim() || ''
            })),
            terms: Array.from(docs['anbiya.xml'].querySelectorAll('thematicDeepDive > term')).map(t => ({
                name: t.getAttribute('name') || '',
                arabic: t.getAttribute('arabic') || '',
                root: t.getAttribute('root') || '',
                meaning: t.querySelector('meaning')?.textContent?.trim() || ''
            })),
            quiz: parseQuiz(docs['anbiya.xml'])
        };
    }

    // 8. aqeedah.xml
    if (docs['aqeedah.xml']) {
        state.aqeedahData = {
            schools: Array.from(docs['aqeedah.xml'].querySelectorAll('schools > school')).map(sc => ({
                id: sc.getAttribute('id') || '',
                name: sc.getAttribute('name') || '',
                arabic: sc.getAttribute('arabic') || '',
                principle: sc.querySelector('principle')?.textContent?.trim() || '',
                terms: sc.querySelector('terms')?.textContent?.trim() || ''
            })),
            matrix: Array.from(docs['aqeedah.xml'].querySelectorAll('comparisonMatrix > row')).map(r => ({
                axis: r.getAttribute('axis') || '',
                athari: r.getAttribute('athari') || '',
                ashariMaturidi: r.getAttribute('ashariMaturidi') || '',
                mutazili: r.getAttribute('mutazili') || ''
            })),
            quiz: parseQuiz(docs['aqeedah.xml'])
        };
    }

    // 9. dalail.xml
    if (docs['dalail.xml']) {
        state.dalailData = {
            units: Array.from(docs['dalail.xml'].querySelectorAll('units > unit')).map(u => ({
                index: u.getAttribute('index') || '',
                shortTitle: u.getAttribute('shortTitle') || '',
                title: u.querySelector('title')?.textContent?.trim() || '',
                arabicTitle: u.querySelector('arabicTitle')?.textContent?.trim() || '',
                summary: u.querySelector('summary')?.textContent?.trim() || '',
                quranRef: u.querySelector('quranRef')?.getAttribute('id') || ''
            })),
            quiz: parseQuiz(docs['dalail.xml'])
        };
    }

    // 10. science.xml
    if (docs['science.xml']) {
        const ho = docs['science.xml'].querySelector('humanOrigins');
        const ast = docs['science.xml'].querySelector('astronomy');
        state.scienceData = {
            origins: ho ? {
                id: ho.getAttribute('id') || 'science-origins',
                title: ho.getAttribute('title') || '',
                stages: Array.from(ho.querySelectorAll('stage')).map(s => ({
                    era: s.getAttribute('era') || '',
                    title: s.getAttribute('title') || '',
                    summary: s.querySelector('summary')?.textContent?.trim() || ''
                }))
            } : null,
            astronomy: ast ? {
                title: ast.getAttribute('title') || '',
                topics: Array.from(ast.querySelectorAll('topic')).map(t => ({
                    id: t.getAttribute('id') || '',
                    title: t.getAttribute('title') || '',
                    summary: t.querySelector('summary')?.textContent?.trim() || ''
                }))
            } : null
        };
    }

    // 11. tamkeen.xml
    if (docs['tamkeen.xml']) {
        state.tamkeenData = {
            pillars: Array.from(docs['tamkeen.xml'].querySelectorAll('pillars > pillar')).map(p => ({
                key: p.getAttribute('key') || '',
                badge: p.getAttribute('badge') || '',
                tabLabel: p.getAttribute('tabLabel') || '',
                title: p.querySelector('title')?.textContent?.trim() || '',
                arabicTitle: p.querySelector('arabicTitle')?.textContent?.trim() || '',
                summary: p.querySelector('summary')?.textContent?.trim() || '',
                practices: Array.from(p.querySelectorAll('practices > item')).map(it => ({
                    tag: it.querySelector('tag')?.textContent?.trim() || '',
                    heading: it.querySelector('heading')?.textContent?.trim() || '',
                    detail: it.querySelector('detail')?.textContent?.trim() || '',
                    ref: it.querySelector('ref')?.textContent?.trim() || ''
                }))
            })),
            checklist: Array.from(docs['tamkeen.xml'].querySelectorAll('checklist > item')).map(c => ({
                id: c.getAttribute('id') || '',
                text: c.textContent?.trim() || ''
            })),
            quiz: parseQuiz(docs['tamkeen.xml'])
        };
    }

    const banner = document.getElementById('status-banner');
    if (banner && missing.length) {
        banner.classList.remove('hidden');
        banner.textContent = `Some XML repositories were not reachable over HTTP (${missing.join(', ')}). Serve via python -m http.server or GitHub Pages with files in data/.`;
    }

    renderAllViews();
    renderResearchRepositories();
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
        return `<button type="button" onclick="setSubjectFilter('${viewKey}', '${escapeHtml(subj)}')" class="px-3 py-1.5 rounded-xl text-xs transition-colors ${cls}">${escapeHtml(subj)}</button>`;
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
                    <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-gold-500/10 text-gold-300 border border-gold-500/25">${escapeHtml(m.subject)}</span>
                    ${m.badge ? `<span class="text-[11px] font-medium text-emerald-400">${escapeHtml(m.badge)}</span>` : ''}
                </div>
                <h3 class="text-base font-bold text-white leading-snug mb-2">${escapeHtml(m.title)}</h3>
                <p class="text-xs text-slate-300 leading-relaxed">${escapeHtml(m.description)}</p>
            </div>
            <div class="flex items-center justify-between pt-4 mt-4 border-t border-slate-800/70 text-xs">
                <span class="text-slate-500 font-mono text-[10px]">${escapeHtml(m.file)}</span>
                <button type="button" onclick="openModuleModal('${escapeHtml(m.id)}')" class="text-gold-400 hover:text-amber-300 font-semibold transition-colors">Open &gt;</button>
            </div>
        </article>
    `).join('');
}

function renderRefCard(quranId, hadithId) {
    const parts = [];
    if (quranId && state.quranMap.has(quranId)) {
        const q = state.quranMap.get(quranId);
        parts.push(`
            <div class="rounded-xl bg-slate-950/90 border border-gold-500/25 p-3 space-y-1">
                <div class="text-[10px] font-bold uppercase tracking-wider text-gold-400">Qur'an • ${escapeHtml(q.surahName)} (${escapeHtml(q.surah)}:${escapeHtml(q.ayah)})</div>
                <p class="font-arabic text-lg text-white text-right" dir="rtl">${escapeHtml(q.arabic)}</p>
                <p class="text-xs text-slate-300 italic">"${escapeHtml(q.translation)}"</p>
            </div>
        `);
    }
    if (hadithId && state.hadithMap.has(hadithId)) {
        const h = state.hadithMap.get(hadithId);
        parts.push(`
            <div class="rounded-xl bg-slate-950/90 border border-emerald-500/25 p-3 space-y-1">
                <div class="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Hadith • ${escapeHtml(h.collection)} #${escapeHtml(h.number)} (${escapeHtml(h.grade)})</div>
                <p class="font-arabic text-lg text-white text-right" dir="rtl">${escapeHtml(h.arabic)}</p>
                <p class="text-xs text-slate-300">"${escapeHtml(h.translation)}"</p>
            </div>
        `);
    }
    return parts.join('');
}

function renderQuizHtml(scope, questions) {
    if (!questions.length) return '';
    return `
        <div class="space-y-3 pt-2 border-t border-slate-800">
            <div class="text-xs font-bold uppercase tracking-wider text-amber-400">Comprehension Check</div>
            ${questions.map(q => {
                const key = `${scope}-${q.index}`;
                const picked = state.quizState[key];
                const answered = picked !== undefined;
                const isCorrect = picked === q.correct;
                return `
                    <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-2.5">
                        <p class="text-xs sm:text-sm font-semibold text-white">${escapeHtml(q.prompt)}</p>
                        <div class="space-y-1.5">
                            ${q.options.map((opt, idx) => {
                                let cls = 'bg-slate-950 text-slate-300 border-slate-800 hover:border-gold-500/40';
                                if (answered && idx === q.correct) cls = 'bg-emerald-500/20 text-emerald-200 border-emerald-500/50 font-semibold';
                                else if (answered && idx === picked) cls = 'bg-rose-500/20 text-rose-200 border-rose-500/50';
                                return `<button type="button" onclick="answerQuiz('${scope}', ${q.index}, ${idx})" class="w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors ${cls}">${escapeHtml(opt)}</button>`;
                            }).join('')}
                        </div>
                        ${answered ? `<p class="text-xs ${isCorrect ? 'text-emerald-300' : 'text-amber-300'}">${isCorrect ? '✓ ' : 'ℹ '}${escapeHtml(q.explanation)}</p>` : ''}
                    </div>
                `;
            }).join('')}
        </div>
    `;
}

function answerQuiz(scope, qIdx, optionIdx) {
    state.quizState[`${scope}-${qIdx}`] = optionIdx;
    const activeMod = state.modules.find(m => m.id === state.currentModalId);
    if (activeMod) openModuleModal(activeMod.id);
}

function toggleTamkeenChecklist(id) {
    state.tamkeenChecklist[id] = !state.tamkeenChecklist[id];
    if (state.currentModalId === 'tamkeen') openModuleModal('tamkeen');
}

function openModuleModal(moduleId) {
    const mod = state.modules.find(m => m.id === moduleId);
    const modal = document.getElementById('module-detail-modal');
    if (!mod || !modal) return;

    state.currentModalId = moduleId;
    document.getElementById('modal-module-badge').textContent = `${mod.subject} • ${mod.badge || mod.view}`;
    document.getElementById('modal-module-title').textContent = mod.title;
    document.getElementById('modal-module-desc').textContent = mod.description;

    const body = document.getElementById('modal-module-body');
    let html = '';

    if (moduleId === 'curriculum-foundations' && state.curriculumStages.length) {
        html = state.curriculumStages.map(st => `
            <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-2">
                <div class="flex items-center justify-between gap-2">
                    <span class="text-[11px] font-bold uppercase tracking-wider text-gold-400">${escapeHtml(st.badge)} • ${escapeHtml(st.level)}</span>
                    <span class="font-arabic text-lg text-gold-300" dir="rtl">${escapeHtml(st.arabicTitle)}</span>
                </div>
                <h4 class="text-sm font-bold text-white">${escapeHtml(st.title)}</h4>
                <p class="text-xs text-slate-300">${escapeHtml(st.description)}</p>
                <div class="flex flex-wrap gap-1.5 pt-1">
                    ${st.moduleRefs.map(refId => `<button type="button" onclick="openModuleModal('${escapeHtml(refId)}')" class="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-gold-300 hover:border-gold-400">${escapeHtml(refId)}</button>`).join('')}
                </div>
            </div>
        `).join('');
    } else if (moduleId === 'seerah' && state.seerahData.milestones.length) {
        html = `
            <div class="text-xs text-emerald-400 font-semibold">Era Span: ${escapeHtml(state.seerahData.eraSpan)} • ${state.seerahData.pins.length} Map Pins • ${state.seerahData.milestones.length} Starter Milestones</div>
            ${state.seerahData.milestones.map(m => `
                <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-2">
                    <div class="flex items-center justify-between text-[11px]">
                        <span class="font-bold text-gold-400">Stop ${escapeHtml(m.stop)} • ${escapeHtml(m.date)}</span>
                        <span class="text-slate-400">${escapeHtml(m.location)}</span>
                    </div>
                    <h4 class="text-sm font-bold text-white">${escapeHtml(m.title)}</h4>
                    <p class="text-xs text-slate-300">${escapeHtml(m.summary)}</p>
                    ${renderRefCard(m.quranRef, m.hadithRef)}
                </div>
            `).join('')}
        `;
    } else if (moduleId === 'anbiya' && state.anbiyaData.heavens.length) {
        html = `
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                ${state.anbiyaData.heavens.map(st => `
                    <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5 space-y-1">
                        <div class="flex items-center justify-between text-[11px]">
                            <span class="font-bold text-amber-400">Heaven ${escapeHtml(st.level)}</span>
                            <span class="font-arabic text-base text-white" dir="rtl">${escapeHtml(st.arabic)}</span>
                        </div>
                        <div class="text-xs font-bold text-white">${escapeHtml(st.prophet)}</div>
                        <p class="text-xs text-slate-300">${escapeHtml(st.takeaway)}</p>
                    </div>
                `).join('')}
            </div>
            ${renderQuizHtml('anbiya', state.anbiyaData.quiz)}
        `;
    } else if (moduleId === 'aqeedah' && state.aqeedahData.schools.length) {
        html = `
            ${state.aqeedahData.schools.map(sc => `
                <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-1.5">
                    <div class="flex items-center justify-between">
                        <h4 class="text-sm font-bold text-white">${escapeHtml(sc.name)}</h4>
                        <span class="font-arabic text-base text-amber-300" dir="rtl">${escapeHtml(sc.arabic)}</span>
                    </div>
                    <p class="text-xs text-slate-300">${escapeHtml(sc.principle)}</p>
                    <div class="text-[11px] text-emerald-400">Key Terms: ${escapeHtml(sc.terms)}</div>
                </div>
            `).join('')}
            ${renderQuizHtml('aqeedah', state.aqeedahData.quiz)}
        `;
    } else if (moduleId === 'dalail' && state.dalailData.units.length) {
        html = `
            ${state.dalailData.units.map(u => `
                <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-1">
                    <div class="flex items-center justify-between text-[11px]">
                        <span class="font-bold text-gold-400">${escapeHtml(u.shortTitle)}</span>
                        <span class="font-arabic text-base text-slate-200" dir="rtl">${escapeHtml(u.arabicTitle)}</span>
                    </div>
                    <h4 class="text-sm font-bold text-white">${escapeHtml(u.title)}</h4>
                    <p class="text-xs text-slate-300">${escapeHtml(u.summary)}</p>
                </div>
            `).join('')}
            ${renderQuizHtml('dalail', state.dalailData.quiz)}
        `;
    } else if (moduleId === 'tamkeen' && state.tamkeenData.pillars.length) {
        html = `
            ${state.tamkeenData.pillars.map(p => `
                <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-1.5">
                    <div class="text-[11px] font-bold uppercase tracking-wider text-emerald-400">${escapeHtml(p.badge)}</div>
                    <h4 class="text-sm font-bold text-white">${escapeHtml(p.title)}</h4>
                    <p class="text-xs text-slate-300">${escapeHtml(p.summary)}</p>
                </div>
            `).join('')}
            <div class="rounded-xl bg-slate-950/80 border border-slate-800 p-4 space-y-2">
                <div class="text-xs font-bold uppercase tracking-wider text-gold-400">Daily Stewardship Checklist</div>
                ${state.tamkeenData.checklist.map(c => {
                    const checked = !!state.tamkeenChecklist[c.id];
                    return `<label class="flex items-start gap-2.5 text-xs text-slate-200 cursor-pointer"><input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleTamkeenChecklist('${escapeHtml(c.id)}')" class="mt-0.5 rounded accent-emerald-400"><span>${escapeHtml(c.text)}</span></label>`;
                }).join('')}
            </div>
            ${renderQuizHtml('tamkeen', state.tamkeenData.quiz)}
        `;
    } else if (state.mathTracks.has(moduleId)) {
        const track = state.mathTracks.get(moduleId);
        html = `
            <div class="text-xs font-bold uppercase tracking-wider text-cyan-400">Level: ${escapeHtml(track.level)} • Loaded from math.xml</div>
            ${track.units.map(u => `
                <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-2">
                    <h4 class="text-sm font-bold text-white">${escapeHtml(u.title)}</h4>
                    ${u.concepts.map(c => `<p class="text-xs text-slate-300">• ${escapeHtml(c.summary)}</p>`).join('')}
                    ${u.drills ? `<span class="inline-block px-2.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 text-[10px] font-bold">${escapeHtml(u.drills.count)} ${escapeHtml(u.drills.type)} drills</span>` : ''}
                </div>
            `).join('')}
        `;
    } else if (moduleId === 'science-origins' && state.scienceData.origins) {
        html = state.scienceData.origins.stages.map(s => `
            <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-1">
                <div class="text-[11px] font-bold text-cyan-400">${escapeHtml(s.era)}</div>
                <h4 class="text-sm font-bold text-white">${escapeHtml(s.title)}</h4>
                <p class="text-xs text-slate-300">${escapeHtml(s.summary)}</p>
            </div>
        `).join('');
    } else if (moduleId === 'science-astronomy' && state.scienceData.astronomy) {
        html = state.scienceData.astronomy.topics.map(t => `
            <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-1">
                <h4 class="text-sm font-bold text-cyan-300">${escapeHtml(t.title)}</h4>
                <p class="text-xs text-slate-300">${escapeHtml(t.summary)}</p>
            </div>
        `).join('');
    } else {
        html = `
            <div class="rounded-xl bg-slate-900/90 border border-slate-800 p-4 text-xs text-slate-300 space-y-1">
                <div class="font-bold text-gold-400">Backing Dataset</div>
                <p>Configured for <code class="text-emerald-300">${escapeHtml(mod.file)}</code>. Add or expand this XML file in your <code>data/</code> directory to hydrate additional studio views.</p>
            </div>
        `;
    }

    body.innerHTML = html;
    modal.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
}

function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
}

function renderResearchRepositories() {
    const qList = document.getElementById('quran-preview-list');
    const qBadge = document.getElementById('quran-count-badge');
    if (qBadge) qBadge.textContent = `${state.quranMap.size} verses • ${state.hadithMap.size} hadith`;
    if (qList) {
        const qHtml = Array.from(state.quranMap.values()).map(v => `
            <div class="rounded-xl bg-slate-950/80 border border-slate-800 p-3.5 space-y-1.5">
                <div class="flex items-center justify-between text-[11px]">
                    <span class="font-bold text-gold-400">${escapeHtml(v.surahName)} (${escapeHtml(v.surah)}:${escapeHtml(v.ayah)})</span>
                    <span class="text-slate-400">${escapeHtml(v.type)} • Rank #${escapeHtml(v.revelationRank)} • <code>${escapeHtml(v.id)}</code></span>
                </div>
                <p class="font-arabic text-xl text-white text-right leading-loose" dir="rtl">${escapeHtml(v.arabic)}</p>
                <p class="text-xs text-slate-300 italic">"${escapeHtml(v.translation)}"</p>
            </div>
        `).join('');

        const hHtml = Array.from(state.hadithMap.values()).map(h => `
            <div class="rounded-xl bg-slate-950/80 border border-emerald-500/20 p-3.5 space-y-1.5">
                <div class="flex items-center justify-between text-[11px]">
                    <span class="font-bold text-emerald-400">${escapeHtml(h.collection)} #${escapeHtml(h.number)} (${escapeHtml(h.grade)})</span>
                    <span class="text-slate-400">${escapeHtml(h.topic)} • <code>${escapeHtml(h.id)}</code></span>
                </div>
                <p class="font-arabic text-lg text-white text-right leading-loose" dir="rtl">${escapeHtml(h.arabic)}</p>
                <p class="text-xs text-slate-300">"${escapeHtml(h.translation)}"</p>
            </div>
        `).join('');

        qList.innerHTML = qHtml + hHtml;
    }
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
    loadAllRepositories();

});
