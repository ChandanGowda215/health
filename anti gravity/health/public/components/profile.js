/* ==========================================================================
   👤 Component: User Profile & Health History (ES6 Module)
   ========================================================================== */

import { t, translateDOM } from '../app.js';

export function renderProfile(container, state) {
    const isEn = state.language === 'en';
    const profile = state.userProfile;

    // HTML Structure
    container.innerHTML = `
        <div class="view-header fade-in-up">
            <h2 data-en="Personal Health Profile" data-kn="ವೈಯಕ್ತಿಕ ಆರೋಗ್ಯ ಪ್ರೊಫೈಲ್">Personal Health Profile</h2>
            <p data-en="Manage your health records, allergies, and review your symptom checker consultation history."
               data-kn="ನಿಮ್ಮ ಆರೋಗ್ಯ ದಾಖಲೆಗಳು, ಅಲರ್ಜಿಗಳನ್ನು ನಿರ್ವಹಿಸಿ ಮತ್ತು ಹಿಂದಿನ ಸಮಾಲೋಚನೆ ಇತಿಹಾಸವನ್ನು ಪರಿಶೀಲಿಸಿ.">
               Manage your health records, allergies, and review your symptom checker consultation history.
            </p>
        </div>

        <div class="profile-layout fade-in-up">
            <!-- Left Side: Profile Form -->
            <div class="glass-card">
                <h3 style="font-family: var(--font-heading); color: var(--color-navy); margin-bottom: 20px; display:flex; align-items:center; gap:8px;">
                    <i data-lucide="shield-check" style="color:var(--color-sky);"></i>
                    <span data-en="Secure Health Demographics" data-kn="ಸುರಕ್ಷಿತ ಪ್ರೊಫೈಲ್ ಮಾಹಿತಿ">Secure Health Demographics</span>
                </h3>
                
                <form id="profile-form" onsubmit="event.preventDefault();">
                    <div class="form-group">
                        <label class="form-label" for="profile-name" data-en="Full Name" data-kn="ಪೂರ್ಣ ಹೆಸರು">Full Name</label>
                        <input type="text" id="profile-name" class="form-input" value="${profile.name || ''}" required>
                    </div>

                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
                        <div class="form-group">
                            <label class="form-label" for="profile-age" data-en="Age" data-kn="ವಯಸ್ಸು">Age</label>
                            <input type="number" id="profile-age" class="form-input" value="${profile.age || ''}" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="profile-blood" data-en="Blood Group" data-kn="ರಕ್ತದ ಗುಂಪು">Blood Group</label>
                            <input type="text" id="profile-blood" class="form-input" value="${profile.blood_group || ''}">
                        </div>
                    </div>

                    <div class="form-group">
                        <label class="form-label" for="profile-allergies" data-en="Known Allergies (Food / Drug)" data-kn="ತಿಳಿದಿರುವ ಅಲರ್ಜಿಗಳು (ಆಹಾರ / ಔಷಧಿ)">Known Allergies (Food / Drug)</label>
                        <input type="text" id="profile-allergies" class="form-input" value="${profile.allergies || ''}" 
                               data-en="e.g. Peanuts, Penicillin, Dust allergy..." 
                               data-kn="ಉದಾ: ಕಡಲೆಕಾಯಿ, ಪೆನಿಸಿಲಿನ್, ಧೂಳಿನ ಅಲರ್ಜಿ...">
                    </div>

                    <div class="form-group">
                        <label class="form-label" for="profile-history" data-en="Chronic Medical History" data-kn="ದೀರ್ಘಕಾಲದ ವೈದ್ಯಕೀಯ ಇತಿಹಾಸ">Chronic Medical History</label>
                        <textarea id="profile-history" class="form-input" rows="3" style="resize:vertical;">${profile.medical_history || ''}</textarea>
                    </div>

                    <div style="margin-top: 24px;">
                        <button type="submit" class="btn btn-primary" id="btn-save-profile" style="width:100%; height:48px;">
                            <i data-lucide="save"></i>
                            <span data-en="Save Profile Information" data-kn="ಪ್ರೊಫೈಲ್ ಮಾಹಿತಿ ಉಳಿಸಿ">Save Profile Information</span>
                        </button>
                    </div>
                </form>
            </div>

            <!-- Right Side: Consultation History -->
            <div class="glass-card">
                <h3 style="font-family: var(--font-heading); color: var(--color-navy); margin-bottom: 20px; display:flex; align-items:center; gap:8px;">
                    <i data-lucide="history" style="color:var(--color-sky);"></i>
                    <span data-en="Symptom Checker Consultation History" data-kn="ಸಮಾಲೋಚನೆ ಇತಿಹಾಸ">Symptom Checker Consultation History</span>
                </h3>

                <div id="consultation-history-list" style="max-height: 420px; overflow-y: auto; padding-right: 4px;">
                    <!-- Past consults inject dynamically -->
                </div>
            </div>
        </div>
    `;

    const historyList = document.getElementById('consultation-history-list');
    renderConsultationHistory(historyList, state);

    // Save Profile Listener
    const saveBtn = document.getElementById('btn-save-profile');
    const form = document.getElementById('profile-form');
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        saveBtn.disabled = true;
        const origText = saveBtn.innerHTML;
        saveBtn.innerHTML = `<div class="spinner-small" style="display:inline-block; vertical-align:middle; margin-right:8px;"></div> ${t('saving')}`;

        // Extract input fields
        state.userProfile.name = document.getElementById('profile-name').value.trim();
        state.userProfile.age = parseInt(document.getElementById('profile-age').value.trim(), 10);
        state.userProfile.blood_group = document.getElementById('profile-blood').value.trim();
        state.userProfile.allergies = document.getElementById('profile-allergies').value.trim();
        state.userProfile.medical_history = document.getElementById('profile-history').value.trim();

        try {
            const res = await fetch('/api/profile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(state.userProfile)
            });
            if (res.ok) {
                alert(isEn ? "Profile details saved securely!" : "ಪ್ರೊಫೈಲ್ ವಿವರಗಳನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಉಳಿಸಲಾಗಿದೆ!");
            }
        } catch (error) {
            console.error("Failed to save profile:", error);
            alert("Error connecting to server. Please try again.");
        } finally {
            saveBtn.disabled = false;
            saveBtn.innerHTML = origText;
            if (window.lucide) window.lucide.createIcons();
            translateDOM();
        }
    });

    if (window.lucide) window.lucide.createIcons();
    translateDOM();
}

function renderConsultationHistory(container, state) {
    const isEn = state.language === 'en';
    const consults = state.userProfile.past_consultations || [];

    if (consults.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 40px 10px; color: var(--color-text-muted);">
                <i data-lucide="folder-open" style="width: 32px; height:32px; color: var(--color-text-muted); margin-bottom: 8px; margin: 0 auto 8px auto;"></i>
                <p data-en="No past consultations found yet. Check symptoms to generate logs."
                   data-kn="ಯಾವುದೇ ಹಿಂದಿನ ಸಮಾಲೋಚನೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ. ಲಾಗ್ ರಚಿಸಲು ಲಕ್ಷಣಗಳನ್ನು ಪರೀಕ್ಷಿಸಿ.">
                   No past consultations found yet. Check symptoms to generate logs.
                </p>
            </div>
        `;
        if (window.lucide) window.lucide.createIcons();
        translateDOM();
        return;
    }

    container.innerHTML = '';

    consults.forEach(c => {
        const item = document.createElement('div');
        item.className = 'consultation-item';
        item.innerHTML = `
            <div class="consultation-details">
                <h4>${isEn ? c.disease_name : c.disease_name_kn}</h4>
                <p style="font-size: 0.8rem; color: var(--color-text-muted); margin-top: 2px;">
                    <strong>${isEn ? 'Symptoms:' : 'ಲಕ್ಷಣಗಳು:'}</strong> 
                    "${c.symptoms.length > 50 ? c.symptoms.substring(0, 50) + '...' : c.symptoms}"
                </p>
            </div>
            <div style="text-align:right;">
                <span class="consultation-date">${c.date}</span>
                <span class="badge" style="background-color:var(--color-sky-light); color:var(--color-navy); display:block; margin-top:4px; font-size:0.65rem;">
                    ${c.confidence}% Match
                </span>
            </div>
        `;
        container.appendChild(item);
    });

    if (window.lucide) window.lucide.createIcons();
}
