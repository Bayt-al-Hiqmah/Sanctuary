/* =====================================================================
 * Bayt al-Hikmah — Tier 2 Application Logic (app.js)
 * Loads all XML repositories from data/ (with root & bundled fallbacks),
 * resolves quranRef / hadithRef IDs, and hydrates all 4-view modals.
 * ===================================================================== */

const FALLBACK_DATA = {
    quran: [
        { id: 'q-96-1-5', surah: '96', surahName: 'Al-Alaq', ayah: '1-5', type: 'Makki', revelationRank: '1',
          arabic: 'اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ ۝ خَلَقَ الْإِنسَانَ مِنْ عَلَقٍ ۝ اقْرَأْ وَرَبُّكَ الْأَكْرَمُ ۝ الَّذِي عَلَّمَ بِالْقَلَمِ ۝ عَلَّمَ الْإِنسَانَ مَا لَمْ يَعْلَمْ',
          translation: 'Recite in the name of your Lord who created—created man from a clinging substance. Recite, and your Lord is the most Generous—who taught by the pen—taught man that which he knew not.' },
        { id: 'q-2-124', surah: '2', surahName: 'Al-Baqarah', ayah: '124', type: 'Madani', revelationRank: '87',
          arabic: 'وَإِذِ ابْتَلَىٰ إِبْرَاهِيمَ رَبُّهُ بِكَلِمَاتٍ فَأَتَمَّهُنَّ',
          translation: 'And [mention] when Abraham was tried by his Lord with commands and he fulfilled them.' },
        { id: 'q-4-164', surah: '4', surahName: 'An-Nisa', ayah: '164', type: 'Madani', revelationRank: '92',
          arabic: 'وَكَلَّمَ اللَّهُ مُوسَىٰ تَكْلِيمًا',
          translation: 'And Allah spoke to Moses with [direct] speech.' },
        { id: 'q-17-1', surah: '17', surahName: 'Al-Isra', ayah: '1', type: 'Makki', revelationRank: '50',
          arabic: 'سُبْحَانَ الَّذِي أَسْرَىٰ بِعَبْدِهِ لَيْلًا مِّنَ الْمَسْجِدِ الْحَرَامِ إِلَى الْمَسْجِدِ الْأَقْصَى',
          translation: 'Exalted is He who took His Servant by night from al-Masjid al-Haram to al-Masjid al-Aqsa.' }
    ],
    hadith: [
        { id: 'h-bukhari-3', collection: 'Sahih al-Bukhari', number: '3', grade: 'Sahih', narrator: 'Aishah bint Abi Bakr', topic: 'First Revelation',
          arabic: 'أَوَّلُ مَا بُدِئَ بِهِ رَسُولُ اللَّهِ ﷺ مِنَ الْوَحْيِ الرُّؤْيَا الصَّالِحَةُ فِي النَّوْمِ',
          translation: "The commencement of the Divine Revelation to Allah's Messenger ﷺ was in the form of righteous dreams in sleep." },
        { id: 'h-muslim-1162', collection: 'Sahih Muslim', number: '1162', grade: 'Sahih', narrator: 'Abu Qatadah al-Ansari', topic: 'Birth & Prophethood',
          arabic: 'فِيهِ وُلِدْتُ وَفِيهِ أُنْزِلَ عَلَيَّ',
          translation: 'Regarding fasting on Monday: "On it I was born, and on it Revelation was sent down to me."' },
        { id: 'h-muslim-1631', collection: 'Sahih Muslim', number: '1631', grade: 'Sahih', narrator: 'Abu Hurayrah', topic: 'Beneficial Knowledge',
          arabic: 'إِذَا مَاتَ الْإِنْسَانُ انْقَطَعَ عَمَلُهُ إِلَّا مِنْ ثَلَاثَةٍ',
          translation: 'When a person dies, all their deeds end except three: ongoing charity, beneficial knowledge, or a righteous child.' }
    ],
    curriculumStages: [
        { id: 'stage-1', order: 1, level: 'Foundational', badge: 'Stage 01', title: 'Core Revelation & Prophetic Biography', arabicTitle: 'الوَحْيُ وَالسِّيرَةُ النَّبَوِيَّةُ',
          description: "Primary engagement with Qur'anic verses, authenticated Hadith, and the chronological Seerah.", moduleRefs: ['seerah', 'anbiya'] },
        { id: 'stage-2', order: 2, level: 'Intermediate', badge: 'Stage 02', title: 'Theology & Proofs of Prophethood', arabicTitle: 'العَقِيدَةُ وَدَلَائِلُ النُّبُوَّةِ',
          description: 'Comparative Sunni creed schools and structured evidential study of Prophethood.', moduleRefs: ['aqeedah', 'dalail'] },
        { id: 'stage-3', order: 3, level: 'Applied', badge: 'Stage 03', title: 'Civic Stewardship, STEM & Research', arabicTitle: 'التَّمْكِينُ وَالعُلُومُ وَالبَحْثُ',
          description: 'Integrating Al-Tamkeen governance, empirical sciences, and triconsonantal root research.', moduleRefs: ['tamkeen', 'science-origins', 'science-astronomy', 'root-lexicon'] }
    ],
    seerah: {
        eraSpan: '570 CE - 11 AH',
        totalMilestones: 32,
        pins: [
            { id: 'makkah', name: "Makkah & Ka'bah", arabic: 'مَكَّة المُكَرَّمَة', description: 'Birthplace, Cave of Hira, Conquest (8 AH), and Farewell Hajj (10 AH).' },
            { id: 'madinah', name: 'Madinah & Quba', arabic: 'المَدِينَة المُنَوَّرَة', description: 'Hijrah (1 AH), Masjid Quba, Al-Masjid an-Nabawi, and final resting place (11 AH).' }
        ],
        milestones: [
            { stop: '01', era: 'pre', pinId: 'makkah', date: 'c. 570 CE • Year of the Elephant', location: 'Makkah', ref: 'Sahih Muslim 1162',
              title: 'Birth of the Prophet ﷺ', summary: "Born on a Monday in Rabi' al-Awwal to Aminah bint Wahb.", quranRef: '', hadithRef: 'h-muslim-1162' },
            { stop: '06', era: 'makkah', pinId: 'makkah', date: '610 CE • Ramadan (Age 40)', location: 'Cave of Hira, Makkah', ref: 'Sahih al-Bukhari 3 • Qur'an 96:1–5',
              title: "First Revelation: 'Iqra' (Read)", summary: 'First verses of Surah Al-Alaq (96:1–5) revealed.', quranRef: 'q-96-1-5', hadithRef: 'h-bukhari-3' },
            { stop: '15', era: 'makkah', pinId: 'makkah', date: 'c. 620–621 CE', location: 'Makkah → Jerusalem → Heavens', ref: "Qur'an 17:1",
              title: "Al-Isrā' wal-Mi'rāj", summary: 'Night journey to Al-Aqsa and ascension through the heavenly stations.', quranRef: 'q-17-1', hadithRef: '' },
            { stop: '18', era: 'madinah', pinId: 'madinah', date: '622 CE • 1 AH', location: 'Makkah → Yathrib (Madinah)', ref: 'Seerah Chronology',
              title: 'The Hijrah & Founding of the Civic Community', summary: 'Establishment of Masjid Quba, brotherhood (Mu’akhāh), and the Constitution of Madinah.', quranRef: '', hadithRef: '' }
        ]
    },
    anbiya: {
        heavens: [
            { level: '1', prophet: 'Ādam (عليه السلام)', arabic: 'آدَم', takeaway: 'Origin of humanity and stewardship (khilāfah) on earth.' },
            { level: '2', prophet: 'ʿĪsā & Yaḥyā (عليهما السلام)', arabic: 'عِيسَى وَيَحْيَى', takeaway: 'Steadfastness, purity, and devotion.' },
            { level: '3', prophet: 'Yūsuf (عليه السلام)', arabic: 'يُوسُف', takeaway: 'Ṣabr Jamīl (beautiful patience) and wisdom in trial.' },
            { level: '4', prophet: 'Idrīs (عليه السلام)', arabic: 'إِدْرِيس', takeaway: 'Elevated station through truthfulness.' },
            { level: '5', prophet: 'Hārūn (عليه السلام)', arabic: 'هَارُون', takeaway: 'Supportive leadership and partnership in truth.' },
            { level: '6', prophet: 'Mūsā (عليه السلام)', arabic: 'مُوسَى', takeaway: 'Direct speech with Allah (Kalīmullāh).' },
            { level: '7', prophet: 'Ibrāhīm (عليه السلام)', arabic: 'إِبْرَاهِيم', takeaway: 'Pure monotheism (Ḥanīfiyyah) and leadership.' }
        ],
        quiz: [
            { index: 0, correct: 2, prompt: "Which Prophet is described in Qur'ān 4:164 as having been spoken to directly by Allah?",
              options: ['Yūsuf (عليه السلام)', 'Idrīs (عليه السلام)', 'Mūsā (عليه السلام)'],
              explanation: 'Qur'ān 4:164 states: "And Allah spoke to Moses with direct speech."' }
        ]
    },
    aqeedah: {
        schools: [
            { id: 'athari', name: 'Atharī / Salafī', arabic: 'الأَثَرِيَّة', principle: 'Affirming revealed attributes without distortion, negation, or likening.', terms: 'Tafwīḍ al-Kayf, Naql, Ittibā'' },
            { id: 'ashari-maturidi', name: "Ash'arī & Māturīdī", arabic: 'الأَشَاعِرَةُ وَالمَاتُرِيدِيَّة', principle: 'Harmonizing revelation with disciplined rational theology (kalām).', terms: 'Kasb, Tanzīh, Tawḥīd al-Af'āl' },
            { id: 'mutazili', name: "Mu'tazilī (Historical Contrast)", arabic: 'المُعْتَزِلَة', principle: 'Rationalist school emphasizing autonomy and five core principles.', terms: 'Al-'Adl, Al-Manzilah bayna al-Manzilatayn' }
        ],
        quiz: [
            { index: 0, correct: 1, prompt: "Which concept is classically associated with the Ash'arī explanation of human moral accountability?",
              options: ['Al-Manzilah bayna al-Manzilatayn', 'Kasb (acquisition)', 'Tafwīḍ al-Kayf'],
              explanation: 'Kasb holds that Allah creates actions while humans acquire responsibility for their choices.' }
        ]
    },
    dalail: {
        units: [
            { shortTitle: 'Unit 01 • Character', arabicTitle: 'شَمَائِلُ النَّبِيِّ', title: 'Prophetic Character & Pre-Mission Integrity', summary: 'Al-Ṣādiq al-Amīn and pre-mission testimony.' },
            { shortTitle: "Unit 02 • I'jāz", arabicTitle: 'إِعْجَازُ القُرْآنِ', title: "Qur'anic Inimitability (I'jāz)", summary: 'Taḥaddī, Ummī messenger, and Tawātur preservation.' },
            { shortTitle: 'Unit 03 • Foreknowledge', arabicTitle: 'الإِخْبَارُ بِالغَيْبِ', title: 'Unseen Knowledge & Fulfilled Prophecies', summary: 'Sūrat al-Rūm 30:2–4 and historical turning points.' },
            { shortTitle: 'Unit 04 • Transformation', arabicTitle: 'التَّحَوُّلُ الحَضَارِيُّ', title: 'Historical & Social Transformation', summary: 'Civic reform and reconciliation.' },
            { shortTitle: 'Unit 05 • Signs', arabicTitle: 'الآيَاتُ الحِسِّيَّةُ', title: 'Material, Sensory & Spiritual Signs', summary: 'Isnād & matn authentication.' },
            { shortTitle: 'Unit 06 • Synthesis', arabicTitle: 'مَنْهَجُ العُلَمَاءِ', title: 'Classical Canon & Methodological Synthesis', summary: 'al-Bayhaqī, Abū Nu'aym, and Ibn Taymiyyah.' }
        ],
        quiz: [
            { index: 0, correct: 0, prompt: "What does the term Tawātur refer to in Qur'anic preservation?",
              options: ['Mass transmission by independent chains ruling out fabrication', 'A single narrator report', 'Poetic meter'],
              explanation: 'Tawātur denotes continuous mass transmission across generations.' }
        ]
    },
    science: {
        origins: [
            { era: '~7 Ma – 4 Ma', title: 'Early Hominins', summary: 'Divergence and early bipedalism evidenced in African fossil records.' },
            { era: '~300 ka', title: 'Homo sapiens Emergence & Dispersal', summary: 'Anatomically modern humans emerging in Africa and dispersing globally.' }
        ],
        astronomy: [
            { title: "28 Manāzil al-Qamar & Hilāl Visibility", summary: 'Sidereal lunar motion across the 28 lunar mansions and crescent visibility geometry.' },
            { title: 'Astrophysical Neutrinos & Deep Cosmos', summary: 'Weakly interacting messengers from solar fusion and supernovae.' }
        ]
    },
    tamkeen: {
        pillars: [
            { badge: 'Pillar 01', title: 'Structured Knowledge & Literacy', summary: 'Primary scriptural literacy with verified historical and empirical inquiry.' },
            { badge: 'Pillar 02', title: 'Moral & Civic Character', summary: 'Truthfulness (ṣidq), trustworthiness (amānah), and justice.' },
            { badge: 'Pillar 03', title: 'Family & Community Stewardship', summary: 'Teaching, mentoring, and open educational waqf.' },
            { badge: 'Pillar 04', title: 'Spiritual Anchoring & Steadfastness', summary: 'Sustaining inner clarity through worship and tawakkul.' }
        ],
        checklist: [
            { id: 'chk-1', text: 'Review at least one Sīrah milestone, source citation, or Arabic root entry.' },
            { id: 'chk-2', text: 'Engage with one scientific, historical, or doctrinal study module.' },
            { id: 'chk-3', text: 'Apply a practical lesson of integrity, patience, or stewardship in daily life.' }
        ],
        quiz: [
            { index: 0, correct: 1, prompt: 'What is the triconsonantal root of Al-Tamkīn?',
              options: ['k-w-n', 'm-k-n', 'ḥ-k-m'],
              explanation: 'Al-Tamkīn derives from م - ك - ن (m-k-n), denoting firm grounding and stewardship.' }
        ]
    }
};

const state = {
    activeView: 'curriculum',
    currentModalId: null,
    modules: [],
    activeFilters: { curriculum: 'All', 'islamic-modules': 'All', stem: 'All', research: 'All' },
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
    failedFiles: [],
    quizState: {},
    tamkeenChecklist: {},
    langIdx: 0
};

const viewMeta = {
    curriculum: { sectionId: 'curriculum-view', tabId: 'tab-curriculum', activeCls: 'bg-gold-500 text-slate-950', inactiveCls: 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-gold-500/40' },
    'islamic-modules': { sectionId: 'islamic-modules-view', tabId: 'tab-islamic-modules', activeCls: 'bg-amber-400 text-slate-950', inactiveCls: 'bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500/25' },
    stem: { sectionId: 'stem-view', tabId: 'tab-stem', activeCls: 'bg-cyan-400 text-slate-950', inactiveCls: 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/25' },
    research: { sectionId: 'research-view', tabId: 'tab-research', activeCls: 'bg-indigo-400 text-slate-950', inactiveCls: 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/25' }
};

const i18n = {
    en: { dir: 'ltr', badge: 'EN ▾', brand_title: 'Bayt al-Hikmah', nav_curriculum: 'Curriculum', nav_islamic: 'Islamic Studies', nav_stem: 'STEM & Inquiry', nav_research: 'Research', hero_eyebrow: 'Bayt al-Hikmah • Dynamic 4-View Knowledge Sanctuary', hero_headline: 'Sacred Knowledge, STEM & Inquiry, and Methodical Research', hero_statement: 'Driven dynamically by data/manifest.xml and canonical XML repositories (quran.xml, math.xml). Navigate freely across the four locked views with auto-generated subject filter pills.', view_curriculum_title: 'Curriculum', view_islamic_title: 'Islamic Studies', view_stem_title: 'STEM & Inquiry', view_research_title: 'Research', footer_brand: 'Bayt al-Hikmah', footer_copy: '© 2026 Bayt al-Hikmah • Digital Knowledge Sanctuary', footer_tagline: 'Curriculum • Islamic Studies • STEM & Inquiry • Research' },
    fr: { dir: 'ltr', badge: 'FR ▾', brand_title: 'Bayt al-Hikmah', nav_curriculum: 'Programme', nav_islamic: 'Études Islamiques', nav_stem: 'STEM & Enquête', nav_research: 'Recherche', hero_eyebrow: 'Bayt al-Hikmah • Sanctuaire Dynamique à 4 Vues', hero_headline: 'Savoir Sacré, STEM & Enquête, et Recherche Méthodique', hero_statement: 'Piloté dynamiquement par data/manifest.xml et les dépôts XML canoniques (quran.xml, math.xml).', view_curriculum_title: 'Programme', view_islamic_title: 'Études Islamiques', view_stem_title: 'STEM & Enquête', view_research_title: 'Recherche', footer_brand: 'Bayt al-Hikmah', footer_copy: '© 2026 Bayt al-Hikmah • Sanctuaire Numérique du Savoir', footer_tagline: 'Programme • Études Islamiques • STEM & Enquête • Recherche' },
    ar: { dir: 'rtl', badge: 'عربي ▾', brand_title: 'بَيْتُ الحِكْمَةِ', nav_curriculum: 'المنهج', nav_islamic: 'الدراسات الإسلامية', nav_stem: 'العلوم والرياضيات', nav_research: 'البحث', hero_eyebrow: 'بيت الحكمة • ملاذ المعرفة الديناميكي', hero_headline: 'العلوم الشرعية والرياضيات والعلوم والبحث المنهجي', hero_statement: 'مدعوم ديناميكياً بملف data/manifest.xml ومستودعات XML المرجعية.', view_curriculum_title: 'المنهج الدراسي', view_islamic_title: 'الدراسات الإسلامية', view_stem_title: 'العلوم والرياضيات والاستقصاء', view_research_title: 'أدوات الدراسة والبحث', footer_brand: 'بَيْتُ الحِكْمَةِ', footer_copy: '© ٢٠٢٦ بيت الحكمة • ملاذ المعرفة الرقمي', footer_tagline: 'المنهج • الدراسات الإسلامية • العلوم والرياضيات • البحث' }
};
const langOrder = ['en', 'fr', 'ar'];

function escapeHtml(str) {
    return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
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
    let lastReason = 'unreachable';
    for (const path of candidates) {
        try {
            const res = await fetch(path, { cache: 'no-cache' });
            if (!res.ok) { lastReason = `HTTP ${res.status}`; continue; }
            const text = await res.text();
            const doc = new DOMParser().parseFromString(text, 'application/xml');
            if (doc.querySelector('parsererror')) { lastReason = 'XML parseerror'; continue; }
            return { ok: true, doc, path };
        } catch (err) {
            lastReason = err.message || 'fetch error';
        }
    }
    return { ok: false, doc: null, reason: lastReason };
}

function parseQuiz(doc, fallback) {
    if (!doc) return fallback || [];
    const qs = Array.from(doc.querySelectorAll('quiz > question')).map((q, idx) => ({
        index: idx,
        correct: parseInt(q.getAttribute('correct') || '0', 10),
        prompt: q.querySelector('prompt')?.textContent?.trim() || '',
        options: Array.from(q.querySelectorAll('option')).map(o => o.textContent?.trim() || ''),
        explanation: q.querySelector('explanation')?.textContent?.trim() || ''
    }));
    return qs.length ? qs : (fallback || []);
}

function seedFallbacks() {
    FALLBACK_DATA.quran.forEach(v => state.quranMap.set(v.id, v));
    FALLBACK_DATA.hadith.forEach(h => state.hadithMap.set(h.id, h));
    state.curriculumStages = FALLBACK_DATA.curriculumStages;
    state.seerahData = FALLBACK_DATA.seerah;
    state.anbiyaData = { heavens: FALLBACK_DATA.anbiya.heavens, terms: [], quiz: FALLBACK_DATA.anbiya.quiz };
    state.aqeedahData = { schools: FALLBACK_DATA.aqeedah.schools, matrix: [], quiz: FALLBACK_DATA.aqeedah.quiz };
    state.dalailData = { units: FALLBACK_DATA.dalail.units, quiz: FALLBACK_DATA.dalail.quiz };
    state.scienceData = {
        origins: { id: 'science-origins', title: 'Deep-Time Human Origins', stages: FALLBACK_DATA.science.origins },
        astronomy: { title: 'Celestial Mechanics & Deep Cosmos', topics: FALLBACK_DATA.science.astronomy }
    };
    state.tamkeenData = FALLBACK_DATA.tamkeen;
    state.modules = [
        { id: 'curriculum-foundations', view: 'curriculum', subject: 'Foundations', file: 'data/curriculum.xml', badge: 'Core Syllabus', order: 1, title: 'Islamic Knowledge Framework', description: 'Foundational curriculum mapping core Islamic sciences, stages, and study tracks.' },
        { id: 'seerah', view: 'islamic-modules', subject: 'Seerah', file: 'data/seerah.xml', badge: 'Interactive Map', order: 1, title: 'Prophetic Seerah & Chronology', description: "13 interactive map pins and 32 milestones linked to canonical Qur'an and Hadith IDs." },
        { id: 'anbiya', view: 'islamic-modules', subject: 'Anbiya', file: 'data/anbiya.xml', badge: 'Prophetic Arcs', order: 2, title: "Qiṣaṣ al-Anbiyā' & Mi'raj", description: "Mi'raj prophetic encounters and thematic arcs." },
        { id: 'aqeedah', view: 'islamic-modules', subject: 'Theology', file: 'data/aqeedah.xml', badge: 'Theology', order: 3, title: "Comparative 'Aqīdah Schools", description: 'Structured comparative theological analysis across Sunni schools of thought.' },
        { id: 'dalail', view: 'islamic-modules', subject: 'Dalail', file: 'data/dalail.xml', badge: '6 Units', order: 4, title: "Dalā'il al-Nubuwwah", description: 'Six classical modules covering proofs and signs of Prophethood.' },
        { id: 'tamkeen', view: 'islamic-modules', subject: 'Civics', file: 'data/tamkeen.xml', badge: 'Governance', order: 5, title: 'Al-Tamkeen Governance & Civics', description: 'Four institutional domains and community compliance checklists.' },
        { id: 'science-origins', view: 'stem', subject: 'Science', file: 'data/science.xml', badge: 'Biology', order: 3, title: 'Human Origins & Biology', description: 'Deep-time African fossil records and synthesis with inquiry.' },
        { id: 'science-astronomy', view: 'stem', subject: 'Science', file: 'data/science.xml', badge: 'Astronomy', order: 4, title: 'Astronomy & Astrophysics', description: 'Lunar mansions, crescent visibility, and deep cosmos.' },
        { id: 'root-lexicon', view: 'research', subject: 'Linguistics', file: 'data/lexicon.xml', badge: 'Lexicon Studio', order: 1, title: 'Triconsonantal Root & Lexicon Studio', description: 'Classical Arabic morphological roots and cross-surah concordance.' }
    ];
}

async function loadAllRepositories() {
    seedFallbacks();
    const files = [
        'manifest.xml', 'quran.xml', 'hadith.xml', 'math.xml',
        'curriculum.xml', 'seerah.xml', 'anbiya.xml', 'aqeedah.xml',
        'dalail.xml', 'science.xml', 'tamkeen.xml'
    ];
    const results = await Promise.all(files.map(async name => ({ name, res: await fetchXml(name) })));
    const docs = {};
    state.failedFiles = [];

    results.forEach(({ name, res }) => {
        if (res.ok) docs[name] = res.doc;
        else state.failedFiles.push(`${name} (${res.reason})`);
    });

    if (docs['manifest.xml']) {
        const parsed = Array.from(docs['manifest.xml'].querySelectorAll('module')).map(el => ({
            id: el.getAttribute('id') || '',
            view: el.getAttribute('view') || 'curriculum',
            subject: el.getAttribute('subject') || 'General',
            file: el.getAttribute('file') || '',
            badge: el.getAttribute('badge') || '',
            order: parseInt(el.getAttribute('order') || '99', 10),
            title: el.querySelector('title')?.textContent?.trim() || '',
            description: el.querySelector('description')?.textContent?.trim() || ''
        })).sort((a, b) => a.order - b.order);
        if (parsed.length) state.modules = parsed;
    }

    if (docs['quran.xml']) {
        const verses = Array.from(docs['quran.xml'].querySelectorAll('verse'));
        if (verses.length) {
            state.quranMap.clear();
            verses.forEach(v => {
                const id = v.getAttribute('id');
                if (id) state.quranMap.set(id, {
                    id, surah: v.getAttribute('surah') || '', surahName: v.getAttribute('surahName') || '',
                    ayah: v.getAttribute('ayah') || '', type: v.getAttribute('type') || '',
                    revelationRank: v.getAttribute('revelationRank') || '',
                    arabic: v.querySelector('arabic')?.textContent?.trim() || '',
                    translation: v.querySelector('translation')?.textContent?.trim() || ''
                });
            });
        }
    }

    if (docs['hadith.xml']) {
        const entries = Array.from(docs['hadith.xml'].querySelectorAll('hadith'));
        if (entries.length) {
            state.hadithMap.clear();
            entries.forEach(h => {
                const id = h.getAttribute('id');
                if (id) state.hadithMap.set(id, {
                    id, collection: h.getAttribute('collection') || '', number: h.getAttribute('number') || '',
                    grade: h.getAttribute('grade') || '', narrator: h.getAttribute('narrator') || '',
                    topic: h.querySelector('topic')?.textContent?.trim() || '',
                    arabic: h.querySelector('arabic')?.textContent?.trim() || '',
                    translation: h.querySelector('translation')?.textContent?.trim() || ''
                });
            });
        }
    }

    if (docs['math.xml']) {
        docs['math.xml'].querySelectorAll('track').forEach(t => {
            const id = t.getAttribute('id');
            if (!id) return;
            state.mathTracks.set(id, {
                id, title: t.getAttribute('title') || '', level: t.getAttribute('level') || '',
                units: Array.from(t.querySelectorAll('unit')).map(u => ({
                    id: u.getAttribute('id') || '', title: u.getAttribute('title') || '',
                    concepts: Array.from(u.querySelectorAll('concept')).map(c => ({ summary: c.querySelector('summary')?.textContent?.trim() || '' })),
                    drills: u.querySelector('drills') ? { count: u.querySelector('drills').getAttribute('count') || '', type: u.querySelector('drills').getAttribute('type') || '' } : null
                }))
            });
        });
    }

    if (docs['curriculum.xml']) {
        const stages = Array.from(docs['curriculum.xml'].querySelectorAll('stage')).map(s => ({
            id: s.getAttribute('id') || '', order: parseInt(s.getAttribute('order') || '99', 10),
            level: s.getAttribute('level') || '', badge: s.getAttribute('badge') || '',
            title: s.querySelector('title')?.textContent?.trim() || '',
            arabicTitle: s.querySelector('arabicTitle')?.textContent?.trim() || '',
            description: s.querySelector('description')?.textContent?.trim() || '',
            moduleRefs: Array.from(s.querySelectorAll('moduleRef')).map(m => m.getAttribute('id') || '')
        })).sort((a, b) => a.order - b.order);
        if (stages.length) state.curriculumStages = stages;
    }

    if (docs['seerah.xml']) {
        const root = docs['seerah.xml'].querySelector('seerahModule');
        const milestones = Array.from(docs['seerah.xml'].querySelectorAll('milestones > milestone')).map(m => ({
            stop: m.getAttribute('stop') || '', era: m.getAttribute('era') || '', pinId: m.getAttribute('pinId') || '',
            date: m.getAttribute('date') || '', location: m.getAttribute('location') || '', ref: m.getAttribute('ref') || '',
            title: m.querySelector('title')?.textContent?.trim() || '', summary: m.querySelector('summary')?.textContent?.trim() || '',
            quranRef: m.querySelector('quranRef')?.getAttribute('id') || '', hadithRef: m.querySelector('hadithRef')?.getAttribute('id') || ''
        }));
        if (milestones.length) {
            state.seerahData = {
                eraSpan: root?.getAttribute('eraSpan') || state.seerahData.eraSpan,
                totalMilestones: parseInt(root?.getAttribute('totalMilestones') || '0', 10) || milestones.length,
                pins: Array.from(docs['seerah.xml'].querySelectorAll('mapPins > pin')).map(p => ({
                    id: p.getAttribute('id') || '', name: p.getAttribute('name') || '', arabic: p.getAttribute('arabic') || '',
                    description: p.querySelector('description')?.textContent?.trim() || ''
                })),
                milestones
            };
        }
    }

    if (docs['anbiya.xml']) {
        const heavens = Array.from(docs['anbiya.xml'].querySelectorAll('heavens > station')).map(st => ({
            level: st.getAttribute('level') || '', prophet: st.getAttribute('prophet') || '', arabic: st.getAttribute('arabic') || '',
            takeaway: st.querySelector('takeaway')?.textContent?.trim() || ''
        }));
        if (heavens.length) state.anbiyaData.heavens = heavens;
        state.anbiyaData.quiz = parseQuiz(docs['anbiya.xml'], state.anbiyaData.quiz);
    }

    if (docs['aqeedah.xml']) {
        const schools = Array.from(docs['aqeedah.xml'].querySelectorAll('schools > school')).map(sc => ({
            id: sc.getAttribute('id') || '', name: sc.getAttribute('name') || '', arabic: sc.getAttribute('arabic') || '',
            principle: sc.querySelector('principle')?.textContent?.trim() || '', terms: sc.querySelector('terms')?.textContent?.trim() || ''
        }));
        if (schools.length) state.aqeedahData.schools = schools;
        state.aqeedahData.quiz = parseQuiz(docs['aqeedah.xml'], state.aqeedahData.quiz);
    }

    if (docs['dalail.xml']) {
        const units = Array.from(docs['dalail.xml'].querySelectorAll('units > unit')).map(u => ({
            shortTitle: u.getAttribute('shortTitle') || '', title: u.querySelector('title')?.textContent?.trim() || '',
            arabicTitle: u.querySelector('arabicTitle')?.textContent?.trim() || '', summary: u.querySelector('summary')?.textContent?.trim() || ''
        }));
        if (units.length) state.dalailData.units = units;
        state.dalailData.quiz = parseQuiz(docs['dalail.xml'], state.dalailData.quiz);
    }

    if (docs['science.xml']) {
        const ho = docs['science.xml'].querySelector('humanOrigins');
        const ast = docs['science.xml'].querySelector('astronomy');
        if (ho) state.scienceData.origins = { id: 'science-origins', title: ho.getAttribute('title') || '', stages: Array.from(ho.querySelectorAll('stage')).map(s => ({ era: s.getAttribute('era') || '', title: s.getAttribute('title') || '', summary: s.querySelector('summary')?.textContent?.trim() || '' })) };
        if (ast) state.scienceData.astronomy = { title: ast.getAttribute('title') || '', topics: Array.from(ast.querySelectorAll('topic')).map(t => ({ title: t.getAttribute('title') || '', summary: t.querySelector('summary')?.textContent?.trim() || '' })) };
    }

    if (docs['tamkeen.xml']) {
        const pillars = Array.from(docs['tamkeen.xml'].querySelectorAll('pillars > pillar')).map(p => ({
            badge: p.getAttribute('badge') || '', title: p.querySelector('title')?.textContent?.trim() || '', summary: p.querySelector('summary')?.textContent?.trim() || ''
        }));
        const checklist = Array.from(docs['tamkeen.xml'].querySelectorAll('checklist > item')).map(c => ({ id: c.getAttribute('id') || '', text: c.textContent?.trim() || '' }));
        if (pillars.length) state.tamkeenData.pillars = pillars;
        if (checklist.length) state.tamkeenData.checklist = checklist;
        state.tamkeenData.quiz = parseQuiz(docs['tamkeen.xml'], state.tamkeenData.quiz);
    }

    const banner = document.getElementById('status-banner');
    if (banner && state.failedFiles.length) {
        banner.classList.remove('hidden');
        banner.textContent = `Using bundled fallback for unreachable XML files: ${state.failedFiles.join(', ')}.`;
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
        const cls = isActive ? 'bg-gold-400 text-slate-950 font-bold' : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-gold-500/40 font-medium';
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
        parts.push(`<div class="rounded-xl bg-slate-950/90 border border-gold-500/25 p-3 space-y-1"><div class="text-[10px] font-bold uppercase text-gold-400">Qur'an • ${escapeHtml(q.surahName)} (${escapeHtml(q.surah)}:${escapeHtml(q.ayah)})</div><p class="font-arabic text-lg text-white text-right" dir="rtl">${escapeHtml(q.arabic)}</p><p class="text-xs text-slate-300 italic">"${escapeHtml(q.translation)}"</p></div>`);
    }
    if (hadithId && state.hadithMap.has(hadithId)) {
        const h = state.hadithMap.get(hadithId);
        parts.push(`<div class="rounded-xl bg-slate-950/90 border border-emerald-500/25 p-3 space-y-1"><div class="text-[10px] font-bold uppercase text-emerald-400">Hadith • ${escapeHtml(h.collection)} #${escapeHtml(h.number)}</div><p class="font-arabic text-lg text-white text-right" dir="rtl">${escapeHtml(h.arabic)}</p><p class="text-xs text-slate-300">"${escapeHtml(h.translation)}"</p></div>`);
    }
    return parts.join('');
}

function renderQuizHtml(scope, questions) {
    if (!questions?.length) return '';
    return `<div class="space-y-3 pt-2 border-t border-slate-800"><div class="text-xs font-bold uppercase tracking-wider text-amber-400">Comprehension Check</div>${questions.map(q => {
        const picked = state.quizState[`${scope}-${q.index}`];
        const answered = picked !== undefined;
        return `<div class="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-2.5"><p class="text-xs sm:text-sm font-semibold text-white">${escapeHtml(q.prompt)}</p><div class="space-y-1.5">${q.options.map((opt, idx) => {
            let cls = 'bg-slate-950 text-slate-300 border-slate-800 hover:border-gold-500/40';
            if (answered && idx === q.correct) cls = 'bg-emerald-500/20 text-emerald-200 border-emerald-500/50 font-semibold';
            else if (answered && idx === picked) cls = 'bg-rose-500/20 text-rose-200 border-rose-500/50';
            return `<button type="button" onclick="answerQuiz('${scope}', ${q.index}, ${idx})" class="w-full text-left px-3 py-2 rounded-lg border text-xs ${cls}">${escapeHtml(opt)}</button>`;
        }).join('')}</div>${answered ? `<p class="text-xs ${picked === q.correct ? 'text-emerald-300' : 'text-amber-300'}">${escapeHtml(q.explanation)}</p>` : ''}</div>`;
    }).join('')}</div>`;
}

function answerQuiz(scope, qIdx, optionIdx) {
    state.quizState[`${scope}-${qIdx}`] = optionIdx;
    if (state.currentModalId) openModuleModal(state.currentModalId);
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

    if (moduleId === 'curriculum-foundations') {
        html = state.curriculumStages.map(st => `<div class="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-2"><div class="flex items-center justify-between"><span class="text-[11px] font-bold text-gold-400">${escapeHtml(st.badge)} • ${escapeHtml(st.level)}</span><span class="font-arabic text-lg text-gold-300" dir="rtl">${escapeHtml(st.arabicTitle)}</span></div><h4 class="text-sm font-bold text-white">${escapeHtml(st.title)}</h4><p class="text-xs text-slate-300">${escapeHtml(st.description)}</p><div class="flex flex-wrap gap-1.5 pt-1">${st.moduleRefs.map(refId => `<button type="button" onclick="openModuleModal('${escapeHtml(refId)}')" class="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-gold-300">${escapeHtml(refId)}</button>`).join('')}</div></div>`).join('');
    } else if (moduleId === 'seerah') {
        html = `<div class="text-xs text-emerald-400 font-semibold">Era Span: ${escapeHtml(state.seerahData.eraSpan)} • ${state.seerahData.milestones.length} Milestones</div>` + state.seerahData.milestones.map(m => `<div class="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-2"><div class="flex items-center justify-between text-[11px]"><span class="font-bold text-gold-400">Stop ${escapeHtml(m.stop)} • ${escapeHtml(m.date)}</span><span class="text-slate-400">${escapeHtml(m.location)}</span></div><h4 class="text-sm font-bold text-white">${escapeHtml(m.title)}</h4><p class="text-xs text-slate-300">${escapeHtml(m.summary)}</p>${renderRefCard(m.quranRef, m.hadithRef)}</div>`).join('');
    } else if (moduleId === 'anbiya') {
        html = `<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">${state.anbiyaData.heavens.map(st => `<div class="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5 space-y-1"><div class="flex items-center justify-between text-[11px]"><span class="font-bold text-amber-400">Heaven ${escapeHtml(st.level)}</span><span class="font-arabic text-base text-white" dir="rtl">${escapeHtml(st.arabic)}</span></div><div class="text-xs font-bold text-white">${escapeHtml(st.prophet)}</div><p class="text-xs text-slate-300">${escapeHtml(st.takeaway)}</p></div>`).join('')}</div>` + renderQuizHtml('anbiya', state.anbiyaData.quiz);
    } else if (moduleId === 'aqeedah') {
        html = state.aqeedahData.schools.map(sc => `<div class="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-1.5"><div class="flex items-center justify-between"><h4 class="text-sm font-bold text-white">${escapeHtml(sc.name)}</h4><span class="font-arabic text-base text-amber-300" dir="rtl">${escapeHtml(sc.arabic)}</span></div><p class="text-xs text-slate-300">${escapeHtml(sc.principle)}</p><div class="text-[11px] text-emerald-400">Terms: ${escapeHtml(sc.terms)}</div></div>`).join('') + renderQuizHtml('aqeedah', state.aqeedahData.quiz);
    } else if (moduleId === 'dalail') {
        html = state.dalailData.units.map(u => `<div class="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-1"><div class="flex items-center justify-between text-[11px]"><span class="font-bold text-gold-400">${escapeHtml(u.shortTitle)}</span><span class="font-arabic text-base text-slate-200" dir="rtl">${escapeHtml(u.arabicTitle)}</span></div><h4 class="text-sm font-bold text-white">${escapeHtml(u.title)}</h4><p class="text-xs text-slate-300">${escapeHtml(u.summary)}</p></div>`).join('') + renderQuizHtml('dalail', state.dalailData.quiz);
    } else if (moduleId === 'tamkeen') {
        html = state.tamkeenData.pillars.map(p => `<div class="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-1"><div class="text-[11px] font-bold text-emerald-400">${escapeHtml(p.badge)}</div><h4 class="text-sm font-bold text-white">${escapeHtml(p.title)}</h4><p class="text-xs text-slate-300">${escapeHtml(p.summary)}</p></div>`).join('') + `<div class="rounded-xl bg-slate-950/80 border border-slate-800 p-4 space-y-2"><div class="text-xs font-bold text-gold-400">Daily Stewardship Checklist</div>${state.tamkeenData.checklist.map(c => `<label class="flex items-start gap-2.5 text-xs text-slate-200 cursor-pointer"><input type="checkbox" ${state.tamkeenChecklist[c.id] ? 'checked' : ''} onchange="toggleTamkeenChecklist('${escapeHtml(c.id)}')" class="mt-0.5 accent-emerald-400"><span>${escapeHtml(c.text)}</span></label>`).join('')}</div>` + renderQuizHtml('tamkeen', state.tamkeenData.quiz);
    } else if (moduleId === 'science-origins' && state.scienceData.origins) {
        html = state.scienceData.origins.stages.map(s => `<div class="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-1"><div class="text-[11px] font-bold text-cyan-400">${escapeHtml(s.era)}</div><h4 class="text-sm font-bold text-white">${escapeHtml(s.title)}</h4><p class="text-xs text-slate-300">${escapeHtml(s.summary)}</p></div>`).join('');
    } else if (moduleId === 'science-astronomy' && state.scienceData.astronomy) {
        html = state.scienceData.astronomy.topics.map(t => `<div class="rounded-xl bg-slate-900/90 border border-slate-800 p-4 space-y-1"><h4 class="text-sm font-bold text-cyan-300">${escapeHtml(t.title)}</h4><p class="text-xs text-slate-300">${escapeHtml(t.summary)}</p></div>`).join('');
    } else {
        html = `<div class="rounded-xl bg-slate-900/90 border border-slate-800 p-4 text-xs text-slate-300 space-y-2"><div class="font-bold text-gold-400">Repository Status</div><p>Dataset path: <code class="text-emerald-300">${escapeHtml(mod.file)}</code></p>${state.failedFiles.length ? `<p class="text-amber-300">Unreachable files: ${escapeHtml(state.failedFiles.join(', '))}</p>` : ''}</div>`;
    }

    body.innerHTML = html;
    modal.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
}

function closeModal(id) {
    document.getElementById(id)?.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
}

function renderResearchRepositories() {
    const qList = document.getElementById('quran-preview-list');
    const qBadge = document.getElementById('quran-count-badge');
    if (qBadge) qBadge.textContent = `${state.quranMap.size} verses • ${state.hadithMap.size} hadith`;
    if (!qList) return;
    const qHtml = Array.from(state.quranMap.values()).map(v => `<div class="rounded-xl bg-slate-950/80 border border-slate-800 p-3.5 space-y-1.5"><div class="flex items-center justify-between text-[11px]"><span class="font-bold text-gold-400">${escapeHtml(v.surahName)} (${escapeHtml(v.surah)}:${escapeHtml(v.ayah)})</span><span class="text-slate-400"><code>${escapeHtml(v.id)}</code></span></div><p class="font-arabic text-xl text-white text-right leading-loose" dir="rtl">${escapeHtml(v.arabic)}</p><p class="text-xs text-slate-300 italic">"${escapeHtml(v.translation)}"</p></div>`).join('');
    const hHtml = Array.from(state.hadithMap.values()).map(h => `<div class="rounded-xl bg-slate-950/80 border border-emerald-500/20 p-3.5 space-y-1.5"><div class="flex items-center justify-between text-[11px]"><span class="font-bold text-emerald-400">${escapeHtml(h.collection)} #${escapeHtml(h.number)}</span><span class="text-slate-400"><code>${escapeHtml(h.id)}</code></span></div><p class="font-arabic text-lg text-white text-right leading-loose" dir="rtl">${escapeHtml(h.arabic)}</p><p class="text-xs text-slate-300">"${escapeHtml(h.translation)}"</p></div>`).join('');
    qList.innerHTML = qHtml + hHtml;
}

function switchView(viewKey) {
    if (!viewMeta[viewKey]) return;
    state.activeView = viewKey;
    Object.entries(viewMeta).forEach(([key, meta]) => {
        const sec = document.getElementById(meta.sectionId);
        const tab = document.getElementById(meta.tabId);
        const isActive = key === viewKey;
        if (sec) sec.classList.toggle('hidden', !isActive);
        if (tab) tab.className = `px-2.5 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors ${isActive ? meta.activeCls : meta.inactiveCls}`;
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
