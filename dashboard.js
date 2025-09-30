// Government dashboard JavaScript
// Uses localStorage for data persistence
// GOOGLE SHEETS INTEGRATION: To sync with Google Sheets, uncomment the SheetsAPI calls below

let dashboardMap;
let currentRequests = [];
let selectedRequestId = null;

document.addEventListener('DOMContentLoaded', async function() {
    initDashboardMap();
    await loadRequests();
    setupEventListeners();
    updateStats();
});

function initDashboardMap() {
    // Initialize map for dashboard
    dashboardMap = L.map('dashboardMap').setView([20.5937, 78.9629], 5);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(dashboardMap);

    // Load conflict hotspots data
    loadDashboardHotspots();
}

function loadDashboardHotspots() {
    // Use same conflict data as main map
    const conflictData = [
        { lat: 28.6139, lng: 77.2090, risk: 'high', village: 'Delhi Region', riskScore: 85 },
        { lat: 19.0760, lng: 72.8777, risk: 'medium', village: 'Mumbai Region', riskScore: 65 },
        { lat: 13.0827, lng: 80.2707, risk: 'low', village: 'Chennai Region', riskScore: 30 },
        { lat: 22.5726, lng: 88.3639, risk: 'high', village: 'Kolkata Region', riskScore: 90 },
        { lat: 12.9716, lng: 77.5946, risk: 'medium', village: 'Bangalore Region', riskScore: 70 }
    ];

    conflictData.forEach(location => {
        const color = getRiskColor(location.risk);
        L.circleMarker([location.lat, location.lng], {
            color: color,
            fillColor: color,
            fillOpacity: 0.7,
            radius: Math.max(8, location.riskScore / 10)
        }).addTo(dashboardMap).bindPopup(`
            <h4>${location.village}</h4>
            <p><strong>Risk:</strong> ${location.risk.toUpperCase()}</p>
            <p><strong>Score:</strong> ${location.riskScore}/100</p>
        `);
    });
}

function getRiskColor(risk) {
    switch(risk) {
        case 'high': return '#dc3545';
        case 'medium': return '#ffc107';
        case 'low': return '#28a745';
        default: return '#6c757d';
    }
}

function setupEventListeners() {
    document.getElementById('statusFilter').addEventListener('change', filterRequests);
    document.getElementById('searchFilter').addEventListener('input', filterRequests);
}

async function loadRequests() {
    try {
        // GOOGLE SHEETS INTEGRATION: Replace localStorage with API call
        // Example: currentRequests = await SheetsAPI.getLossRequests();
        
        // Load from localStorage
        currentRequests = JSON.parse(localStorage.getItem('lossRequests') || '[]');
        
        // If localStorage is empty, load sample data from test_data.json
        if (currentRequests.length === 0) {
            try {
                const response = await fetch('test_data.json');
                if (response.ok) {
                    const sampleData = await response.json();
                    currentRequests = sampleData;
                    // Save to localStorage so data persists
                    localStorage.setItem('lossRequests', JSON.stringify(currentRequests));
                    console.log('Loaded sample data from test_data.json');
                }
            } catch (loadError) {
                console.log('Could not load test_data.json, starting with empty data');
            }
        }
        
        displayRequests(currentRequests);
    } catch (error) {
        console.error('Error loading requests:', error);
        currentRequests = [];
        displayRequests(currentRequests);
    }
}

function updateStats() {
    const total = currentRequests.length;
    const pending = currentRequests.filter(r => r.status === 'pending').length;
    const approved = currentRequests.filter(r => r.status === 'approved').length;
    const rejected = currentRequests.filter(r => r.status === 'rejected').length;

    document.getElementById('totalRequests').textContent = total;
    document.getElementById('pendingRequests').textContent = pending;
    document.getElementById('approvedRequests').textContent = approved;
    document.getElementById('rejectedRequests').textContent = rejected;
}

function displayRequests(requests) {
    const tbody = document.getElementById('requestsTableBody');
    const noRequests = document.getElementById('noRequests');

    if (requests.length === 0) {
        tbody.innerHTML = '';
        noRequests.style.display = 'block';
        return;
    }

    noRequests.style.display = 'none';
    
    // Clear existing rows
    tbody.innerHTML = '';
    
    // Create rows using safe DOM methods to prevent XSS
    requests.forEach(request => {
        const row = document.createElement('tr');
        
        // ID column
        const idCell = document.createElement('td');
        idCell.textContent = request.id;
        row.appendChild(idCell);
        
        // Name column
        const nameCell = document.createElement('td');
        nameCell.textContent = request.name;
        row.appendChild(nameCell);
        
        // Village column
        const villageCell = document.createElement('td');
        villageCell.textContent = request.village;
        row.appendChild(villageCell);
        
        // Crop Type column
        const cropCell = document.createElement('td');
        cropCell.textContent = request.cropType;
        row.appendChild(cropCell);
        
        // Loss Amount column
        const amountCell = document.createElement('td');
        amountCell.textContent = `₹${request.lossAmount.toLocaleString()}`;
        row.appendChild(amountCell);
        
        // Loss Weight column
        const weightCell = document.createElement('td');
        weightCell.textContent = `${request.lossWeight} kg`;
        row.appendChild(weightCell);
        
        // Date column
        const dateCell = document.createElement('td');
        dateCell.textContent = new Date(request.dateOccurred).toLocaleDateString();
        row.appendChild(dateCell);
        
        // Status column
        const statusCell = document.createElement('td');
        const statusBadge = document.createElement('span');
        statusBadge.className = `status-badge ${request.status}`;
        statusBadge.textContent = request.status.toUpperCase();
        statusCell.appendChild(statusBadge);
        row.appendChild(statusCell);
        
        // Actions column
        const actionsCell = document.createElement('td');
        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'action-buttons';
        
        const viewBtn = document.createElement('button');
        viewBtn.className = 'btn btn-secondary';
        viewBtn.textContent = 'View';
        viewBtn.addEventListener('click', () => viewRequest(request.id));
        actionsDiv.appendChild(viewBtn);
        
        if (request.status === 'pending') {
            const approveBtn = document.createElement('button');
            approveBtn.className = 'btn btn-success';
            approveBtn.textContent = 'Approve';
            approveBtn.addEventListener('click', () => updateRequestStatus(request.id, 'approved'));
            actionsDiv.appendChild(approveBtn);
            
            const rejectBtn = document.createElement('button');
            rejectBtn.className = 'btn btn-danger';
            rejectBtn.textContent = 'Reject';
            rejectBtn.addEventListener('click', () => updateRequestStatus(request.id, 'rejected'));
            actionsDiv.appendChild(rejectBtn);
        }
        
        actionsCell.appendChild(actionsDiv);
        row.appendChild(actionsCell);
        
        tbody.appendChild(row);
    });
}

function filterRequests() {
    const statusFilter = document.getElementById('statusFilter').value;
    const searchFilter = document.getElementById('searchFilter').value.toLowerCase();

    let filtered = currentRequests;

    if (statusFilter !== 'all') {
        filtered = filtered.filter(r => r.status === statusFilter);
    }

    if (searchFilter) {
        filtered = filtered.filter(r => 
            r.name.toLowerCase().includes(searchFilter) ||
            r.village.toLowerCase().includes(searchFilter)
        );
    }

    displayRequests(filtered);
}

function viewRequest(requestId) {
    const request = currentRequests.find(r => r.id === requestId);
    if (!request) return;

    selectedRequestId = requestId;

    // Populate modal
    document.getElementById('modalRefId').textContent = request.id;
    document.getElementById('modalName').textContent = request.name;
    document.getElementById('modalVillage').textContent = request.village;
    document.getElementById('modalCropType').textContent = request.cropType;
    document.getElementById('modalLoss').textContent = `₹${request.lossAmount.toLocaleString()} / ${request.lossWeight} kg`;
    document.getElementById('modalDate').textContent = new Date(request.dateOccurred).toLocaleDateString();
    document.getElementById('modalDescription').textContent = request.description;
    document.getElementById('modalStatus').textContent = request.status.toUpperCase();
    document.getElementById('modalStatus').className = `status-badge ${request.status}`;

    // Show/hide action buttons based on status
    const approveBtn = document.getElementById('approveBtn');
    const rejectBtn = document.getElementById('rejectBtn');
    
    // Remove old event listeners by cloning buttons
    const newApproveBtn = approveBtn.cloneNode(true);
    const newRejectBtn = rejectBtn.cloneNode(true);
    approveBtn.parentNode.replaceChild(newApproveBtn, approveBtn);
    rejectBtn.parentNode.replaceChild(newRejectBtn, rejectBtn);
    
    if (request.status === 'pending') {
        newApproveBtn.style.display = 'inline-block';
        newRejectBtn.style.display = 'inline-block';
        
        // Add event listeners for approve/reject
        newApproveBtn.addEventListener('click', () => updateRequestStatus(selectedRequestId, 'approved'));
        newRejectBtn.addEventListener('click', () => updateRequestStatus(selectedRequestId, 'rejected'));
    } else {
        newApproveBtn.style.display = 'none';
        newRejectBtn.style.display = 'none';
    }

    document.getElementById('requestModal').style.display = 'block';
}

async function updateRequestStatus(requestId, newStatus) {
    try {
        // GOOGLE SHEETS INTEGRATION: Replace localStorage update with API call
        // Example: const result = await SheetsAPI.updateRequestStatus(requestId, newStatus);
        
        // Update in localStorage
        const allRequests = JSON.parse(localStorage.getItem('lossRequests') || '[]');
        const requestIndex = allRequests.findIndex(r => r.id === requestId);
        
        if (requestIndex !== -1) {
            allRequests[requestIndex].status = newStatus;
            allRequests[requestIndex].statusUpdatedAt = new Date().toISOString();
            localStorage.setItem('lossRequests', JSON.stringify(allRequests));
            
            // Update current display
            const currentIndex = currentRequests.findIndex(r => r.id === requestId);
            if (currentIndex !== -1) {
                currentRequests[currentIndex].status = newStatus;
                currentRequests[currentIndex].statusUpdatedAt = new Date().toISOString();
            }

            // Refresh display
            await loadRequests();
            updateStats();
            filterRequests();

            // Close modal if it's open
            closeModal();

            alert(`Request ${requestId} has been ${newStatus}.`);
        } else {
            throw new Error('Request not found');
        }
    } catch (error) {
        console.error('Error updating request status:', error);
        alert('Error updating status: ' + error.message + '. Please try again.');
    }
}

function closeModal() {
    document.getElementById('requestModal').style.display = 'none';
    selectedRequestId = null;
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('requestModal');
    if (event.target === modal) {
        closeModal();
    }
}

// Load sample data for testing
function loadSampleData() {
    if (!confirm('This will add sample loss coverage requests. Continue?')) {
        return;
    }

    const sampleRequests = [
        {
            id: 'WCP-' + (Date.now() - 86400000 * 3) + '-001',
            name: 'Rajesh Kumar',
            village: 'Delhi Region',
            cropType: 'wheat',
            lossAmount: 15000,
            lossWeight: 500,
            description: 'Wild boars destroyed wheat crop during night',
            dateOccurred: new Date(Date.now() - 86400000 * 3).toISOString().split('T')[0],
            dateSubmitted: new Date(Date.now() - 86400000 * 3).toISOString(),
            status: 'pending'
        },
        {
            id: 'WCP-' + (Date.now() - 86400000 * 2) + '-002',
            name: 'Priya Sharma',
            village: 'Mumbai Region',
            cropType: 'rice',
            lossAmount: 25000,
            lossWeight: 800,
            description: 'Elephant herd damaged rice fields',
            dateOccurred: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
            dateSubmitted: new Date(Date.now() - 86400000 * 2).toISOString(),
            status: 'approved'
        },
        {
            id: 'WCP-' + (Date.now() - 86400000 * 1) + '-003',
            name: 'Amit Patel',
            village: 'Chennai Region',
            cropType: 'maize',
            lossAmount: 10000,
            lossWeight: 350,
            description: 'Monkeys damaged maize crop',
            dateOccurred: new Date(Date.now() - 86400000 * 1).toISOString().split('T')[0],
            dateSubmitted: new Date(Date.now() - 86400000 * 1).toISOString(),
            status: 'rejected'
        }
    ];

    const existingRequests = JSON.parse(localStorage.getItem('lossRequests') || '[]');
    const mergedRequests = [...existingRequests, ...sampleRequests];
    localStorage.setItem('lossRequests', JSON.stringify(mergedRequests));

    loadRequests();
    updateStats();
    alert('Sample data loaded successfully!');
}

// Export data as JSON
function exportData() {
    const requests = JSON.parse(localStorage.getItem('lossRequests') || '[]');
    const dataStr = JSON.stringify(requests, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `loss-requests-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
}

// Import data from JSON
function importData(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importedData = JSON.parse(e.target.result);
            if (Array.isArray(importedData)) {
                localStorage.setItem('lossRequests', JSON.stringify(importedData));
                loadRequests();
                updateStats();
                alert('Data imported successfully!');
            } else {
                alert('Invalid data format. Please upload a valid JSON array.');
            }
        } catch (error) {
            alert('Error importing data: ' + error.message);
        }
    };
    reader.readAsText(file);
}

// Reset all data
function resetData() {
    if (confirm('Are you sure you want to delete all loss coverage requests? This action cannot be undone.')) {
        localStorage.removeItem('lossRequests');
        currentRequests = [];
        loadRequests();
        updateStats();
        alert('All data has been reset.');
    }
}
