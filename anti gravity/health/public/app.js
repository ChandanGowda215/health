/* ==========================================================================
   🏥 MediGuide Bangalore - Core Orchestrator & Router (ES6 Module)
   ========================================================================== */

import { renderSymptoms } from './components/symptoms.js';
import { renderMedicines } from './components/medicines.js';
import { renderHospitals } from './components/hospitals.js';
import { renderPharmacies } from './components/pharmacies.js';
import { renderProfile } from './components/profile.js';

// Global Application State
export const state = {
    language: 'en', // 'en' or 'kn'
    activeTab: 'symptoms',
    diagnosedDisease: null, // Stores {disease: {...}, medicines: [...], match_percentage: X}
    userProfile: {
        name: 'Chandan Kumar',
        age: 28,
        blood_group: 'O+',
        allergies: 'Peanuts, Penicillin',
        medical_history: 'None chronic',
        past_consultations: []
    },
    hospitals: [],
    pharmacies: [],
    // Cache map details
    userLocation: { lat: 12.9716, lng: 77.5946 } // Default Bangalore center (Cubbon Park)
};

// DOM Elements
const viewport = document.getElementById('app-viewport');
const langToggleBtn = document.getElementById('lang-toggle');
const langEn = document.getElementById('lang-en');
const langKn = document.getElementById('lang-kn');
const navLinks = document.querySelectorAll('.nav-link');

// Translation Dictionary for dynamically generated UI parts (fallback)
export const translations = {
    en: {
        all_specialities: "All Specialities",
        within: "Within",
        distance_km: "km",
        phone: "Phone",
        rating: "Rating",
        get_directions: "Get Directions",
        open_now: "24/7 Open",
        closed: "Closed",
        discount: "Discount",
        cheapest: "Cheapest",
        save: "Save",
        warnings: "Interaction Warnings & Safety Alerts",
        directions: "Directions",
        call: "Call",
        price_diff: "Price Difference Highlighted",
        online_platforms: "Online Platforms",
        offline_platforms: "Local Offline Pharmacies",
        search_med_placeholder: "Search for a medicine (e.g. Paracetamol)...",
        search_btn: "Search",
        no_meds_found: "No medicines found. Try searching for Paracetamol, Azithromycin, or Dolo.",
        branded_vs_generic: "Branded vs Generic Comparison",
        branded: "Branded Version",
        generic: "Generic Alternative",
        dosage: "Dosage & Intake",
        usage: "Usage Guidelines",
        warnings_title: "Contraindications & Safety",
        price_table: "Online & Offline Price Comparison (₹ INR)",
        platform: "Platform",
        price: "Price",
        action: "Action",
        buy_now: "Compare & Buy",
        download_prescription: "Download Prescription Summary (PDF)",
        printing_rx: "Generating Prescription Summary Sheet...",
        not_a_substitute: "MediGuide is not a substitute for professional medical advice. Consult a licensed doctor.",
        local_shops: "Local Pharmacies",
        generic_savings: "Generic alternative saves you",
        netmeds: "Netmeds",
        pharmeasy: "PharmEasy",
        one_mg: "1mg",
        apollo: "Apollo Pharmacy",
        medplus: "MedPlusMart",
        diagnose_btn: "Check Symptoms",
        diagnose_placeholder: "Describe how you are feeling (e.g. I have high fever, body pain and severe joint pain)...",
        matched_disease: "Suspected Disease Match",
        view_recommendations: "View Medicine Prices & Nearby Hospitals",
        symptoms_matching: "Symptom Overlap",
        precautions: "Primary Precautions & Care",
        no_disease_match: "No clear disease matches found. Please try adding more symptoms like fever, cough, or heartburn.",
        save_profile: "Save Profile Information",
        saving: "Saving...",
        history: "Consultation History"
    },
    kn: {
        all_specialities: "ಎಲ್ಲಾ ವೈದ್ಯಕೀಯ ವಿಭಾಗಗಳು",
        within: "ವ್ಯಾಪ್ತಿಯಲ್ಲಿ",
        distance_km: "ಕಿ.ಮೀ",
        phone: "ದೂರವಾಣಿ",
        rating: "ರೇಟಿಂಗ್",
        get_directions: "ಮಾರ್ಗಸೂಚಿ ಪಡೆಯಿರಿ",
        open_now: "24/7 ಓಪನ್",
        closed: "ಮುಚ್ಚಲಾಗಿದೆ",
        discount: "ರಿಯಾಯಿತಿ",
        cheapest: "ಅತ್ಯಂತ ಅಗ್ಗದ",
        save: "ಉಳಿಸಿ",
        warnings: "ಔಷಧಿ ಪರಸ್ಪರ ಕ್ರಿಯೆಯ ಎಚ್ಚರಿಕೆಗಳು ಮತ್ತು ಸುರಕ್ಷತೆ",
        directions: "ಮಾರ್ಗಸೂಚಿ",
        call: "ಕರೆ ಮಾಡಿ",
        price_diff: "ಬೆಲೆ ವ್ಯತ್ಯಾಸವನ್ನು ಹೈಲೈಟ್ ಮಾಡಲಾಗಿದೆ",
        online_platforms: "ಆನ್‌ಲೈನ್ ಪ್ಲಾಟ್‌ಫಾರ್ಮ್‌ಗಳು",
        offline_platforms: "ಸ್ಥಳೀಯ ಫಾರ್ಮಸಿಗಳು",
        search_med_placeholder: "ಔಷಧಿ ಹೆಸರನ್ನು ಹುಡುಕಿ (ಉದಾ: ಪ್ಯಾರಸಿಟಮಾಲ್)...",
        search_btn: "ಹುಡುಕಿ",
        no_meds_found: "ಯಾವುದೇ ಔಷಧಿಗಳು ಕಂಡುಬಂದಿಲ್ಲ. ಪ್ಯಾರಸಿಟಮಾಲ್, ಅಜಿಥ್ರೊಮೈಸಿನ್ ಅಥವಾ ಡೋಲೋ ಗಾಗಿ ಹುಡುಕಿ.",
        branded_vs_generic: "ಬ್ರಾಂಡೆಡ್ ವರ್ಸಸ್ ಜೆನೆರಿಕ್ ಹೋಲಿಕೆ",
        branded: "ಬ್ರಾಂಡೆಡ್ ಆವೃತ್ತಿ",
        generic: "ಜೆನೆರಿಕ್ ಪರ್ಯಾಯ",
        dosage: "ಡೋಸೇಜ್ ಮತ್ತು ಸೇವನೆ",
        usage: "ಬಳಕೆಯ ಮಾರ್ಗಸೂಚಿಗಳು",
        warnings_title: "ಎಚ್ಚರಿಕೆಗಳು ಮತ್ತು ಸುರಕ್ಷತೆ",
        price_table: "ಆನ್‌ಲೈನ್ ಮತ್ತು ಆಫ್‌ಲೈನ್ ಬೆಲೆ ಹೋಲಿಕೆ (₹ ರೂ)",
        platform: "ಪ್ಲಾಟ್‌ಫಾರ್ಮ್",
        price: "ಬೆಲೆ",
        action: "ಖರೀದಿ",
        buy_now: "ಹೋಲಿಸಿ ಖರೀದಿಸಿ",
        download_prescription: "ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್ ಸಾರಾಂಶ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ (PDF)",
        printing_rx: "ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್ ಸಾರಾಂಶವನ್ನು ತಯಾರಿಸಲಾಗುತ್ತಿದೆ...",
        not_a_substitute: "ಮೆಡಿಕೈಡ್ ವೃತ್ತಿಪರ ವೈದ್ಯಕೀಯ ಸಲಹೆಗೆ ಪರ್ಯಾಯವಲ್ಲ. ಪರವಾನಗಿ ಪಡೆದ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.",
        local_shops: "ಸ್ಥಳೀಯ ಮೆಡಿಕಲ್ಸ್",
        generic_savings: "ಜೆನೆರಿಕ್ ಪರ್ಯಾಯವು ನಿಮಗೆ ಉಳಿಸುತ್ತದೆ",
        netmeds: "ನೆಟ್‌ಮೆಡ್ಸ್",
        pharmeasy: "ಫಾರ್ಮ್‌ಈಸಿ",
        one_mg: "1ಎಂಜಿ",
        apollo: "ಅಪೋಲೋ ಫಾರ್ಮಸಿ",
        medplus: "ಮೆಡ್‌ಪ್ಲಸ್‌ಮಾರ್ಟ್",
        diagnose_btn: "ಲಕ್ಷಣಗಳನ್ನು ಪರೀಕ್ಷಿಸಿ",
        diagnose_placeholder: "ನಿಮ್ಮ ಅನಾರೋಗ್ಯದ ಲಕ್ಷಣಗಳನ್ನು ವಿವರಿಸಿ (ಉದಾ: ನನಗೆ ತೀವ್ರ ಜ್ವರ, ಮೈ ಕೈ ನೋವು ಮತ್ತು ಕೀಲು ನೋವು ಇದೆ)...",
        matched_disease: "ಶಂಕಿತ ಕಾಯಿಲೆ ಹೊಂದಾಣಿಕೆ",
        view_recommendations: "ಔಷಧಿ ಬೆಲೆಗಳು ಮತ್ತು ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆಗಳನ್ನು ವೀಕ್ಷಿಸಿ",
        symptoms_matching: "ರೋಗಲಕ್ಷಣಗಳ ಹೋಲಿಕೆ",
        precautions: "ಪ್ರಾಥಮಿಕ ಮುನ್ನೆಚ್ಚರಿಕೆಗಳು ಮತ್ತು ಆರೈಕೆ",
        no_disease_match: "ಯಾವುದೇ ಸ್ಪಷ್ಟ ಹೊಂದಾಣಿಕೆ ಕಂಡುಬಂದಿಲ್ಲ. ದಯವಿಟ್ಟು ಜ್ವರ, ಕೆಮ್ಮು ಅಥವಾ ಎದೆ ಉರಿಯಂತಹ ಹೆಚ್ಚಿನ ಲಕ್ಷಣಗಳನ್ನು ಸೇರಿಸಿ.",
        save_profile: "ಪ್ರೊಫೈಲ್ ಮಾಹಿತಿ ಉಳಿಸಿ",
        saving: "ಉಳಿಸಲಾಗುತ್ತಿದೆ...",
        history: "ಸಮಾಲೋಚನೆ ಇತಿಹಾಸ"
    }
};

// Translate function helper
export function t(key) {
    return translations[state.language][key] || key;
}

// Automatically translates elements in the DOM with data-en/data-kn attributes
export function translateDOM() {
    const elements = document.querySelectorAll('[data-en]');
    elements.forEach(el => {
        const text = state.language === 'en' ? el.getAttribute('data-en') : el.getAttribute('data-kn');
        if (text) {
            // If it's an input or textarea with placeholder
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                if (el.hasAttribute('placeholder')) {
                    el.setAttribute('placeholder', text);
                }
            } else {
                el.textContent = text;
            }
        }
    });
}

// Navigation Tab Router
export function switchTab(tabId) {
    state.activeTab = tabId;
    
    // Update Active Link UI
    navLinks.forEach(link => {
        if (link.getAttribute('data-tab') === tabId) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });

    // Clear viewport and render loading
    viewport.innerHTML = `
        <div class="loading-state">
            <div class="spinner"></div>
            <p data-en="Loading..." data-kn="ಲೋಡ್ ಆಗುತ್ತಿದೆ...">Loading...</p>
        </div>
    `;
    translateDOM();

    // Render Component based on activeTab
    try {
        switch (tabId) {
            case 'symptoms':
                renderSymptoms(viewport, state);
                break;
            case 'medicines':
                renderMedicines(viewport, state);
                break;
            case 'hospitals':
                renderHospitals(viewport, state);
                break;
            case 'pharmacies':
                renderPharmacies(viewport, state);
                break;
            case 'profile':
                renderProfile(viewport, state);
                break;
            default:
                viewport.innerHTML = `<p>Error: View not found.</p>`;
        }
    } catch (error) {
        console.error(`Error rendering component ${tabId}:`, error);
        viewport.innerHTML = `<p class="error-msg">Failed to load the page view. Please refresh.</p>`;
    }
    
    // Always trigger Icon creation
    if (window.lucide) {
        window.lucide.createIcons();
    }
}

// Initialize Application
async function initApp() {
    // 1. Sync authentication session payload
    const sessionUser = sessionStorage.getItem('mediguide_user');
    if (sessionUser) {
        try {
            const user = JSON.parse(sessionUser);
            state.userProfile.name = user.name;
            
            // Render user welcome badge in the header dynamically
            const headerDisplay = document.getElementById('header-user-display');
            const displayName = document.getElementById('user-display-name');
            if (headerDisplay && displayName) {
                displayName.textContent = user.name;
                headerDisplay.style.display = 'flex';
            }
        } catch (e) {
            console.error("Error parsing user session:", e);
        }
    }

    // 2. Setup Event Listeners
    
    // Tab Clicks
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const tabId = link.getAttribute('data-tab');
            switchTab(tabId);
        });
    });

    // Language Toggle Click
    langToggleBtn.addEventListener('click', () => {
        state.language = state.language === 'en' ? 'kn' : 'en';
        
        // Update language toggle buttons active classes
        if (state.language === 'en') {
            langEn.classList.add('active');
            langKn.classList.remove('active');
            document.documentElement.setAttribute('lang', 'en');
        } else {
            langEn.classList.remove('active');
            langKn.classList.add('active');
            document.documentElement.setAttribute('lang', 'kn');
        }
        
        // Retranslate all static content in DOM
        translateDOM();
        
        // Rerender active tab to translate dynamic content
        switchTab(state.activeTab);
    });

    // Logout Click Handler
    const logoutBtn = document.getElementById('btn-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const isEn = state.language === 'en';
            const confirmMsg = isEn ? 'Are you sure you want to log out?' : 'ನೀವು ಖಚಿತವಾಗಿ ನಿರ್ಗಮಿಸಲು ಬಯಸುವಿರಾ?';
            if (confirm(confirmMsg)) {
                sessionStorage.clear();
                window.location.href = 'login.html';
            }
        });
    }

    // 3. Fetch User Profile & Initial Data from Backend APIs
    try {
        const profileRes = await fetch('/api/profile');
        if (profileRes.ok) {
            state.userProfile = await profileRes.json();
            // Preserve logged-in name if profile name defaults
            if (sessionUser) {
                const user = JSON.parse(sessionUser);
                state.userProfile.name = user.name;
            }
        }
        
        const hospRes = await fetch('/api/hospitals');
        if (hospRes.ok) {
            state.hospitals = await hospRes.json();
        }
        
        const pharmRes = await fetch('/api/pharmacies');
        if (pharmRes.ok) {
            state.pharmacies = await pharmRes.json();
        }
    } catch (e) {
        console.warn("Backend API not reachable. Using rich simulated client-side defaults.", e);
    }

    // 4. Render default tab
    switchTab('symptoms');
}

// Start application when DOM is fully loaded
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});
