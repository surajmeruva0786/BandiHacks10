// Main application JavaScript
let map;
let conflictData = [];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initMap();
    loadConflictData();
});

// Initialize Leaflet map
function initMap() {
    // Center map on India (approximate coordinates)
    map = L.map('map').setView([20.5937, 78.9629], 5);

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Load and display conflict hotspots
    loadConflictHotspots();
}

// Load mock conflict data
async function loadConflictData() {
    try {
        const response = await fetch('data.json');
        conflictData = await response.json();
        displayConflictHotspots();
    } catch (error) {
        console.error('Error loading conflict data:', error);
        // Fallback to mock data if file doesn't exist
        generateMockData();
    }
}

// Generate mock conflict hotspots
function generateMockData() {
    conflictData = [
        {
            id: 1,
            lat: 28.6139,
            lng: 77.2090,
            risk: 'high',
            village: 'Delhi Region',
            animalType: 'Nilgai',
            riskScore: 85
        },
        {
            id: 2,
            lat: 19.0760,
            lng: 72.8777,
            risk: 'medium',
            village: 'Mumbai Region',
            animalType: 'Wild Boar',
            riskScore: 65
        },
        {
            id: 3,
            lat: 13.0827,
            lng: 80.2707,
            risk: 'low',
            village: 'Chennai Region',
            animalType: 'Monkey',
            riskScore: 30
        },
        {
            id: 4,
            lat: 22.5726,
            lng: 88.3639,
            risk: 'high',
            village: 'Kolkata Region',
            animalType: 'Elephant',
            riskScore: 90
        },
        {
            id: 5,
            lat: 12.9716,
            lng: 77.5946,
            risk: 'medium',
            village: 'Bangalore Region',
            animalType: 'Leopard',
            riskScore: 70
        }
    ];
    displayConflictHotspots();
}

// Display conflict hotspots on map
function displayConflictHotspots() {
    conflictData.forEach(location => {
        const color = getRiskColor(location.risk);
        const marker = L.circleMarker([location.lat, location.lng], {
            color: color,
            fillColor: color,
            fillOpacity: 0.7,
            radius: Math.max(8, location.riskScore / 10)
        }).addTo(map);

        // Add popup with location info
        marker.bindPopup(`
            <div class="popup-content">
                <h4>${location.village}</h4>
                <p><strong>Risk Level:</strong> ${location.risk.toUpperCase()}</p>
                <p><strong>Primary Animal:</strong> ${location.animalType}</p>
                <p><strong>Risk Score:</strong> ${location.riskScore}/100</p>
            </div>
        `);
    });
}

// Get color based on risk level
function getRiskColor(risk) {
    switch(risk) {
        case 'high':
            return '#dc3545';
        case 'medium':
            return '#ffc107';
        case 'low':
            return '#28a745';
        default:
            return '#6c757d';
    }
}

// Load conflict hotspots (alias for compatibility)
function loadConflictHotspots() {
    // This function is called by initMap, actual data loading happens in loadConflictData
}