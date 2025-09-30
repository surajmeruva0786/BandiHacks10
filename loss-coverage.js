// Loss coverage form JavaScript
// Uses localStorage for data persistence
// GOOGLE SHEETS INTEGRATION: To sync with Google Sheets, uncomment the SheetsAPI calls below

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('lossForm');
    const successMessage = document.getElementById('successMessage');
    const referenceIdSpan = document.getElementById('referenceId');

    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Disable form to prevent double submission
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';
        
        try {
            // Get form data
            const formData = new FormData(form);
            const requestData = {
                id: generateRequestId(),
                name: formData.get('name'),
                village: formData.get('village'),
                cropType: formData.get('cropType'),
                lossAmount: parseFloat(formData.get('lossAmount')),
                lossWeight: parseFloat(formData.get('lossWeight')),
                description: formData.get('description'),
                dateOccurred: formData.get('dateOccurred'),
                dateSubmitted: new Date().toISOString(),
                status: 'pending'
            };

            // GOOGLE SHEETS INTEGRATION: Replace localStorage save with API call
            // Example: const result = await SheetsAPI.addLossRequest(requestData);
            
            // Save to localStorage
            const existingRequests = JSON.parse(localStorage.getItem('lossRequests') || '[]');
            existingRequests.push(requestData);
            localStorage.setItem('lossRequests', JSON.stringify(existingRequests));
            
            // Show success message
            referenceIdSpan.textContent = requestData.id;
            form.style.display = 'none';
            successMessage.style.display = 'block';

            // Scroll to success message
            successMessage.scrollIntoView({ behavior: 'smooth' });
            
            console.log('Request saved to localStorage:', requestData.id);
            
        } catch (error) {
            console.error('Error submitting request:', error);
            alert('Error submitting request: ' + error.message + '. Please try again.');
        } finally {
            // Re-enable form
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    });
});

// Generate unique request ID
function generateRequestId() {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `WCP-${timestamp}-${random}`;
}

// Get all requests from localStorage
// GOOGLE SHEETS INTEGRATION: Replace with API call
// Example: async function getAllRequests() { return await SheetsAPI.getLossRequests(); }
function getAllRequests() {
    return JSON.parse(localStorage.getItem('lossRequests') || '[]');
}
