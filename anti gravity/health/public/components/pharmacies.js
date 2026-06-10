/* ==========================================================================
   🏥 Component: Nearby Pharmacies (ES6 Module)
   ========================================================================== */

import { t, translateDOM } from '../app.js';

export function renderPharmacies(container, state) {
    const isEn = state.language === 'en';
    
    // HTML shell
    container.innerHTML = `
        <div class="view-header fade-in-up">
            <h2 data-en="Nearby Pharmacies & Medical Shops" data-kn="ಹತ್ತಿರದ ಫಾರ್ಮಸಿಗಳು ಮತ್ತು ಮೆಡಿಕಲ್ ಶಾಪ್‌ಗಳು">Nearby Pharmacies & Medical Shops</h2>
            <p data-en="Find local medical shops and 24/7 pharmacies in Bangalore offering the best savings on medicine purchases."
               data-kn="ಬೆಂಗಳೂರಿನಲ್ಲಿ ಅತ್ಯುತ್ತಮ ರಿಯಾಯಿತಿಗಳನ್ನು ನೀಡುವ ಸ್ಥಳೀಯ ಔಷಧಾಲಯಗಳು ಮತ್ತು 24/7 ಫಾರ್ಮಸಿಗಳನ್ನು ಹುಡುಕಿ.">
               Find local medical shops and 24/7 pharmacies in Bangalore offering the best savings on medicine purchases.
            </p>
        </div>

        <div class="pharmacies-grid fade-in-up" id="pharmacies-grid-viewport">
            <!-- Cards inject dynamically -->
        </div>
    `;

    const viewport = document.getElementById('pharmacies-grid-viewport');
    renderPharmacyCards(viewport, state);
}

function renderPharmacyCards(viewport, state) {
    const isEn = state.language === 'en';
    const pharmacies = state.pharmacies;

    if (pharmacies.length === 0) {
        viewport.innerHTML = `<p>No pharmacies loaded. Please check connection.</p>`;
        return;
    }

    viewport.innerHTML = '';

    pharmacies.forEach(p => {
        // Calculate open/closed badge dynamically based on current time!
        const isOpen = checkIfOpen(p.hours);
        
        const card = document.createElement('div');
        card.className = 'pharmacy-card glass-card fade-in-up';
        card.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:flex-start; border-bottom: 1px solid var(--color-border); padding-bottom:12px; margin-bottom:12px;">
                <div>
                    <h3 style="font-family:var(--font-heading); color:var(--color-navy); font-size:1.15rem; font-weight:700;">${isEn ? p.name : p.name_kn}</h3>
                    <span style="font-size:0.8rem; color:var(--color-text-muted); font-weight:600;">
                        <i data-lucide="map-pin" style="width:12px; height:12px; display:inline-block; vertical-align:middle; margin-right:2px;"></i>
                        ${isEn ? p.area : p.area_kn}
                    </span>
                </div>
                <div class="pharmacy-discount-tag">
                    <i data-lucide="percent" style="width:12px; height:12px;"></i>
                    <span>${p.discount}% OFF</span>
                </div>
            </div>

            <div class="pharmacy-card-middle">
                <p style="margin-bottom:6px;">
                    <strong>${isEn ? 'Operating Hours:' : 'ಕೆಲಸದ ಸಮಯ:'}</strong> 
                    ${isEn ? p.hours : p.hours_kn}
                </p>
                <p>
                    <strong>Rating:</strong> 
                    <span class="badge badge-rating">⭐ ${p.rating}</span>
                </p>
            </div>

            <div style="display:flex; justify-content:space-between; align-items:center; margin-top:12px; padding-top:12px;">
                <!-- Open/Closed badge -->
                ${isOpen ? 
                    `<span class="badge badge-247"><i data-lucide="circle-dot" style="width:10px; height:10px; fill:var(--color-green-dark)"></i> <span data-en="Open Now" data-kn="ತೆರೆದಿದೆ">Open Now</span></span>` : 
                    `<span class="badge badge-closed"><i data-lucide="circle-off" style="width:10px; height:10px;"></i> <span data-en="Closed Now" data-kn="ಮುಚ್ಚಲಾಗಿದೆ">Closed Now</span></span>`
                }
                
                <div style="display:flex; gap:8px;">
                    <a href="https://www.google.com/maps/dir/?api=1&destination=${p.latitude},${p.longitude}" 
                       target="_blank" 
                       class="btn btn-outline" 
                       style="padding:6px 12px; font-size:0.75rem;">
                        <i data-lucide="navigation" style="width:12px; height:12px;"></i>
                        <span data-en="Directions" data-kn="ಮಾರ್ಗಸೂಚಿ">Directions</span>
                    </a>
                </div>
            </div>
        `;

        viewport.appendChild(card);
    });

    if (window.lucide) {
        window.lucide.createIcons();
    }
    translateDOM();
}

// Logic to check if pharmacy is open based on hours string
function checkIfOpen(hoursStr) {
    if (hoursStr.includes('24/7') || hoursStr.toLowerCase().includes('24')) {
        return true;
    }
    
    // Parse hours e.g., "8AM–10PM" or "9:30AM–10PM"
    try {
        const now = new Date();
        const currentHour = now.getHours();
        const currentMinute = now.getMinutes();
        const currentTimeInMins = currentHour * 60 + currentMinute;
        
        // Standardize separators
        const cleanHours = hoursStr.replace('–', '-').replace('—', '-');
        const parts = cleanHours.split('-');
        if (parts.length < 2) return true; // fallback
        
        const openTimeMins = parseTimeToMins(parts[0].trim());
        const closeTimeMins = parseTimeToMins(parts[1].trim());
        
        if (openTimeMins === null || closeTimeMins === null) return true;
        
        // Check overlap
        if (closeTimeMins > openTimeMins) {
            return currentTimeInMins >= openTimeMins && currentTimeInMins <= closeTimeMins;
        } else {
            // crosses midnight e.g. 8PM - 2AM
            return currentTimeInMins >= openTimeMins || currentTimeInMins <= closeTimeMins;
        }
    } catch (e) {
        console.warn("Error parsing pharmacy hours:", e);
        return true; // default open to be helpful
    }
}

// Parses string like "9:30AM" or "8AM" to absolute minutes in a day
function parseTimeToMins(timeStr) {
    const cleanStr = timeStr.toUpperCase().replace(/\s/g, '');
    const isPM = cleanStr.includes('PM');
    const isAM = cleanStr.includes('AM');
    
    const numericPart = cleanStr.replace('AM', '').replace('PM', '');
    const timeParts = numericPart.split(':');
    
    let hour = parseInt(timeParts[0], 10);
    let mins = timeParts[1] ? parseInt(timeParts[1], 10) : 0;
    
    if (isNaN(hour) || isNaN(mins)) return null;
    
    if (isPM && hour !== 12) hour += 12;
    if (isAM && hour === 12) hour = 0;
    
    return hour * 60 + mins;
}
