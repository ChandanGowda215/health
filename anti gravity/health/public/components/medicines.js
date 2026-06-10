/* ==========================================================================
   💊 Component: Medicine Suggestion & Price Comparison (ES6 Module)
   ========================================================================== */

import { t, translateDOM } from '../app.js';

export function renderMedicines(container, state) {
    const isEn = state.language === 'en';
    
    // HTML Layout Shell
    container.innerHTML = `
        <div class="view-header fade-in-up">
            <h2 data-en="Medicine Prices & Price Comparison" data-kn="ಔಷಧಿ ಬೆಲೆಗಳು ಮತ್ತು ಬೆಲೆ ಹೋಲಿಕೆ">Medicine Prices & Price Comparison</h2>
            <p data-en="Compare live prices of branded medicines vs generic alternatives across Bangalore platforms and local medical shops."
               data-kn="ಬೆಂಗಳೂರಿನ ವಿವಿಧ ಆನ್‌ಲೈನ್ ಪ್ಲಾಟ್‌ಫಾರ್ಮ್‌ಗಳು ಮತ್ತು ಸ್ಥಳೀಯ ಮೆಡಿಕಲ್ ಶಾಪ್‌ಗಳಲ್ಲಿ ಬ್ರಾಂಡೆಡ್ ಮತ್ತು ಜೆನೆರಿಕ್ ಔಷಧಿಗಳ ಬೆಲೆಗಳನ್ನು ಹೋಲಿಸಿ.">
               Compare live prices of branded medicines vs generic alternatives across Bangalore platforms and local medical shops.
            </p>
        </div>

        <!-- Search Bar -->
        <div class="glass-card fade-in-up no-print" style="margin-bottom: 24px;">
            <div class="med-search-header">
                <div style="flex:1; position:relative;">
                    <input type="text" id="medicine-search-input" class="form-input" style="padding-left:40px; height:48px;"
                           data-en="Search for a medicine (e.g. Paracetamol, Dolo, Azithral, Glycomet)..."
                           data-kn="ಔಷಧಿ ಹೆಸರನ್ನು ಹುಡುಕಿ (ಉದಾ: ಪ್ಯಾರಸಿಟಮಾಲ್, ಡೋಲೋ, ಅಜಿಥ್ರಾಲ್)..."
                           placeholder="Search for a medicine (e.g. Paracetamol)...">
                    <i data-lucide="search" style="position:absolute; left:14px; top:14px; color:var(--color-text-muted); width:20px; height:20px;"></i>
                </div>
                <button class="btn btn-primary" id="btn-medicine-search" style="height:48px; padding:0 24px;">
                    <span data-en="Search" data-kn="ಹುಡುಕಿ">Search</span>
                </button>
            </div>
            
            <!-- Quick Suggestions Tags -->
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-top:12px;">
                <span style="font-size:0.75rem; font-weight:700; color:var(--color-navy);" data-en="Common Searches:" data-kn="ಜನಪ್ರಿಯ ಹುಡುಕಾಟಗಳು:">Common Searches:</span>
                <span class="symptom-chip quick-med-search" data-query="Paracetamol">Paracetamol 650mg</span>
                <span class="symptom-chip quick-med-search" data-query="Pantoprazole">Pantoprazole 40mg</span>
                <span class="symptom-chip quick-med-search" data-query="Azithromycin">Azithromycin 500mg</span>
                <span class="symptom-chip quick-med-search" data-query="Metformin">Metformin 500mg</span>
            </div>
        </div>

        <!-- Main Display Viewport for results -->
        <div class="med-results-layout" id="medicine-results-viewport">
            <!-- Details will load dynamically -->
        </div>
    `;

    const resultsViewport = document.getElementById('medicine-results-viewport');

    // 1. Initial State Load: If there's a diagnosed disease pre-passed from the Symptom Checker, load it!
    if (state.diagnosedDisease && state.diagnosedDisease.medicines && state.diagnosedDisease.medicines.length > 0) {
        renderMedicineDetails(resultsViewport, state.diagnosedDisease.medicines[0], state, state.diagnosedDisease.disease);
    } else {
        // Fallback: display blank state with helper message
        resultsViewport.innerHTML = `
            <div class="glass-card fade-in-up" style="text-align: center; padding: 40px 20px;">
                <i data-lucide="pill" style="width: 48px; height: 48px; color: var(--color-sky); margin: 0 auto 16px auto;"></i>
                <h3 style="font-family: var(--font-heading); color: var(--color-navy); margin-bottom: 8px;" 
                    data-en="Search Medicine or Check Symptoms First" 
                    data-kn="ಹುಡುಕಾಟ ನಡೆಸಿ ಅಥವಾ ರೋಗಲಕ್ಷಣ ಪರೀಕ್ಷಿಸಿ">
                    Search Medicine or Check Symptoms First
                </h3>
                <p style="color: var(--color-text-muted); max-width: 500px; margin: 0 auto;" 
                   data-en="Use the Symptom Checker to get automated recommendations, or search above to compare prices and check warnings." 
                   data-kn="ಲಕ್ಷಣ ಪರೀಕ್ಷಕ ಬಳಸಿ ವೈಯಕ್ತಿಕ ಶಿಫಾರಸು ಪಡೆಯಿರಿ, ಅಥವಾ ಮೇಲೆ ಔಷಧಿಯ ಬೆಲೆ ಹೋಲಿಕೆ ನೋಡಲು ಹುಡುಕಾಟ ನಡೆಸಿ.">
                   Use the Symptom Checker to get automated recommendations, or search above to compare prices and check warnings.
                </p>
            </div>
        `;
    }

    // 2. Setup Search Listeners
    const searchInput = document.getElementById('medicine-search-input');
    const searchBtn = document.getElementById('btn-medicine-search');

    const handleSearch = async () => {
        const query = searchInput.value.trim();
        if (!query) return;

        resultsViewport.innerHTML = `
            <div class="loading-state">
                <div class="spinner"></div>
                <p data-en="Searching clinical databases..." data-kn="ವೈದ್ಯಕೀಯ ಡೇಟಾಬೇಸ್ ಹುಡುಕಲಾಗುತ್ತಿದೆ...">Searching clinical databases...</p>
            </div>
        `;
        translateDOM();

        try {
            const res = await fetch(`/api/medicines/search?query=${encodeURIComponent(query)}`);
            if (res.ok) {
                const results = await res.json();
                if (results && results.length > 0) {
                    renderMedicineDetails(resultsViewport, results[0], state);
                } else {
                    renderNoResults(resultsViewport);
                }
            } else {
                renderNoResults(resultsViewport);
            }
        } catch (e) {
            console.error("Search failed:", e);
            renderNoResults(resultsViewport);
        }
    };

    searchBtn.addEventListener('click', handleSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });

    // Quick suggestions tag click handler
    const quickTags = document.querySelectorAll('.quick-med-search');
    quickTags.forEach(tag => {
        tag.addEventListener('click', () => {
            const val = tag.getAttribute('data-query');
            searchInput.value = val;
            handleSearch();
        });
    });

    if (window.lucide) window.lucide.createIcons();
    translateDOM();
}

// Renders the details page of selected medicine
function renderMedicineDetails(viewport, med, state, linkedDisease = null) {
    const isEn = state.language === 'en';
    
    // Extract price tables for comparison
    // Compares online + local offline across Branded and Generic versions
    const prices = [
        { name: t('one_mg'), logo: "1mg", brand: med.price_1mg, generic: med.generic_price_1mg },
        { name: t('pharmeasy'), logo: "PharmEasy", brand: med.price_pharmeasy, generic: med.generic_price_pharmeasy },
        { name: t('netmeds'), logo: "Netmeds", brand: med.price_netmeds, generic: med.generic_price_netmeds },
        { name: t('apollo'), logo: "Apollo", brand: med.price_apollo, generic: med.generic_price_apollo },
        { name: t('medplus'), logo: "MedPlus", brand: med.price_medplus, generic: med.generic_price_medplus },
        { name: t('local_shops') + " (Offline)", logo: "Offline", brand: med.price_offline, generic: med.generic_price_offline }
    ];

    // Find cheapest branded price and cheapest generic price
    const cheapestBrand = Math.min(...prices.map(p => p.brand));
    const cheapestGeneric = Math.min(...prices.map(p => p.generic));
    const savingAmount = Math.max(0, cheapestBrand - cheapestGeneric).toFixed(2);
    const savingPercent = Math.max(0, Math.round(((cheapestBrand - cheapestGeneric) / cheapestBrand) * 100));

    viewport.innerHTML = `
        <!-- Side-by-side branded vs generic medicine detail card -->
        <div class="glass-card fade-in-up">
            <h3 style="font-family: var(--font-heading); color: var(--color-navy); margin-bottom: 16px;" 
                data-en="Branded vs Generic Comparison" data-kn="ಬ್ರಾಂಡೆಡ್ ವರ್ಸಸ್ ಜೆನೆರಿಕ್ ಹೋಲಿಕೆ">
                Branded vs Generic Comparison
            </h3>
            
            ${linkedDisease ? `
                <div style="background-color: var(--color-sky-light); padding: 10px 16px; border-radius: var(--radius-sm); margin-bottom: 16px; font-size: 0.85rem; font-weight: 600; color: var(--color-navy-dark);">
                    <i data-lucide="sparkles" style="width: 14px; height: 14px; display:inline-block; vertical-align: middle; margin-right: 4px;"></i>
                    <span data-en="Recommended based on symptom match:" data-kn="ಲಕ್ಷಣಗಳ ಹೊಂದಾಣಿಕೆಯ ಆಧಾರದ ಮೇಲೆ ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ:">Recommended based on symptom match:</span> 
                    <strong>${isEn ? linkedDisease.name : linkedDisease.name_kn}</strong>
                </div>
            ` : ''}

            <div class="comparison-grid">
                <!-- Branded Card -->
                <div class="medicine-card-half">
                    <span class="med-label-header" data-en="Branded Version" data-kn="ಬ್ರಾಂಡೆಡ್ ಆವೃತ್ತಿ">Branded Version</span>
                    <h4 class="med-title-name">${med.branded_name}</h4>
                    
                    <div class="med-desc-list">
                        <p><strong>${isEn ? 'Dosage:' : 'ಡೋಸೇಜ್:'}</strong> ${isEn ? med.dosage : med.dosage_kn}</p>
                        <p><strong>${isEn ? 'Usage:' : 'ಬಳಕೆ:'}</strong> ${isEn ? med.usage_guidelines : med.usage_guidelines_kn}</p>
                        <p><strong>${isEn ? 'Est. Lowest Price:' : 'ಕನಿಷ್ಠ ಬೆಲೆ:'}</strong> <span style="font-size: 1.1rem; font-weight: 700; color: var(--color-navy);">₹${cheapestBrand.toFixed(2)}</span></p>
                    </div>
                </div>

                <!-- Generic Card -->
                <div class="medicine-card-half generic">
                    <span class="med-label-header" data-en="Generic Alternative" data-kn="ಜೆನೆರಿಕ್ ಪರ್ಯಾಯ">Generic Alternative</span>
                    <h4 class="med-title-name">${med.generic_name}</h4>
                    
                    <div class="med-desc-list">
                        <p><strong>${isEn ? 'Dosage:' : 'ಡೋಸೇಜ್:'}</strong> ${isEn ? med.dosage : med.dosage_kn}</p>
                        <p><strong>${isEn ? 'Usage:' : 'ಬಳಕೆ:'}</strong> ${isEn ? med.usage_guidelines : med.usage_guidelines_kn}</p>
                        <p><strong>${isEn ? 'Est. Lowest Price:' : 'ಕನಿಷ್ಠ ಬೆಲೆ:'}</strong> <span style="font-size: 1.1rem; font-weight: 700; color: var(--color-green-dark);">₹${cheapestGeneric.toFixed(2)}</span></p>
                    </div>
                </div>
            </div>

            <!-- Savings Highlight Card -->
            <div class="saving-highlight-box">
                <div>
                    <span style="font-size: 0.8rem; font-weight:700; color: var(--color-green-dark); text-transform:uppercase;" data-en="Bangalore Generic Savings" data-kn="ಬೆಂಗಳೂರು ಜೆನೆರಿಕ್ ಉಳಿತಾಯ">Bangalore Generic Savings</span>
                    <p class="saving-text">
                        <span data-en="Generic alternative saves you" data-kn="ಜೆನೆರಿಕ್ ಪರ್ಯಾಯವು ನಿಮಗೆ ಉಳಿಸುತ್ತದೆ">Generic alternative saves you</span> 
                        <strong>₹${savingAmount}</strong>
                    </p>
                </div>
                <div class="saving-percentage">-${savingPercent}%</div>
            </div>
            
            <!-- Safety warnings & interaction warning badge -->
            <div class="safety-warning-card">
                <h4 class="warning-card-title">
                    <i data-lucide="shield-alert"></i>
                    <span data-en="Clinical Safety Alerts & Contraindications" data-kn="ಕ್ಲಿನಿಕಲ್ ಸುರಕ್ಷತೆ ಎಚ್ಚರಿಕೆಗಳು ಮತ್ತು ನಿಷೇಧಗಳು">Clinical Safety Alerts & Contraindications</span>
                </h4>
                <p style="font-size: 0.85rem; font-weight: 550; line-height: 1.4;">
                    ${isEn ? med.warnings : med.warnings_kn}
                </p>
            </div>
        </div>

        <!-- Comparative Price Table Across Bangalore Platforms -->
        <div class="glass-card fade-in-up" style="margin-top: 24px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 12px; flex-wrap:wrap; gap: 10px;">
                <h3 style="font-family: var(--font-heading); color: var(--color-navy);" data-en="Bangalore Platform Price Comparison" data-kn="ಬೆಂಗಳೂರು ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ಬೆಲೆ ಹೋಲಿಕೆ">
                    Bangalore Platform Price Comparison
                </h3>
                <span class="badge badge-247" style="background-color: var(--color-green-light); color:var(--color-green-dark);" data-en="Live Pricing" data-kn="ಲೈವ್ ಬೆಲೆ">Live Pricing</span>
            </div>
            
            <div class="table-container">
                <table class="comparison-table">
                    <thead>
                        <tr>
                            <th data-en="Pharmacy Platform" data-kn="ಮೆಡಿಕಲ್ ಪ್ಲಾಟ್‌ಫಾರ್ಮ್">Pharmacy Platform</th>
                            <th data-en="Branded (Crocin/Brand)" data-kn="ಬ್ರಾಂಡೆಡ್ ಬೆಲೆ">Branded Version</th>
                            <th data-en="Generic (Alternative)" data-kn="ಜೆನೆರಿಕ್ ಬೆಲೆ">Generic Alternative</th>
                            <th class="no-print" style="text-align: right;" data-en="Action" data-kn="ಕಾರ್ಯ">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${prices.map(p => {
                            const brandCheapest = p.brand === cheapestBrand;
                            const genericCheapest = p.generic === cheapestGeneric;
                            return `
                                <tr>
                                    <td style="font-weight: 600; color: var(--color-navy-dark);">
                                        <i data-lucide="${p.logo === 'Offline' ? 'store' : 'globe'}" style="width: 14px; height:14px; display:inline-block; vertical-align:middle; margin-right: 6px; color: var(--color-sky);"></i>
                                        ${p.name}
                                    </td>
                                    <td class="${brandCheapest ? 'cheapest-row' : ''}">
                                        ₹${p.brand.toFixed(2)}
                                        ${brandCheapest ? `<span class="cheapest-badge" data-en="Best" data-kn="ಉತ್ತಮ">Best</span>` : ''}
                                    </td>
                                    <td class="${genericCheapest ? 'cheapest-row' : ''}" style="font-weight: 700; color: var(--color-green-dark);">
                                        ₹${p.generic.toFixed(2)}
                                        ${genericCheapest ? `<span class="cheapest-badge" style="background-color:var(--color-green); color:white;" data-en="Cheapest" data-kn="ಅಗ್ಗ">Cheapest</span>` : ''}
                                    </td>
                                    <td class="no-print" style="text-align: right;">
                                        <a href="#" class="btn btn-outline" style="padding: 4px 10px; font-size: 0.75rem;" onclick="event.preventDefault(); alert('${isEn ? 'Redirecting to pharmacy portal...' : 'ಫಾರ್ಮಸಿ ಪೋರ್ಟಲ್‌ಗೆ ಮರುನಿರ್ದೇಶಿಸಲಾಗುತ್ತಿದೆ...'}');">
                                            <i data-lucide="external-link" style="width:12px; height:12px;"></i>
                                            <span data-en="Compare" data-kn="ಹೋಲಿಕೆ">Compare</span>
                                        </a>
                                    </td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
            
            <!-- Download PDF Prescription summary tool -->
            <div class="no-print" style="margin-top: 24px; text-align: center;">
                <button class="btn btn-primary" id="btn-download-prescription" style="width: 100%; max-width: 400px; padding: 12px 24px;">
                    <i data-lucide="file-text"></i>
                    <span data-en="Download Prescription Summary (PDF)" data-kn="ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್ ಸಾರಾಂಶ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ (PDF)">Download Prescription Summary (PDF)</span>
                </button>
            </div>
        </div>

        <!-- Hidden printable Prescription Sheet -->
        <div id="prescription-print-sheet" style="display:none;">
            <div class="prescription-print-container">
                <div class="prescription-header">
                    <div class="prescription-logo-area">
                        <h2 style="font-size: 2rem; font-weight:800;">🏥 MediGuide</h2>
                        <p>Bangalore, Karnataka, India • mediguide.in</p>
                        <p>Date: ${new Date().toLocaleDateString()}</p>
                    </div>
                    <div style="text-align: right; font-size: 0.85rem; color: var(--color-text-dark);">
                        <h3>Patient Name: <strong>${state.userProfile.name}</strong></h3>
                        <p>Age: ${state.userProfile.age} | Blood Group: ${state.userProfile.blood_group}</p>
                        <p>Known Allergies: <strong>${state.userProfile.allergies}</strong></p>
                    </div>
                </div>

                <div class="rx-symbol">Rx</div>

                <div style="margin: 20px 0; border-bottom: 1px solid #ddd; padding-bottom: 20px;">
                    <h3 style="font-family: var(--font-heading); font-size: 1.3rem; margin-bottom: 8px;">1. ${med.generic_name} (Generic Alternative)</h3>
                    <p style="margin-left: 20px; font-size: 0.95rem;"><strong>Branded Equivalent:</strong> ${med.branded_name}</p>
                    <p style="margin-left: 20px; font-size: 0.95rem; margin-top: 6px;"><strong>Dosage:</strong> ${med.dosage}</p>
                    <p style="margin-left: 20px; font-size: 0.95rem;"><strong>Usage:</strong> ${med.usage_guidelines}</p>
                    <p style="margin-left: 20px; font-size: 0.95rem; color: var(--color-red-dark); font-weight:600; margin-top: 6px;"><strong>Safety Warning:</strong> ${med.warnings}</p>
                </div>
                
                <div style="background-color: #f8fafc; padding: 15px; border-radius: 6px; font-size: 0.8rem; border: 1px solid #e2e8f0; margin-top: 30px;">
                    <p><strong>Note for Pharmacist:</strong> This is a generic drug comparison summary generated by the patient. Under Indian law (Jan Aushadhi guidelines), generic substitutions can be dispensed. Please cross-verify dosage before dispensing.</p>
                </div>

                <div class="prescription-footer">
                    <p><em>"MediGuide is an intelligent companion and is not a substitute for professional medical advice. Consult a licensed doctor."</em></p>
                    <p style="margin-top: 10px;">Generated securely by MediGuide Bangalore Edition.</p>
                </div>
            </div>
        </div>
    `;

    // Setup Prescription Download click handler
    const downloadBtn = document.getElementById('btn-download-prescription');
    downloadBtn.addEventListener('click', () => {
        // Toggle print sheets display
        const printSheet = document.getElementById('prescription-print-sheet');
        printSheet.style.display = 'block';
        
        // Trigger native browser printing dialog
        window.print();
        
        // Hide print sheet again after printing finishes
        setTimeout(() => {
            printSheet.style.display = 'none';
        }, 1000);
    });

    if (window.lucide) window.lucide.createIcons();
    translateDOM();
}

function renderNoResults(viewport) {
    viewport.innerHTML = `
        <div class="glass-card fade-in-up" style="text-align: center; padding: 40px 20px;">
            <i data-lucide="info" style="width: 48px; height: 48px; color: var(--color-text-muted); margin: 0 auto 16px auto;"></i>
            <h3 style="font-family: var(--font-heading); color: var(--color-navy); margin-bottom: 8px;" 
                data-en="No Medicines Match Your Search" 
                data-kn="ಯಾವುದೇ ಔಷಧಿ ಹೊಂದಾಣಿಕೆಯಾಗಿಲ್ಲ">
                No Medicines Match Your Search
            </h3>
            <p style="color: var(--color-text-muted); max-width: 500px; margin: 0 auto;" 
               data-en="We couldn't find a medicine matching that query. Try searching for Dolo, Paracetamol, Azithromycin, or Glycomet." 
               data-kn="ನಾವು ಹುಡುಕುತ್ತಿರುವ ಔಷಧಿ ನಮ್ಮ ಕ್ಲಿನಿಕಲ್ ಡೇಟಾಬೇಸ್‌ನಲ್ಲಿ ಕಂಡುಬಂದಿಲ್ಲ. ದಯವಿಟ್ಟು ಡೋಲೋ, ಪ್ಯಾರಸಿಟಮಾಲ್, ಅಜಿಥ್ರೊಮೈಸಿನ್ ಅಥವಾ ಗ್ಲೈಕೋಮೆಟ್‌ಗಾಗಿ ಹುಡುಕಿ.">
               We couldn't find a medicine matching that query. Try searching for Dolo, Paracetamol, Azithromycin, or Glycomet.
            </p>
        </div>
    `;
    if (window.lucide) window.lucide.createIcons();
    translateDOM();
}
