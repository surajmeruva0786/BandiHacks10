/**
 * Shared Storage Utility for Cross-Page Data Access
 * Handles localStorage operations and data synchronization between pages
 */

class SharedStorage {
    static STORAGE_KEY = 'lossRequests';
    static SYNC_KEY = 'lastSync';

    /**
     * Save a new loss request 
     */
    static saveLossRequest(requestData) {
        const requests = this.getLossRequests();
        
        // Check for duplicates by ID
        const existingIndex = requests.findIndex(r => r.id === requestData.id);
        
        if (existingIndex !== -1) {
            // Update existing request instead of creating duplicate
            requests[existingIndex] = { ...requests[existingIndex], ...requestData };
            console.log(`Updated existing request ${requestData.id}`);
        } else {
            // Add new request
            requests.push(requestData);
            console.log(`Added new request ${requestData.id}`);
        }
        
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(requests));
        this.updateLastSync();
        
        // Trigger storage event for other tabs/pages
        window.dispatchEvent(new StorageEvent('storage', {
            key: this.STORAGE_KEY,
            newValue: JSON.stringify(requests)
        }));
        
        return requests;
    }

    /**
     * Get all loss requests with deduplication
     */
    static getLossRequests() {
        const requests = JSON.parse(localStorage.getItem(this.STORAGE_KEY) || '[]');
        
        // Remove duplicates by ID (keep the latest version)
        const uniqueRequests = [];
        const seenIds = new Set();
        
        // Process in reverse order to keep latest versions
        for (let i = requests.length - 1; i >= 0; i--) {
            const request = requests[i];
            if (!seenIds.has(request.id)) {
                uniqueRequests.unshift(request);
                seenIds.add(request.id);
            }
        }
        
        // If we removed duplicates, update storage
        if (uniqueRequests.length !== requests.length) {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(uniqueRequests));
            console.log(`Removed ${requests.length - uniqueRequests.length} duplicate entries`);
        }
        
        return uniqueRequests;
    }

    /**
     * Update request status
     */
    static updateRequestStatus(requestId, newStatus) {
        const requests = this.getLossRequests();
        const requestIndex = requests.findIndex(r => r.id === requestId);
        
        if (requestIndex !== -1) {
            requests[requestIndex].status = newStatus;
            requests[requestIndex].statusUpdatedAt = new Date().toISOString();
            requests[requestIndex].pendingSync = true; // Mark for sync
            
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(requests));
            this.updateLastSync();
            
            // Trigger storage event
            window.dispatchEvent(new StorageEvent('storage', {
                key: this.STORAGE_KEY,
                newValue: JSON.stringify(requests)
            }));
            
            console.log(`Updated status for request ${requestId} to ${newStatus}`);
            return true;
        }
        
        console.error(`Request ${requestId} not found for status update`);
        return false;
    }

    /**
     * Get requests by status
     */
    static getRequestsByStatus(status) {
        return this.getLossRequests().filter(r => r.status === status);
    }

    /**
     * Get statistics
     */
    static getStats() {
        const requests = this.getLossRequests();
        return {
            total: requests.length,
            pending: requests.filter(r => r.status === 'pending').length,
            approved: requests.filter(r => r.status === 'approved').length,
            rejected: requests.filter(r => r.status === 'rejected').length
        };
    }

    /**
     * Update last sync timestamp
     */
    static updateLastSync() {
        localStorage.setItem(this.SYNC_KEY, new Date().toISOString());
    }

    /**
     * Get last sync timestamp
     */
    static getLastSync() {
        return localStorage.getItem(this.SYNC_KEY);
    }

    /**
     * Clear all data (for testing/debugging)
     */
    static clearAll() {
        localStorage.removeItem(this.STORAGE_KEY);
        localStorage.removeItem(this.SYNC_KEY);
        console.log('Cleared all stored data');
    }

    /**
     * Setup cross-page synchronization
     */
    static setupCrossPageSync(callback) {
        window.addEventListener('storage', (e) => {
            if (e.key === this.STORAGE_KEY) {
                console.log('Data updated in another tab/page');
                if (callback) callback();
            }
        });
    }
}

// Export for use in other files
window.SharedStorage = SharedStorage;