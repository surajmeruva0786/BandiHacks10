// Community Fund JavaScript - Manages cooperative fund contributions and claims
// This uses localStorage for data persistence. For production, you can replace this with Google Sheets API
// or Apps Script integration (see inline comments marked with BACKEND INTEGRATION)

// Data structure stored in localStorage
let fundData = {
    contributions: [],
    claims: [],
    totalContributions: 0,
    totalClaimsApproved: 0
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadFundData();
    setupEventListeners();
    updateDashboard();
    displayRecentActivity();
    displayPendingClaims();
});

// Set up all event listeners
function setupEventListeners() {
    document.getElementById('contributionForm').addEventListener('submit', handleContribution);
    document.getElementById('claimForm').addEventListener('submit', handleClaim);
    document.getElementById('loadSampleBtn').addEventListener('click', loadSampleData);
    document.getElementById('exportDataBtn').addEventListener('click', exportData);
    document.getElementById('importFile').addEventListener('change', importData);
    document.getElementById('resetDataBtn').addEventListener('click', resetData);
}

// BACKEND INTEGRATION: Replace localStorage with API call to Google Sheets
// Example: async function loadFundData() { const response = await SheetsAPI.getFundData(); ... }
function loadFundData() {
    const storedData = localStorage.getItem('communityFundData');
    if (storedData) {
        fundData = JSON.parse(storedData);
    } else {
        // If no data exists, load sample data automatically
        generateSampleData();
    }
}

// Generate sample data for initial display
function generateSampleData() {
    const sampleContributions = [
        { id: 'CONT-' + (Date.now() - 86400000 * 5), name: 'Ravi Kumar', village: 'Greenfield', amount: 5000, note: 'Happy to support our community', timestamp: new Date(Date.now() - 86400000 * 5).toISOString(), date: new Date(Date.now() - 86400000 * 5).toLocaleDateString() },
        { id: 'CONT-' + (Date.now() - 86400000 * 4), name: 'Priya Sharma', village: 'Sunnyvale', amount: 3000, note: 'For the farmers', timestamp: new Date(Date.now() - 86400000 * 4).toISOString(), date: new Date(Date.now() - 86400000 * 4).toLocaleDateString() },
        { id: 'CONT-' + (Date.now() - 86400000 * 3), name: 'Amit Patel', village: 'Riverside', amount: 7500, note: 'Together we are stronger', timestamp: new Date(Date.now() - 86400000 * 3).toISOString(), date: new Date(Date.now() - 86400000 * 3).toLocaleDateString() },
        { id: 'CONT-' + (Date.now() - 86400000 * 2), name: 'Sita Devi', village: 'Greenfield', amount: 2000, note: '', timestamp: new Date(Date.now() - 86400000 * 2).toISOString(), date: new Date(Date.now() - 86400000 * 2).toLocaleDateString() },
        { id: 'CONT-' + (Date.now() - 86400000 * 1), name: 'Rajesh Singh', village: 'Hillview', amount: 4500, note: 'Community first', timestamp: new Date(Date.now() - 86400000 * 1).toISOString(), date: new Date(Date.now() - 86400000 * 1).toLocaleDateString() }
    ];
    
    const sampleClaims = [
        { id: 'CLM-' + (Date.now() - 86400000 * 2), name: 'Mohan Reddy', village: 'Riverside', damageType: 'wildlife', cropAffected: 'Rice', damageArea: 2.5, reliefAmount: 8000, description: 'Wild boars destroyed 2.5 acres of rice crop during night', status: 'approved', timestamp: new Date(Date.now() - 86400000 * 2).toISOString(), date: new Date(Date.now() - 86400000 * 2).toLocaleDateString(), approvedAt: new Date(Date.now() - 86400000 * 1).toISOString() },
        { id: 'CLM-' + (Date.now() - 86400000 * 1), name: 'Lakshmi Bai', village: 'Sunnyvale', damageType: 'weather', cropAffected: 'Wheat', damageArea: 1.8, reliefAmount: 5500, description: 'Heavy rainfall damaged wheat crop before harvest', status: 'pending', timestamp: new Date(Date.now() - 86400000 * 1).toISOString(), date: new Date(Date.now() - 86400000 * 1).toLocaleDateString() },
        { id: 'CLM-' + Date.now(), name: 'Kumar Das', village: 'Hillview', damageType: 'pest', cropAffected: 'Maize', damageArea: 3.2, reliefAmount: 9500, description: 'Locust swarm destroyed entire maize field', status: 'pending', timestamp: new Date().toISOString(), date: new Date().toLocaleDateString() }
    ];
    
    fundData.contributions = sampleContributions;
    fundData.claims = sampleClaims;
    fundData.totalContributions = sampleContributions.reduce((sum, c) => sum + c.amount, 0);
    fundData.totalClaimsApproved = sampleClaims.filter(c => c.status === 'approved').reduce((sum, c) => sum + c.reliefAmount, 0);
    
    saveFundData();
    console.log('Generated sample community fund data');
}

// BACKEND INTEGRATION: Replace localStorage with API call to save to Google Sheets
// Example: async function saveFundData() { await SheetsAPI.saveFundData(fundData); }
function saveFundData() {
    localStorage.setItem('communityFundData', JSON.stringify(fundData));
}

// Handle contribution form submission
function handleContribution(e) {
    e.preventDefault();
    
    const contribution = {
        id: 'CONT-' + Date.now(),
        name: document.getElementById('contributorName').value,
        village: document.getElementById('contributorVillage').value,
        amount: parseFloat(document.getElementById('contributionAmount').value),
        note: document.getElementById('contributionNote').value,
        timestamp: new Date().toISOString(),
        date: new Date().toLocaleDateString()
    };
    
    // BACKEND INTEGRATION: Replace with API call
    // Example: await SheetsAPI.addContribution(contribution);
    fundData.contributions.push(contribution);
    fundData.totalContributions += contribution.amount;
    
    saveFundData();
    updateDashboard();
    displayRecentActivity();
    
    // Reset form and show success
    e.target.reset();
    showNotification('Contribution Successful!', `Thank you ${contribution.name}! ₹${contribution.amount} has been added to the fund.`, 'success');
}

// Handle claim form submission
function handleClaim(e) {
    e.preventDefault();
    
    const claim = {
        id: 'CLM-' + Date.now(),
        name: document.getElementById('claimantName').value,
        village: document.getElementById('claimantVillage').value,
        damageType: document.getElementById('damageType').value,
        cropAffected: document.getElementById('cropAffected').value,
        damageArea: parseFloat(document.getElementById('damageArea').value),
        reliefAmount: parseFloat(document.getElementById('reliefAmount').value),
        description: document.getElementById('damageDescription').value,
        status: 'pending',
        timestamp: new Date().toISOString(),
        date: new Date().toLocaleDateString()
    };
    
    // BACKEND INTEGRATION: Replace with API call
    // Example: await SheetsAPI.addClaim(claim);
    fundData.claims.push(claim);
    
    saveFundData();
    updateDashboard();
    displayRecentActivity();
    displayPendingClaims();
    
    // Reset form and show success
    e.target.reset();
    showNotification('Claim Submitted!', `Your claim #${claim.id} has been submitted for review.`, 'info');
}

// Update dashboard statistics
function updateDashboard() {
    // Calculate statistics
    const pendingClaims = fundData.claims.filter(c => c.status === 'pending').length;
    const approvedClaims = fundData.claims.filter(c => c.status === 'approved');
    const totalApproved = approvedClaims.reduce((sum, c) => sum + c.reliefAmount, 0);
    const availableBalance = fundData.totalContributions - totalApproved;
    
    // Update display
    document.getElementById('totalContributions').textContent = `₹${fundData.totalContributions.toLocaleString()}`;
    document.getElementById('totalClaimsApproved').textContent = `₹${totalApproved.toLocaleString()}`;
    document.getElementById('availableBalance').textContent = `₹${availableBalance.toLocaleString()}`;
    document.getElementById('pendingClaimsCount').textContent = pendingClaims;
}

// Display recent activity feed
function displayRecentActivity() {
    const activityFeed = document.getElementById('activityFeed');
    
    // Combine contributions and claims
    const allActivity = [
        ...fundData.contributions.map(c => ({ ...c, type: 'contribution' })),
        ...fundData.claims.map(c => ({ ...c, type: 'claim' }))
    ];
    
    // Sort by timestamp (newest first)
    allActivity.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    // Show only last 10
    const recentActivity = allActivity.slice(0, 10);
    
    if (recentActivity.length === 0) {
        activityFeed.innerHTML = '<p class="no-activity">No recent activity. Be the first to contribute!</p>';
        return;
    }
    
    activityFeed.innerHTML = recentActivity.map(activity => {
        if (activity.type === 'contribution') {
            return `
                <div class="activity-item contribution-item">
                    <div class="activity-icon">💰</div>
                    <div class="activity-details">
                        <p class="activity-title"><strong>${activity.name}</strong> from ${activity.village}</p>
                        <p class="activity-amount">Contributed ₹${activity.amount.toLocaleString()}</p>
                        ${activity.note ? `<p class="activity-note">"${activity.note}"</p>` : ''}
                        <p class="activity-time">${formatTimeAgo(activity.timestamp)}</p>
                    </div>
                </div>
            `;
        } else {
            const statusIcon = activity.status === 'approved' ? '✅' : activity.status === 'rejected' ? '❌' : '⏳';
            return `
                <div class="activity-item claim-item ${activity.status}">
                    <div class="activity-icon">${statusIcon}</div>
                    <div class="activity-details">
                        <p class="activity-title"><strong>${activity.name}</strong> from ${activity.village}</p>
                        <p class="activity-amount">Claimed ₹${activity.reliefAmount.toLocaleString()} - ${activity.status}</p>
                        <p class="activity-description">${activity.damageType} damage to ${activity.cropAffected}</p>
                        <p class="activity-time">${formatTimeAgo(activity.timestamp)}</p>
                    </div>
                </div>
            `;
        }
    }).join('');
}

// Display pending claims for admin review
function displayPendingClaims() {
    const pendingClaimsList = document.getElementById('pendingClaimsList');
    const pendingClaims = fundData.claims.filter(c => c.status === 'pending');
    
    if (pendingClaims.length === 0) {
        pendingClaimsList.innerHTML = '<p class="no-claims">No pending claims at the moment</p>';
        return;
    }
    
    pendingClaimsList.innerHTML = pendingClaims.map(claim => `
        <div class="claim-card" data-claim-id="${claim.id}">
            <div class="claim-header">
                <h4>${claim.name} - ${claim.village}</h4>
                <span class="claim-id">#${claim.id}</span>
            </div>
            <div class="claim-body">
                <div class="claim-info">
                    <p><strong>Type:</strong> ${claim.damageType}</p>
                    <p><strong>Crop:</strong> ${claim.cropAffected}</p>
                    <p><strong>Area:</strong> ${claim.damageArea} acres</p>
                    <p><strong>Amount Requested:</strong> ₹${claim.reliefAmount.toLocaleString()}</p>
                </div>
                <p class="claim-description"><strong>Description:</strong> ${claim.description}</p>
                <p class="claim-date">Submitted: ${claim.date}</p>
            </div>
            <div class="claim-actions">
                <button class="btn btn-success" onclick="approveClaim('${claim.id}')">Approve</button>
                <button class="btn btn-danger" onclick="rejectClaim('${claim.id}')">Reject</button>
            </div>
        </div>
    `).join('');
}

// Approve a claim
// BACKEND INTEGRATION: Replace with API call to update claim status in Google Sheets
// Example: async function approveClaim(claimId) { await SheetsAPI.updateClaimStatus(claimId, 'approved'); }
function approveClaim(claimId) {
    const claim = fundData.claims.find(c => c.id === claimId);
    if (!claim) return;
    
    const availableBalance = fundData.totalContributions - fundData.claims.filter(c => c.status === 'approved').reduce((sum, c) => sum + c.reliefAmount, 0);
    
    if (claim.reliefAmount > availableBalance) {
        showNotification('Insufficient Funds', `Cannot approve claim. Available balance (₹${availableBalance.toLocaleString()}) is less than requested amount (₹${claim.reliefAmount.toLocaleString()}).`, 'error');
        return;
    }
    
    claim.status = 'approved';
    claim.approvedAt = new Date().toISOString();
    fundData.totalClaimsApproved += claim.reliefAmount;
    
    saveFundData();
    updateDashboard();
    displayRecentActivity();
    displayPendingClaims();
    
    showNotification('Claim Approved', `Claim #${claimId} for ₹${claim.reliefAmount.toLocaleString()} has been approved.`, 'success');
}

// Reject a claim
// BACKEND INTEGRATION: Replace with API call to update claim status in Google Sheets
// Example: async function rejectClaim(claimId) { await SheetsAPI.updateClaimStatus(claimId, 'rejected'); }
function rejectClaim(claimId) {
    const claim = fundData.claims.find(c => c.id === claimId);
    if (!claim) return;
    
    claim.status = 'rejected';
    claim.rejectedAt = new Date().toISOString();
    
    saveFundData();
    updateDashboard();
    displayRecentActivity();
    displayPendingClaims();
    
    showNotification('Claim Rejected', `Claim #${claimId} has been rejected.`, 'info');
}

// Load sample data for demonstration
function loadSampleData() {
    if (!confirm('This will load sample data. Any existing data will be preserved. Continue?')) {
        return;
    }
    
    const sampleContributions = [
        { id: 'CONT-' + (Date.now() - 86400000 * 5), name: 'Ravi Kumar', village: 'Greenfield', amount: 5000, note: 'Happy to support our community', timestamp: new Date(Date.now() - 86400000 * 5).toISOString(), date: new Date(Date.now() - 86400000 * 5).toLocaleDateString() },
        { id: 'CONT-' + (Date.now() - 86400000 * 4), name: 'Priya Sharma', village: 'Sunnyvale', amount: 3000, note: 'For the farmers', timestamp: new Date(Date.now() - 86400000 * 4).toISOString(), date: new Date(Date.now() - 86400000 * 4).toLocaleDateString() },
        { id: 'CONT-' + (Date.now() - 86400000 * 3), name: 'Amit Patel', village: 'Riverside', amount: 7500, note: 'Together we are stronger', timestamp: new Date(Date.now() - 86400000 * 3).toISOString(), date: new Date(Date.now() - 86400000 * 3).toLocaleDateString() },
        { id: 'CONT-' + (Date.now() - 86400000 * 2), name: 'Sita Devi', village: 'Greenfield', amount: 2000, note: '', timestamp: new Date(Date.now() - 86400000 * 2).toISOString(), date: new Date(Date.now() - 86400000 * 2).toLocaleDateString() },
        { id: 'CONT-' + (Date.now() - 86400000 * 1), name: 'Rajesh Singh', village: 'Hillview', amount: 4500, note: 'Community first', timestamp: new Date(Date.now() - 86400000 * 1).toISOString(), date: new Date(Date.now() - 86400000 * 1).toLocaleDateString() }
    ];
    
    const sampleClaims = [
        { id: 'CLM-' + (Date.now() - 86400000 * 2), name: 'Mohan Reddy', village: 'Riverside', damageType: 'wildlife', cropAffected: 'Rice', damageArea: 2.5, reliefAmount: 8000, description: 'Wild boars destroyed 2.5 acres of rice crop during night', status: 'approved', timestamp: new Date(Date.now() - 86400000 * 2).toISOString(), date: new Date(Date.now() - 86400000 * 2).toLocaleDateString(), approvedAt: new Date(Date.now() - 86400000 * 1).toISOString() },
        { id: 'CLM-' + (Date.now() - 86400000 * 1), name: 'Lakshmi Nair', village: 'Sunnyvale', damageType: 'weather', cropAffected: 'Wheat', damageArea: 1.0, reliefAmount: 3500, description: 'Heavy rain damaged wheat crop', status: 'pending', timestamp: new Date(Date.now() - 86400000 * 1).toISOString(), date: new Date(Date.now() - 86400000 * 1).toLocaleDateString() },
        { id: 'CLM-' + (Date.now() - 3600000), name: 'Suresh Yadav', village: 'Greenfield', damageType: 'wildlife', cropAffected: 'Maize', damageArea: 1.5, reliefAmount: 5000, description: 'Elephants trampled maize field', status: 'pending', timestamp: new Date(Date.now() - 3600000).toISOString(), date: new Date(Date.now() - 3600000).toLocaleDateString() }
    ];
    
    // Add sample data without duplicating
    sampleContributions.forEach(contribution => {
        if (!fundData.contributions.find(c => c.id === contribution.id)) {
            fundData.contributions.push(contribution);
            fundData.totalContributions += contribution.amount;
        }
    });
    
    sampleClaims.forEach(claim => {
        if (!fundData.claims.find(c => c.id === claim.id)) {
            fundData.claims.push(claim);
            if (claim.status === 'approved') {
                fundData.totalClaimsApproved += claim.reliefAmount;
            }
        }
    });
    
    saveFundData();
    updateDashboard();
    displayRecentActivity();
    displayPendingClaims();
    
    showNotification('Sample Data Loaded', 'Sample contributions and claims have been added to demonstrate the system.', 'success');
}

// Export data as JSON
function exportData() {
    const dataStr = JSON.stringify(fundData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `community-fund-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showNotification('Data Exported', 'Fund data has been downloaded as JSON file.', 'success');
}

// Import data from JSON
function importData(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(event) {
        try {
            const importedData = JSON.parse(event.target.result);
            
            if (!importedData.contributions || !importedData.claims) {
                throw new Error('Invalid data format');
            }
            
            if (confirm('This will replace current data with imported data. Continue?')) {
                fundData = importedData;
                saveFundData();
                updateDashboard();
                displayRecentActivity();
                displayPendingClaims();
                showNotification('Data Imported', 'Fund data has been successfully imported.', 'success');
            }
        } catch (error) {
            showNotification('Import Failed', 'Invalid JSON file format. Please check the file and try again.', 'error');
        }
    };
    reader.readAsText(file);
    
    // Reset file input
    e.target.value = '';
}

// Reset all data
function resetData() {
    if (!confirm('This will permanently delete all contributions and claims. This action cannot be undone. Are you sure?')) {
        return;
    }
    
    fundData = {
        contributions: [],
        claims: [],
        totalContributions: 0,
        totalClaimsApproved: 0
    };
    
    saveFundData();
    updateDashboard();
    displayRecentActivity();
    displayPendingClaims();
    
    showNotification('Data Reset', 'All fund data has been cleared.', 'info');
}

// Utility function to format time ago
function formatTimeAgo(timestamp) {
    const now = new Date();
    const past = new Date(timestamp);
    const diffInSeconds = Math.floor((now - past) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    return past.toLocaleDateString();
}

// Show notification
function showNotification(title, message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <h4>${title}</h4>
            <p>${message}</p>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 4000);
}
