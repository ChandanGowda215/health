/* ==========================================================================
   💬 Component: AI Symptom Checker Chat UI (ES6 Module)
   ========================================================================== */

import { t, translateDOM, switchTab } from '../app.js';

// --- Comprehensive symptom list with categories ---
const SYMPTOM_GROUPS = [
    {
        label: "General / Fever",
        icon: "thermometer",
        symptoms: [
            { value: "fever",              en: "Fever",                 kn: "ಜ್ವರ" },
            { value: "high fever",         en: "High Fever",            kn: "ಅಧಿಕ ಜ್ವರ" },
            { value: "chills",             en: "Chills / Shivering",    kn: "ಶೀತ/ಚಳಿ" },
            { value: "night sweats",       en: "Night Sweats",          kn: "ರಾತ್ರಿ ಬೆವರು" },
            { value: "fatigue",            en: "Fatigue / Weakness",    kn: "ದಣಿವು" },
            { value: "body ache",          en: "Body Ache",             kn: "ದೇಹ ನೋವು" },
            { value: "weight loss",        en: "Weight Loss",           kn: "ತೂಕ ಇಳಿತ" },
            { value: "loss of appetite",   en: "Loss of Appetite",      kn: "ಹಸಿವಿಲ್ಲ" },
        ]
    },
    {
        label: "Head & Neurological",
        icon: "brain",
        symptoms: [
            { value: "headache",           en: "Headache",              kn: "ತಲೆನೋವು" },
            { value: "severe headache",    en: "Severe Headache",       kn: "ತೀವ್ರ ತಲೆನೋವು" },
            { value: "dizziness",          en: "Dizziness",             kn: "ತಲೆ ತಿರುಗುವಿಕೆ" },
            { value: "confusion",          en: "Confusion",             kn: "ಗೊಂದಲ" },
            { value: "memory loss",        en: "Memory Loss",           kn: "ಸ್ಮರಣ ಶಕ್ತಿ ಕಡಿಮೆ" },
            { value: "seizures",           en: "Seizures",              kn: "ಅಪಸ್ಮಾರ" },
            { value: "blurred vision",     en: "Blurred Vision",        kn: "ದೃಷ್ಟಿ ಮಸುಕು" },
        ]
    },
    {
        label: "Respiratory",
        icon: "wind",
        symptoms: [
            { value: "cough",              en: "Cough",                 kn: "ಕೆಮ್ಮು" },
            { value: "dry cough",          en: "Dry Cough",             kn: "ಒಣ ಕೆಮ್ಮು" },
            { value: "sore throat",        en: "Sore Throat",           kn: "ಗಂಟಲು ನೋವು" },
            { value: "runny nose",         en: "Runny Nose",            kn: "ಮೂಗು ಸೋರುವಿಕೆ" },
            { value: "nasal congestion",   en: "Nasal Congestion",      kn: "ಮೂಗು ಮುಚ್ಚಿಕೆ" },
            { value: "breathing difficulty", en: "Shortness of Breath", kn: "ಉಸಿರಾಟ ತೊಂದರೆ" },
            { value: "wheezing",           en: "Wheezing",              kn: "ಉಸಿರಿನ ಶಬ್ದ" },
            { value: "loss of smell",      en: "Loss of Smell",         kn: "ವಾಸನೆ ಇಲ್ಲ" },
            { value: "loss of taste",      en: "Loss of Taste",         kn: "ರುಚಿ ಇಲ್ಲ" },
        ]
    },
    {
        label: "Digestive / Stomach",
        icon: "activity",
        symptoms: [
            { value: "nausea",             en: "Nausea",                kn: "ವಾಕರಿಕೆ" },
            { value: "vomiting",           en: "Vomiting",              kn: "ವಾಂತಿ" },
            { value: "diarrhea",           en: "Diarrhea",              kn: "ಭೇದಿ" },
            { value: "stomach pain",       en: "Stomach Pain",          kn: "ಹೊಟ್ಟೆ ನೋವು" },
            { value: "bloating",           en: "Bloating",              kn: "ಹೊಟ್ಟೆ ಉಬ್ಬರ" },
            { value: "heartburn",          en: "Heartburn / Acidity",   kn: "ಎದೆ ಉರಿ" },
            { value: "constipation",       en: "Constipation",          kn: "ಮಲಬದ್ಧತೆ" },
            { value: "blood in stool",     en: "Blood in Stool",        kn: "ಮಲದಲ್ಲಿ ರಕ್ತ" },
            { value: "jaundice",           en: "Jaundice / Yellow Eyes", kn: "ಕಾಮಾಲೆ" },
        ]
    },
    {
        label: "Skin & Musculoskeletal",
        icon: "zap",
        symptoms: [
            { value: "rash",               en: "Skin Rash",             kn: "ಚರ್ಮದ ದದ್ದು" },
            { value: "itching",            en: "Itching / Hives",       kn: "ತುರಿಕೆ" },
            { value: "joint pain",         en: "Joint Pain",            kn: "ಕೀಲು ನೋವು" },
            { value: "muscle pain",        en: "Muscle Pain",           kn: "ಸ್ನಾಯು ನೋವು" },
            { value: "back pain",          en: "Back Pain",             kn: "ಬೆನ್ನು ನೋವು" },
            { value: "swollen joints",     en: "Swollen Joints",        kn: "ಊದಿದ ಕೀಲುಗಳು" },
            { value: "pale skin",          en: "Pale / Yellow Skin",    kn: "ಬಿಳಿ ಚರ್ಮ" },
        ]
    },
    {
        label: "Heart & Urinary",
        icon: "heart",
        symptoms: [
            { value: "chest pain",         en: "Chest Pain",            kn: "ಎದೆ ನೋವು" },
            { value: "palpitations",       en: "Heart Palpitations",    kn: "ಎದೆ ಬಡಿತ" },
            { value: "frequent urination", en: "Frequent Urination",    kn: "ಆಗಾಗ ಮೂತ್ರ" },
            { value: "thirst",             en: "Extreme Thirst",        kn: "ಅತಿ ಬಾಯಾರಿಕೆ" },
            { value: "burning urination",  en: "Burning on Urination",  kn: "ಮೂತ್ರ ಉರಿ" },
            { value: "swelling",           en: "Swelling / Edema",      kn: "ಊತ" },
            { value: "slow healing",       en: "Slow Wound Healing",    kn: "ಗಾಯ ಮಾಯದಿರುವಿಕೆ" },
        ]
    },
];

export function renderSymptoms(container, state) {
    const isEn = state.language === 'en';
    
    // Build checklist groups HTML
    let checklistGroupsHTML = '';
    SYMPTOM_GROUPS.forEach(group => {
        checklistGroupsHTML += `
            <div class="symptom-group">
                <div class="symptom-group-header">
                    <i data-lucide="${group.icon}" style="width:15px;height:15px;"></i>
                    <span>${group.label}</span>
                </div>
                <div class="symptom-group-items">
                    ${group.symptoms.map(s => `
                        <label class="symptom-checkbox-label">
                            <input type="checkbox" class="symptom-checkbox" value="${s.value}">
                            <span data-en="${s.en}" data-kn="${s.kn}">${s.en}</span>
                        </label>
                    `).join('')}
                </div>
            </div>
        `;
    });
    
    // HTML Layout
    container.innerHTML = `
        <div class="view-header fade-in-up">
            <h2 data-en="AI Symptom Checker" data-kn="ಎಐ ಲಕ್ಷಣ ಪರೀಕ್ಷಕ">AI Symptom Checker</h2>
            <p data-en="Describe your symptoms or select from the checklist. Our engine matches against 60+ diseases and shows multiple possible conditions." 
               data-kn="ನಿಮ್ಮ ಲಕ್ಷಣಗಳನ್ನು ವಿವರಿಸಿ ಅಥವಾ ಪಟ್ಟಿಯಿಂದ ಆರಿಸಿ. ನಮ್ಮ ಇಂಜಿನ್ 60+ ಕಾಯಿಲೆಗಳೊಂದಿಗೆ ಹೋಲಿಸುತ್ತದೆ.">
               Describe your symptoms or select from the checklist. Our engine matches against 60+ diseases and shows multiple possible conditions.
            </p>
        </div>

        <div class="chat-layout fade-in-up">
            <!-- Sidebar: Checklist + Quick Tests -->
            <div class="chat-sidebar">
                <!-- Quick Test Chips -->
                <div class="glass-card" style="margin-bottom: 12px;">
                    <h3 style="font-family: var(--font-heading); color: var(--color-navy); font-size: 1rem; margin-bottom: 8px;" 
                        data-en="Quick Symptom Tests" data-kn="ತ್ವರಿತ ಲಕ್ಷಣ ಪರೀಕ್ಷೆಗಳು">
                        Quick Symptom Tests
                    </h3>
                    <div class="symptom-tag-container">
                        <span class="symptom-chip quick-symptom-tag" data-symptoms="I have sudden high fever, skin rash, severe joint pain, muscle pain, headache and chills. Platelets dropping.">
                            <i data-lucide="tag"></i> Dengue (Fever & Joint Pain)
                        </span>
                        <span class="symptom-chip quick-symptom-tag" data-symptoms="Suffering from severe heartburn, acid burps, bloating, chest pain and stomach pain after eating.">
                            <i data-lucide="tag"></i> Acid Reflux (Heartburn)
                        </span>
                        <span class="symptom-chip quick-symptom-tag" data-symptoms="I have a continuous dry cough, loss of taste, loss of smell, breathing difficulty and fatigue.">
                            <i data-lucide="tag"></i> Covid-19 (Dry Cough)
                        </span>
                        <span class="symptom-chip quick-symptom-tag" data-symptoms="I have extreme thirst, frequent urination at night, slow wound healing, fatigue and blurred vision.">
                            <i data-lucide="tag"></i> Diabetes (Thirst & Urination)
                        </span>
                        <span class="symptom-chip quick-symptom-tag" data-symptoms="I have wheezing, shortness of breath, chest pain and coughing especially at night.">
                            <i data-lucide="tag"></i> Asthma (Wheezing)
                        </span>
                        <span class="symptom-chip quick-symptom-tag" data-symptoms="High fever, chills, sweating, headache, muscle pain and vomiting after mosquito bite.">
                            <i data-lucide="tag"></i> Malaria (Chills & Fever)
                        </span>
                        <span class="symptom-chip quick-symptom-tag" data-symptoms="Jaundice, yellow eyes, dark urine, loss of appetite, nausea, fatigue and stomach pain.">
                            <i data-lucide="tag"></i> Hepatitis (Jaundice)
                        </span>
                        <span class="symptom-chip quick-symptom-tag" data-symptoms="Severe chest pain, palpitations, shortness of breath, sweating and dizziness.">
                            <i data-lucide="tag"></i> Heart Attack (Chest Pain)
                        </span>
                    </div>
                </div>

                <!-- Interactive Symptom Checklist -->
                <div class="glass-card">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                        <h3 style="font-family: var(--font-heading); color: var(--color-navy); font-size: 1rem;" 
                            data-en="Symptom Checklist (40+ symptoms)" data-kn="ಲಕ್ಷಣಗಳ ಪಟ್ಟಿ">
                            Symptom Checklist
                        </h3>
                        <button id="btn-clear-checklist" style="font-size:0.7rem; background:none; border:1px solid var(--color-border); border-radius:6px; padding:3px 8px; cursor:pointer; color:var(--color-text-muted);">
                            Clear All
                        </button>
                    </div>

                    <div id="symptom-checklist-groups">
                        ${checklistGroupsHTML}
                    </div>

                    <div style="margin-top: 12px; padding-top:10px; border-top:1px solid var(--color-border);">
                        <div id="selected-count-bar" style="font-size:0.78rem; color:var(--color-sky-hover); font-weight:600; margin-bottom:8px; min-height:18px;"></div>
                        <button class="btn btn-primary" id="btn-diagnose-checklist" style="width:100%; height:42px; padding:0;">
                            <i data-lucide="activity" style="width:16px; height:16px; display:inline-block; vertical-align:middle; margin-right:4px;"></i>
                            <span data-en="Analyze & Find Diseases" data-kn="ಲಕ್ಷಣಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಿ">Analyze & Find Diseases</span>
                        </button>
                    </div>
                </div>

                <!-- Bangalore clinical disclaimer -->
                <div class="glass-card" style="background-color: var(--color-sky-light); border-color: rgba(91,184,245,0.4); margin-top: 12px;">
                    <h4 style="font-family: var(--font-heading); color: var(--color-navy); font-size: 0.9rem; margin-bottom: 6px; display:flex; align-items:center; gap:6px;">
                        <i data-lucide="shield-check" style="color:var(--color-navy); width:18px; height:18px;"></i>
                        <span>Bangalore Clinical Database</span>
                    </h4>
                    <p style="font-size: 0.75rem; color: var(--color-navy-dark); line-height: 1.45;">
                        Our engine handles local tropical conditions (Dengue, Malaria, Typhoid) accurately, factoring in seasonal monsoons in Bangalore. Results show <strong>top 5 matches</strong> with confidence scores.
                    </p>
                </div>
            </div>

            <!-- Chat Interface Box -->
            <div class="chat-box">
                <!-- Message Thread -->
                <div class="chat-messages" id="chat-thread">
                    <!-- Default greeting message -->
                    <div class="message message-ai">
                        <p>
                            Hello <strong>${state.userProfile.name}</strong>, I am your MediGuide Bangalore Health Companion. 👋
                            <br><br>
                            Describe your symptoms below or use the <strong>Symptom Checklist</strong> on the left to select from <strong>40+ symptoms</strong>. I will match them against <strong>60+ diseases</strong> and show you the top possible conditions with confidence scores.
                            <br><br>
                            <em style="font-size:0.85rem; color:var(--color-text-muted);">⚠️ This is for educational purposes only. Always consult a qualified doctor for medical advice.</em>
                        </p>
                    </div>
                </div>

                <!-- Chat Input bar -->
                <div class="chat-input-bar no-print">
                    <input type="text" id="chat-message-input" autocomplete="off"
                           data-en="Describe your symptoms (e.g. I have fever, chills and joint pain)..." 
                           data-kn="ನಿಮ್ಮ ಲಕ್ಷಣಗಳನ್ನು ಇಲ್ಲಿ ಬರೆಯಿರಿ..."
                           placeholder="Describe your symptoms (e.g. I have fever, chills and joint pain)...">
                    <button class="btn btn-primary" id="btn-chat-send" style="padding: 10px 16px;">
                        <i data-lucide="send" style="width: 16px; height: 16px;"></i>
                    </button>
                </div>
            </div>
        </div>

        <style>
            /* Symptom group styles */
            .symptom-group { margin-bottom: 10px; }
            .symptom-group-header {
                display: flex; align-items: center; gap: 6px;
                font-size: 0.72rem; font-weight: 700; text-transform: uppercase;
                letter-spacing: 0.04em; color: var(--color-navy);
                padding: 5px 0 4px; border-bottom: 1px solid var(--color-border);
                margin-bottom: 6px;
            }
            .symptom-group-items {
                display: grid; grid-template-columns: 1fr 1fr; gap: 4px 8px;
            }
            .symptom-checkbox-label {
                font-size: 0.78rem; font-weight: 550;
                display: flex; align-items: center; gap: 5px;
                cursor: pointer; color: var(--color-navy-dark);
                padding: 2px 4px; border-radius: 4px; transition: background 0.15s;
            }
            .symptom-checkbox-label:hover { background: var(--color-sky-light); }
            .symptom-checkbox-label input[type="checkbox"] {
                accent-color: var(--color-navy); width: 13px; height: 13px; flex-shrink: 0;
            }
            .symptom-checkbox-label input:checked ~ span { color: var(--color-navy); font-weight: 700; }

            /* Multi-disease result card */
            .disease-results-wrapper {
                background: linear-gradient(135deg, rgba(30,58,95,0.04), rgba(91,184,245,0.06));
                border: 1px solid var(--color-border);
                border-radius: 14px; padding: 16px; margin: 4px 0;
            }
            .disease-results-title {
                font-size: 0.78rem; font-weight: 700; color: var(--color-sky-hover);
                text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 12px;
                display: flex; align-items: center; gap: 6px;
            }
            .disease-result-item {
                background: white; border-radius: 10px; padding: 12px 14px;
                margin-bottom: 8px; border: 1px solid var(--color-border);
                cursor: pointer; transition: all 0.2s; position: relative;
            }
            .disease-result-item:hover { transform: translateY(-2px); box-shadow: 0 4px 16px rgba(30,58,95,0.12); border-color: var(--color-sky-hover); }
            .disease-result-item.rank-1 { border-left: 4px solid #1e3a5f; }
            .disease-result-item.rank-2 { border-left: 4px solid #5bb8f5; }
            .disease-result-item.rank-3 { border-left: 4px solid #7ecef8; }
            .disease-result-item.rank-4 { border-left: 4px solid #a8defa; }
            .disease-result-item.rank-5 { border-left: 4px solid #cceeff; }
            .result-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
            .result-name { font-family: var(--font-heading); font-size: 1rem; font-weight: 800; color: var(--color-navy); }
            .result-name-sub { font-size: 0.75rem; color: var(--color-text-muted); margin-top: 1px; }
            .confidence-badge {
                flex-shrink: 0; background: var(--color-navy); color: white;
                font-size: 0.78rem; font-weight: 800; padding: 4px 10px;
                border-radius: 20px; white-space: nowrap;
            }
            .confidence-badge.high { background: #1e3a5f; }
            .confidence-badge.medium { background: #2e6dad; }
            .confidence-badge.low { background: #5a8fbf; }
            .match-keywords {
                margin-top: 7px; display: flex; flex-wrap: wrap; gap: 4px;
            }
            .match-kw-chip {
                background: var(--color-sky-light); color: var(--color-navy);
                font-size: 0.68rem; font-weight: 600; padding: 2px 7px;
                border-radius: 10px; border: 1px solid rgba(91,184,245,0.4);
            }
            .result-action-row { margin-top: 8px; display: flex; gap: 8px; }
            .btn-result-details {
                font-size: 0.75rem; padding: 5px 12px; border-radius: 8px;
                border: 1px solid var(--color-navy); background: none;
                color: var(--color-navy); cursor: pointer; font-weight: 600;
                transition: all 0.15s;
            }
            .btn-result-details:hover { background: var(--color-navy); color: white; }
            .btn-result-medicines {
                font-size: 0.75rem; padding: 5px 12px; border-radius: 8px;
                border: none; background: var(--color-navy); color: white;
                cursor: pointer; font-weight: 600; display: flex; align-items: center; gap: 5px;
                transition: background 0.15s;
            }
            .btn-result-medicines:hover { background: var(--color-sky-hover); }
            .result-description { font-size: 0.82rem; color: var(--color-text-muted); margin-top: 6px; line-height: 1.4; display: none; }
            .result-description.expanded { display: block; }
            .confidence-bar-wrap { margin-top: 5px; }
            .confidence-bar-bg { background: #e8edf2; border-radius: 4px; height: 5px; overflow: hidden; }
            .confidence-bar-fill { height: 100%; border-radius: 4px; background: linear-gradient(90deg, #5bb8f5, #1e3a5f); transition: width 0.6s ease; }
        </style>
    `;

    const chatThread = document.getElementById('chat-thread');
    const msgInput = document.getElementById('chat-message-input');
    const sendBtn = document.getElementById('btn-chat-send');

    // --- Checkbox counter ---
    const updateSelectedCount = () => {
        const n = document.querySelectorAll('.symptom-checkbox:checked').length;
        const bar = document.getElementById('selected-count-bar');
        if (bar) bar.textContent = n > 0 ? `✔ ${n} symptom${n>1?'s':''} selected` : '';
    };
    document.getElementById('symptom-checklist-groups').addEventListener('change', updateSelectedCount);

    // Clear all button
    document.getElementById('btn-clear-checklist').addEventListener('click', () => {
        document.querySelectorAll('.symptom-checkbox').forEach(cb => cb.checked = false);
        updateSelectedCount();
    });

    // Send Message Logic
    const sendMessage = async (customText = null) => {
        const text = customText || msgInput.value.trim();
        if (!text) return;

        if (!customText) {
            msgInput.value = '';
        }

        // 1. Append User Message
        appendMessage('user', text);
        scrollChat();

        // 2. Typing indicator
        const typingEl = appendMessage('ai', `
            <div style="display:flex; align-items:center; gap:8px;">
                <div class="spinner-small"></div>
                <span>Analyzing symptoms against 60+ diseases...</span>
            </div>
        `);
        scrollChat();

        // 3. Query Backend Diagnosis API
        try {
            const res = await fetch('/api/diagnose', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ symptoms: text, top_n: 5 })
            });

            typingEl.remove();

            if (res.ok) {
                const diagnoses = await res.json();
                
                if (diagnoses && diagnoses.length > 0) {
                    renderMultiDiagnosisCard(diagnoses, state);
                    // Log top match to history
                    logConsultationToHistory(diagnoses[0], state, text);
                } else {
                    appendMessage('ai', `
                        <span>🔍 I couldn't find a strong match for those symptoms. Try adding more details — for example, mention if you have fever, chills, pain location, or how long you've had symptoms.</span>
                    `);
                }
            } else {
                appendMessage('ai', "Sorry, I'm having a connection issue. Please try again.");
            }
        } catch (e) {
            console.error("Diagnosis request failed:", e);
            typingEl.remove();
            appendMessage('ai', "Sorry, I'm facing a connection issue. Please try again.");
        }

        scrollChat();
        if (window.lucide) window.lucide.createIcons();
    };

    // Listeners
    sendBtn.addEventListener('click', () => sendMessage());
    msgInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });

    // Quick test chips
    document.querySelectorAll('.quick-symptom-tag').forEach(tag => {
        tag.addEventListener('click', () => {
            sendMessage(tag.getAttribute('data-symptoms'));
        });
    });

    // Checklist Diagnose Button
    document.getElementById('btn-diagnose-checklist').addEventListener('click', () => {
        const checked = document.querySelectorAll('.symptom-checkbox:checked');
        if (checked.length === 0) {
            alert('Please select at least one symptom from the checklist!');
            return;
        }
        const selectedSymptoms = Array.from(checked).map(cb => {
            const span = cb.parentElement.querySelector('span[data-en]');
            return span ? span.getAttribute('data-en') : cb.value;
        }).join(', ');
        
        sendMessage(`I am experiencing: ${selectedSymptoms}.`);
        checked.forEach(cb => cb.checked = false);
        updateSelectedCount();
    });

    if (window.lucide) window.lucide.createIcons();
    translateDOM();
}

function appendMessage(sender, html) {
    const chatThread = document.getElementById('chat-thread');
    const msgDiv = document.createElement('div');
    msgDiv.className = `message message-${sender}`;
    msgDiv.innerHTML = typeof html === 'string' ? `<p>${html}</p>` : html;
    chatThread.appendChild(msgDiv);
    return msgDiv;
}

function scrollChat() {
    const chatThread = document.getElementById('chat-thread');
    if (chatThread) chatThread.scrollTop = chatThread.scrollHeight;
}

// ─── Render Multiple Disease Results ─────────────────────────────────────────
function renderMultiDiagnosisCard(diagnoses, state) {
    const isEn = state.language === 'en';
    const chatThread = document.getElementById('chat-thread');

    const wrapper = document.createElement('div');
    wrapper.className = 'message-ai-diagnose-card';

    const resultsHTML = diagnoses.map((diag, idx) => {
        const d = diag.disease;
        const rank = idx + 1;
        const pct = diag.match_percentage;
        const confClass = pct >= 70 ? 'high' : pct >= 45 ? 'medium' : 'low';
        const confLabel = pct >= 70 ? '🔴 High Match' : pct >= 45 ? '🟡 Likely' : '🔵 Possible';
        const kwChips = (diag.matched_keywords || []).slice(0, 6).map(kw =>
            `<span class="match-kw-chip">${kw}</span>`
        ).join('');
        const name = isEn ? d.name : d.name_kn;
        const desc = isEn ? d.description : (d.description_kn || d.description);

        return `
            <div class="disease-result-item rank-${rank}" data-disease-id="${d.id}">
                <div class="result-row">
                    <div>
                        <div style="font-size:0.65rem; color:var(--color-text-muted); font-weight:700; text-transform:uppercase; margin-bottom:2px;">
                            #${rank} ${confLabel}
                        </div>
                        <div class="result-name">${name}</div>
                        ${d.name_kn && isEn ? `<div class="result-name-sub">${d.name_kn}</div>` : ''}
                    </div>
                    <div class="confidence-badge ${confClass}">${pct}%</div>
                </div>

                <div class="confidence-bar-wrap">
                    <div class="confidence-bar-bg">
                        <div class="confidence-bar-fill" style="width: ${pct}%;"></div>
                    </div>
                </div>

                ${kwChips ? `<div class="match-keywords">${kwChips}</div>` : ''}

                <div class="result-description" id="desc-${d.id}-${rank}">
                    <p style="margin:0;">${desc}</p>
                    ${d.precautions ? `
                        <div style="margin-top:8px;">
                            <strong style="font-size:0.78rem; color:var(--color-navy-dark);">Precautions:</strong>
                            <ul style="margin:4px 0 0 14px; padding:0; font-size:0.78rem; color:var(--color-text-muted);">
                                ${d.precautions.split(',').slice(0,4).map(p=>`<li>${p.trim()}</li>`).join('')}
                            </ul>
                        </div>
                    ` : ''}
                </div>

                <div class="result-action-row">
                    <button class="btn-result-details" data-target="desc-${d.id}-${rank}">
                        ▼ Details
                    </button>
                    <button class="btn-result-medicines" data-disease-idx="${idx}">
                        <i data-lucide="pill" style="width:12px;height:12px;"></i> Medicines & Hospitals
                    </button>
                </div>
            </div>
        `;
    }).join('');

    wrapper.innerHTML = `
        <div class="disease-results-wrapper">
            <div class="disease-results-title">
                <i data-lucide="stethoscope" style="width:16px;height:16px;"></i>
                Found ${diagnoses.length} Possible Condition${diagnoses.length > 1 ? 's' : ''}
            </div>
            ${resultsHTML}
            <p style="font-size:0.7rem; color:var(--color-text-muted); margin-top:8px; text-align:center;">
                ⚠️ Educational only. Consult a licensed doctor for medical advice.
            </p>
        </div>
    `;

    chatThread.appendChild(wrapper);

    // Wire up detail toggles
    wrapper.querySelectorAll('.btn-result-details').forEach(btn => {
        btn.addEventListener('click', () => {
            const target = document.getElementById(btn.dataset.target);
            if (!target) return;
            target.classList.toggle('expanded');
            btn.textContent = target.classList.contains('expanded') ? '▲ Hide' : '▼ Details';
        });
    });

    // Wire up medicines buttons
    wrapper.querySelectorAll('.btn-result-medicines').forEach(btn => {
        btn.addEventListener('click', () => {
            const idx = parseInt(btn.dataset.diseaseIdx);
            state.diagnosedDisease = diagnoses[idx];
            switchTab('medicines');
        });
    });

    scrollChat();
    if (window.lucide) window.lucide.createIcons();
}

// Logs consultation to user profile history
async function logConsultationToHistory(diag, state, symptomsText) {
    const consultation = {
        disease_name: diag.disease.name,
        disease_name_kn: diag.disease.name_kn,
        date: new Date().toLocaleDateString(),
        symptoms: symptomsText,
        confidence: diag.match_percentage
    };

    if (!state.userProfile.past_consultations) {
        state.userProfile.past_consultations = [];
    }
    state.userProfile.past_consultations.unshift(consultation);

    try {
        await fetch('/api/profile', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(state.userProfile)
        });
    } catch (e) {
        console.warn("Failed to save consultation history:", e);
    }
}
