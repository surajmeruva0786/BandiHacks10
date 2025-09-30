// AI Prediction Model JavaScript
let predictionMap;
let heatLayer;
let historicalData = [];
let userReports = [];
let predictions = [];
let isModelTrained = false;

document.addEventListener('DOMContentLoaded', function() {
    initPredictionMap();
    loadData();
    setupEventListeners();
});

function initPredictionMap() {
    // Initialize Leaflet map for predictions
    predictionMap = L.map('predictionMap').setView([20.5937, 78.9629], 5);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(predictionMap);
}

function setupEventListeners() {
    document.getElementById('trainModelBtn').addEventListener('click', trainModel);
    document.getElementById('resetModelBtn').addEventListener('click', resetPredictions);
}

async function loadData() {
    try {
        // GOOGLE SHEETS INTEGRATION: Replace data.json with API call
        // Example: historicalData = await SheetsAPI.getConflictData();
        
        // Load historical data from local file
        const response = await fetch('data.json');
        historicalData = await response.json();
        
        // GOOGLE SHEETS INTEGRATION: Replace localStorage with API call
        // Example: userReports = await SheetsAPI.getLossRequests();
        
        // Load user reports from localStorage
        userReports = JSON.parse(localStorage.getItem('lossRequests') || '[]');
        
        updateDataCounts();
        
    } catch (error) {
        console.error('Error loading data:', error);
        // Fallback to empty arrays if loading fails
        historicalData = [];
        userReports = [];
        updateDataCounts();
    }
}

function updateDataCounts() {
    document.getElementById('historicalCount').textContent = `${historicalData.length} records`;
    document.getElementById('userReportsCount').textContent = `${userReports.length} reports`;
    document.getElementById('modelStatus').textContent = isModelTrained ? 'Trained' : 'Not Trained';
}

function trainModel() {
    const trainBtn = document.getElementById('trainModelBtn');
    const btnText = trainBtn.querySelector('.btn-text');
    const btnLoading = trainBtn.querySelector('.btn-loading');
    
    // Show loading state
    btnText.style.display = 'none';
    btnLoading.style.display = 'inline';
    trainBtn.disabled = true;
    
    // Simulate training delay
    setTimeout(() => {
        performPredictionCalculations();
        updatePredictionMap();
        updateResultsTable();
        
        isModelTrained = true;
        updateDataCounts();
        
        // Reset button state
        btnText.style.display = 'inline';
        btnLoading.style.display = 'none';
        trainBtn.disabled = false;
        
        alert('Model training completed! Updated predictions are now available.');
    }, 2000);
}

function performPredictionCalculations() {
    predictions = [];
    
    // Create a map to aggregate reports by village
    const villageReports = {};
    userReports.forEach(report => {
        if (!villageReports[report.village]) {
            villageReports[report.village] = 0;
        }
        villageReports[report.village]++;
    });
    
    // Process each historical location
    historicalData.forEach(location => {
        const pastEvents = Math.floor(Math.random() * 10) + 1; // Simulate historical events count
        const recentReports = villageReports[location.village] || 0;
        
        // Apply the given formula
        const riskScore = Math.floor((pastEvents * 0.6 + recentReports * 0.4) % 100);
        
        let riskLevel;
        if (riskScore >= 70) {
            riskLevel = 'high';
        } else if (riskScore >= 35) {
            riskLevel = 'medium';
        } else {
            riskLevel = 'low';
        }
        
        predictions.push({
            id: location.id,
            village: location.village,
            lat: location.lat,
            lng: location.lng,
            pastEvents: pastEvents,
            userReports: recentReports,
            riskScore: riskScore,
            riskLevel: riskLevel,
            animalType: location.animalType,
            confidence: Math.floor(Math.random() * 30) + 70 // 70-100% confidence
        });
    });
    
    // Add any villages from user reports that aren't in historical data
    Object.keys(villageReports).forEach(village => {
        if (!predictions.find(p => p.village === village)) {
            const pastEvents = Math.floor(Math.random() * 5); // Lower for new areas
            const recentReports = villageReports[village];
            const riskScore = Math.floor((pastEvents * 0.6 + recentReports * 0.4) % 100);
            
            let riskLevel;
            if (riskScore >= 70) {
                riskLevel = 'high';
            } else if (riskScore >= 35) {
                riskLevel = 'medium';
            } else {
                riskLevel = 'low';
            }
            
            predictions.push({
                id: `new_${Date.now()}`,
                village: village,
                lat: 20.5937 + (Math.random() - 0.5) * 10, // Random coordinates around center
                lng: 78.9629 + (Math.random() - 0.5) * 10,
                pastEvents: pastEvents,
                userReports: recentReports,
                riskScore: riskScore,
                riskLevel: riskLevel,
                animalType: 'Unknown',
                confidence: Math.floor(Math.random() * 20) + 60 // 60-80% for new areas
            });
        }
    });
}

function updatePredictionMap() {
    // Remove existing heat layer
    if (heatLayer) {
        predictionMap.removeLayer(heatLayer);
    }
    
    // Clear existing markers
    predictionMap.eachLayer(layer => {
        if (layer instanceof L.CircleMarker) {
            predictionMap.removeLayer(layer);
        }
    });
    
    // Prepare heat map data
    const heatData = predictions.map(prediction => [
        prediction.lat,
        prediction.lng,
        prediction.riskScore / 100 // Normalize to 0-1 for heat intensity
    ]);
    
    // Create heat layer
    heatLayer = L.heatLayer(heatData, {
        radius: 40,
        blur: 25,
        maxZoom: 10,
        gradient: {
            0.0: '#28a745',
            0.35: '#ffc107', 
            0.7: '#dc3545'
        }
    }).addTo(predictionMap);
    
    // Add markers with popups for interaction
    predictions.forEach(prediction => {
        const color = getRiskColor(prediction.riskLevel);
        const marker = L.circleMarker([prediction.lat, prediction.lng], {
            color: color,
            fillColor: color,
            fillOpacity: 0.8,
            radius: 6,
            weight: 2
        }).addTo(predictionMap);
        
        marker.bindPopup(`
            <div class="popup-content">
                <h4>${prediction.village}</h4>
                <p><strong>Risk Score:</strong> ${prediction.riskScore}/100</p>
                <p><strong>Risk Level:</strong> ${prediction.riskLevel.toUpperCase()}</p>
                <p><strong>Primary Animal:</strong> ${prediction.animalType}</p>
                <p><strong>Confidence:</strong> ${prediction.confidence}%</p>
                <p><strong>Historical Events:</strong> ${prediction.pastEvents}</p>
                <p><strong>Recent Reports:</strong> ${prediction.userReports}</p>
            </div>
        `);
    });
}

function updateResultsTable() {
    const tbody = document.getElementById('resultsTableBody');
    
    if (predictions.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="no-data">No predictions available</td></tr>';
        return;
    }
    
    // Sort predictions by risk score (highest first)
    const sortedPredictions = [...predictions].sort((a, b) => b.riskScore - a.riskScore);
    
    tbody.innerHTML = sortedPredictions.map(prediction => `
        <tr>
            <td>${prediction.village}</td>
            <td>${prediction.pastEvents}</td>
            <td>${prediction.userReports}</td>
            <td>${prediction.riskScore}/100</td>
            <td><span class="status-badge ${prediction.riskLevel}">${prediction.riskLevel.toUpperCase()}</span></td>
            <td>${prediction.animalType}</td>
            <td>${prediction.confidence}%</td>
        </tr>
    `).join('');
}

function resetPredictions() {
    if (confirm('Are you sure you want to reset all predictions? This will clear the current model.')) {
        predictions = [];
        isModelTrained = false;
        
        // Remove heat layer
        if (heatLayer) {
            predictionMap.removeLayer(heatLayer);
            heatLayer = null;
        }
        
        // Clear map markers
        predictionMap.eachLayer(layer => {
            if (layer instanceof L.CircleMarker) {
                predictionMap.removeLayer(layer);
            }
        });
        
        // Reset table
        document.getElementById('resultsTableBody').innerHTML = 
            '<tr><td colspan="7" class="no-data">Click "Train Model" to generate predictions</td></tr>';
        
        // Update status
        updateDataCounts();
        
        alert('Predictions reset successfully. Train the model to generate new predictions.');
    }
}

function getRiskColor(riskLevel) {
    switch(riskLevel) {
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