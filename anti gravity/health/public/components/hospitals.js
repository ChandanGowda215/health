/* ==========================================================================
   🏥 Component: Nearby Hospitals (ES6 Module)
   ========================================================================== */

import { t, translateDOM } from '../app.js';

let mapInstance = null;
let markersGroup = null;
let activeHospitalId = null;

export function renderHospitals(container, state) {
    const isEn = state.language === 'en';
    
    // HTML layout shell
    container.innerHTML = `
        <div class="view-header fade-in-up">
            <h2 data-en="Nearby Emergency Hospitals" data-kn="ಹತ್ತಿರದ ತುರ್ತು ಚಿಕಿತ್ಸಾ ಆಸ್ಪತ್ರೆಗಳು">Nearby Emergency Hospitals</h2>
            <p data-en="Find 24/7 top-rated clinical care and specialty hospitals in Bangalore with live distance estimates." 
               data-kn="ಬೆಂಗಳೂರಿನಲ್ಲಿ 24/7 ಉನ್ನತ ದರ್ಜೆಯ ವೈದ್ಯಕೀಯ ಚಿಕಿತ್ಸಾ ವಿಭಾಗಗಳು ಮತ್ತು ವಿಶೇಷ ಆಸ್ಪತ್ರೆಗಳನ್ನು ಹುಡುಕಿ.">
               Find 24/7 top-rated clinical care and specialty hospitals in Bangalore with live distance estimates.
            </p>
        </div>

        <!-- Filter Bar -->
        <div class="filter-bar-hospitals glass-card fade-in-up no-print" style="margin-bottom: 20px;">
            <div class="filter-speciality">
                <select id="select-speciality" class="form-input" style="padding: 6px 12px; width: 220px; font-weight:600;">
                    <option value="" data-en="All Specialities" data-kn="ಎಲ್ಲಾ ವಿಭಾಗಗಳು">All Specialities</option>
                    <option value="Cardiology" data-en="Cardiology" data-kn="ಹೃದ್ರೋಗ ಶಾಸ್ತ್ರ">Cardiology</option>
                    <option value="Neurology" data-en="Neurology" data-kn="ನರವಿಜ್ಞಾನ">Neurology</option>
                    <option value="Orthopedics" data-en="Orthopedics" data-kn="ಮೂಳೆ ಚಿಕಿತ್ಸೆ">Orthopedics</option>
                    <option value="Oncology" data-en="Oncology" data-kn="ಆಂಕೊಲಾಜಿ">Oncology</option>
                    <option value="Pediatrics" data-en="Pediatrics" data-kn="ಮಕ್ಕಳ ಚಿಕಿತ್ಸೆ">Pediatrics</option>
                </select>
            </div>
            
            <div class="filter-distance-group">
                <span style="font-size: 0.8rem; font-weight:700; color:var(--color-navy); margin-right: 8px;" 
                      data-en="Max Distance:" data-kn="ಗರಿಷ್ಠ ದೂರ:">Max Distance:</span>
                <button class="btn-filter active" data-distance="10" data-en="10 km" data-kn="10 ಕಿ.ಮೀ">10 km</button>
                <button class="btn-filter" data-distance="5" data-en="5 km" data-kn="5 ಕಿ.ಮೀ">5 km</button>
                <button class="btn-filter" data-distance="2" data-en="2 km" data-kn="2 ಕಿ.ಮೀ">2 km</button>
            </div>
        </div>

        <!-- Main Workspace Layout -->
        <div class="hospitals-layout fade-in-up">
            <!-- Sidebar list of hospitals -->
            <div class="hospitals-sidebar">
                <div class="hospitals-list" id="hospitals-list-viewport">
                    <!-- Cards will inject dynamically -->
                </div>
            </div>

            <!-- Leaflet Interactive Map -->
            <div class="hospital-map-container">
                <div id="map"></div>
            </div>
        </div>
    `;

    // Local filter state
    let selectedDistance = 10;
    let selectedSpeciality = '';

    // Initial load and Map render
    setTimeout(() => {
        initMap(state);
        updateHospitalList(state, selectedDistance, selectedSpeciality);
        
        // Listeners for filters
        const specialitySelect = document.getElementById('select-speciality');
        specialitySelect.addEventListener('change', (e) => {
            selectedSpeciality = e.target.value;
            updateHospitalList(state, selectedDistance, selectedSpeciality);
        });

        const distanceBtns = document.querySelectorAll('.btn-filter');
        distanceBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                distanceBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                selectedDistance = parseInt(btn.getAttribute('data-distance'), 10);
                updateHospitalList(state, selectedDistance, selectedSpeciality);
            });
        });
        
        translateDOM();
    }, 100);
}

// Initialize Leaflet Map
function initMap(state) {
    // If map already exists, clear it before recreating
    if (mapInstance) {
        mapInstance.remove();
        mapInstance = null;
    }

    // Centered at User Location (default Bangalore center)
    const userLat = state.userLocation.lat;
    const userLng = state.userLocation.lng;

    mapInstance = L.map('map', {
        zoomControl: true,
        scrollWheelZoom: true
    }).setView([userLat, userLng], 13);

    // Beautiful slate gray tile style mapping from CartoDB or OpenStreetMap
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 20
    }).addTo(mapInstance);

    // Group for hospital markers
    markersGroup = L.layerGroup().addTo(mapInstance);

    // Draw user location pin
    const userIcon = L.divIcon({
        className: 'user-marker-pulse',
        html: `<div style="background-color: var(--color-sky); width: 14px; height: 14px; border: 2px solid white; border-radius: 50%; box-shadow: 0 0 10px rgba(91,184,245,0.8); animation: pulse 1.5s infinite;"></div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7]
    });
    
    L.marker([userLat, userLng], { icon: userIcon })
        .addTo(mapInstance)
        .bindPopup(`<strong data-en="Your Location" data-kn="ನಿಮ್ಮ ಸ್ಥಳ">Your Location (Bangalore)</strong>`)
        .openPopup();
}

// Re-render markers and list items based on filter criteria
function updateHospitalList(state, maxDist, speciality) {
    const isEn = state.language === 'en';
    const listViewport = document.getElementById('hospitals-list-viewport');
    
    // Clear current markers from map
    if (markersGroup) {
        markersGroup.clearLayers();
    }

    // Filter local hospitals cache
    const filteredHospitals = state.hospitals.filter(h => {
        const matchesDistance = h.distance <= maxDist;
        const matchesSpeciality = speciality === '' || h.specialities.toLowerCase().includes(speciality.toLowerCase());
        return matchesDistance && matchesSpeciality;
    });

    if (filteredHospitals.length === 0) {
        listViewport.innerHTML = `
            <div class="glass-card" style="text-align: center; padding: 30px;">
                <i data-lucide="info" style="width: 32px; height:32px; color: var(--color-text-muted); margin-bottom: 10px;"></i>
                <p data-en="No hospitals matching the distance and speciality parameters in this range." 
                   data-kn="ಈ ದೂರ ಮತ್ತು ವೈದ್ಯಕೀಯ ವಿಭಾಗಕ್ಕೆ ಹೊಂದುವ ಯಾವುದೇ ಆಸ್ಪತ್ರೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ.">
                   No hospitals matching the distance and speciality parameters in this range.
                </p>
            </div>
        `;
        if (window.lucide) window.lucide.createIcons();
        translateDOM();
        return;
    }

    listViewport.innerHTML = '';

    // Custom clinical red marker icon for hospitals
    const redCrossIcon = L.divIcon({
        className: 'hospital-marker-custom',
        html: `
            <div style="background: white; border: 2px solid var(--color-navy); width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 8px rgba(0,0,0,0.15);">
                <span style="color: var(--color-red); font-weight: 800; font-size: 1rem; font-family:var(--font-heading);">+</span>
            </div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 14]
    });

    // Populate Sidebar and Map
    filteredHospitals.forEach(h => {
        // 1. Add Marker to Map
        const marker = L.marker([h.latitude, h.longitude], { icon: redCrossIcon })
            .addTo(markersGroup);
        
        const popupContent = `
            <div style="min-width: 150px;">
                <h4>${isEn ? h.name : h.name_kn}</h4>
                <p>${isEn ? h.area : h.area_kn} • ⭐ ${h.rating}</p>
                <p style="font-weight: 600; color: var(--color-green-dark);">${h.distance} km away</p>
                <a href="https://www.google.com/maps/dir/?api=1&destination=${h.latitude},${h.longitude}" 
                   target="_blank" 
                   style="background: var(--color-navy); color: white; display: block; text-align: center; padding: 4px 8px; border-radius: 4px; font-weight: 600; text-decoration: none; font-size: 0.75rem; margin-top: 4px;">
                   ${t('get_directions')}
                </a>
            </div>
        `;
        marker.bindPopup(popupContent);

        // Map marker click syncs with sidebar selection
        marker.on('click', () => {
            highlightSidebarCard(h.id);
        });

        // 2. Append Card element to Sidebar
        const card = document.createElement('div');
        card.className = `hospital-list-card fade-in-up ${activeHospitalId === h.id ? 'active' : ''}`;
        card.id = `hospital-card-${h.id}`;
        card.innerHTML = `
            <div class="hospital-card-header">
                <div>
                    <h3 class="hospital-card-name">${isEn ? h.name : h.name_kn}</h3>
                    <span class="hospital-card-area">
                        <i data-lucide="map-pin" style="width: 12px; height: 12px; display:inline-block; vertical-align: middle; margin-right: 2px;"></i>
                        ${isEn ? h.area : h.area_kn}
                    </span>
                </div>
                <div style="display:flex; flex-direction:column; align-items:flex-end; gap: 4px;">
                    <span class="badge badge-rating">⭐ ${h.rating}</span>
                    <span style="font-size: 0.8rem; font-weight: 700; color: var(--color-navy);">${h.distance} km</span>
                </div>
            </div>
            
            <p class="hospital-card-specialities">
                <strong>${isEn ? 'Specialities:' : 'ವಿಭಾಗಗಳು:'}</strong> 
                ${isEn ? h.specialities : h.specialities_kn}
            </p>
            
            <div class="hospital-card-footer">
                <a href="tel:${h.phone}" class="hospital-card-phone">
                    <i data-lucide="phone"></i>
                    ${h.phone}
                </a>
                
                <div style="display: flex; gap: 8px;">
                    <a href="https://www.google.com/maps/dir/?api=1&destination=${h.latitude},${h.longitude}" 
                       target="_blank" 
                       class="btn btn-outline" 
                       style="padding: 6px 12px; font-size: 0.75rem;">
                        <i data-lucide="navigation" style="width:12px; height:12px;"></i>
                        <span data-en="Directions" data-kn="ಮಾರ್ಗಸೂಚಿ">Directions</span>
                    </a>
                </div>
            </div>
            
            ${h.is_24_7 === 1 ? `<span class="badge badge-247" style="position: absolute; top: 16px; right: 80px;">24/7</span>` : ''}
        `;

        // Card click handles panning and zooming leaflet map
        card.addEventListener('click', (e) => {
            // Ignore if clicking direct phone/directions anchor tags
            if (e.target.closest('a') || e.target.closest('button')) {
                return;
            }
            
            selectHospital(h, marker);
        });

        listViewport.appendChild(card);
    });

    if (window.lucide) {
        window.lucide.createIcons();
    }
    translateDOM();
}

// Selects hospital, pans map, highlights active element
function selectHospital(h, marker) {
    activeHospitalId = h.id;
    
    // fly to map coordinate
    if (mapInstance) {
        mapInstance.flyTo([h.latitude, h.longitude], 15, {
            animate: true,
            duration: 1.5
        });
    }

    // open popup
    if (marker) {
        setTimeout(() => {
            marker.openPopup();
        }, 1200);
    }

    // highlight card in sidebar
    highlightSidebarCard(h.id);
}

function highlightSidebarCard(id) {
    // Remove active state from all cards
    const cards = document.querySelectorAll('.hospital-list-card');
    cards.forEach(card => card.classList.remove('active'));

    const activeCard = document.getElementById(`hospital-card-${id}`);
    if (activeCard) {
        activeCard.classList.add('active');
        activeCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}
