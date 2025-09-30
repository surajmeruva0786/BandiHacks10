/**
 * API Configuration and Utilities for Google Sheets Integration
 * Replace YOUR_GOOGLE_APPS_SCRIPT_URL with your deployed Google Apps Script URL
 */

const API_CONFIG = {
    BASE_URL: 'https://script.google.com/macros/s/AKfycbwI8Fm0bxSVzggIel_KxvW67cri6TrprLxN6yn9jSeeDIKvMl_o6sEkrwHe-BxfWDlj/exec', // Replace with your Apps Script Web App URL
    ENDPOINTS: {
        LOSS_REQUESTS: 'getLossRequests',
        ADD_LOSS_REQUEST: 'addLossRequest',
        UPDATE_REQUEST_STATUS: 'updateRequestStatus',
        CONFLICT_DATA: 'getConflictData',
        ADD_CONFLICT_DATA: 'addConflictData'
    }
};

/**
 * API utility functions for communicating with Google Sheets
 */
class SheetsAPI {
    
    /**
     * Make a request to the Google Apps Script API
     */
    static async makeRequest(action, data = null, additionalParams = {}) {
        const url = new URL(API_CONFIG.BASE_URL);
        url.searchParams.append('action', action);
        
        // Add additional parameters
        Object.keys(additionalParams).forEach(key => {
            url.searchParams.append(key, additionalParams[key]);
        });

        const options = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            }
        };

        // Add data if provided
        if (data) {
            const formData = new URLSearchParams();
            formData.append('data', JSON.stringify(data));
            options.body = formData;
        }

        try {
            const response = await fetch(url.toString(), options);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            
            if (result.error) {
                // Return structured error instead of throwing for certain cases
                if (result.error.includes('not found')) {
                    return { success: false, error: result.error, needsCreate: true };
                }
                throw new Error(result.error);
            }
            
            return result;
        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    }

    /**
     * Get all loss coverage requests
     */
    static async getLossRequests() {
        try {
            // First, try to sync any pending changes
            await this.syncPendingChanges();
            
            const result = await this.makeRequest(API_CONFIG.ENDPOINTS.LOSS_REQUESTS);
            const remoteData = result.data || [];
            
            // Merge with local data to handle pending sync items
            const localData = JSON.parse(localStorage.getItem('lossRequests') || '[]');
            const mergedData = this.mergeLocalAndRemoteData(localData, remoteData);
            
            // Update localStorage with merged data
            localStorage.setItem('lossRequests', JSON.stringify(mergedData));
            
            return mergedData;
        } catch (error) {
            console.error('Failed to get loss requests from server, using local data:', error);
            // Fallback to localStorage for offline functionality
            const localData = JSON.parse(localStorage.getItem('lossRequests') || '[]');
            
            // Filter out duplicates by ID before returning
            const uniqueData = localData.filter((item, index, self) => 
                index === self.findIndex(t => t.id === item.id)
            );
            
            return uniqueData;
        }
    }

    /**
     * Add a new loss coverage request
     */
    static async addLossRequest(requestData, fromSync = false) {
        // Only add to localStorage if not called from sync
        if (!fromSync) {
            const localRequests = JSON.parse(localStorage.getItem('lossRequests') || '[]');
            requestData.pendingSync = true; // Mark as needing sync
            localRequests.push(requestData);
            localStorage.setItem('lossRequests', JSON.stringify(localRequests));
        }
        
        try {
            const result = await this.makeRequest(API_CONFIG.ENDPOINTS.ADD_LOSS_REQUEST, requestData);
            
            // If successful, remove pending sync flag
            const updatedRequests = JSON.parse(localStorage.getItem('lossRequests') || '[]');
            const requestIndex = updatedRequests.findIndex(r => r.id === requestData.id);
            if (requestIndex !== -1) {
                updatedRequests[requestIndex].pendingSync = false;
                localStorage.setItem('lossRequests', JSON.stringify(updatedRequests));
            }
            
            return result;
        } catch (error) {
            console.error('Failed to add loss request to sheets, keeping local copy:', error);
            
            // Return failure so sync logic can detect this
            return { 
                success: false, 
                error: error.message || 'Network error',
                message: 'Request saved locally (offline)', 
                id: requestData.id,
                offline: true
            };
        }
    }

    /**
     * Update request status
     */
    static async updateRequestStatus(requestId, newStatus) {
        // Update localStorage immediately for offline functionality
        const localRequests = JSON.parse(localStorage.getItem('lossRequests') || '[]');
        const requestIndex = localRequests.findIndex(r => r.id === requestId);
        
        if (requestIndex !== -1) {
            localRequests[requestIndex].status = newStatus;
            localRequests[requestIndex].statusUpdatedAt = new Date().toISOString();
            localRequests[requestIndex].pendingSync = true; // Mark as needing sync
            localStorage.setItem('lossRequests', JSON.stringify(localRequests));
        }
        
        try {
            const result = await this.makeRequest(
                API_CONFIG.ENDPOINTS.UPDATE_REQUEST_STATUS, 
                null, 
                { id: requestId, status: newStatus }
            );
            
            // Check if the result indicates the request wasn't found
            if (result.needsCreate) {
                return result; // Pass through the needsCreate flag
            }
            
            // If successful, remove pending sync flag
            if (requestIndex !== -1) {
                localRequests[requestIndex].pendingSync = false;
                localStorage.setItem('lossRequests', JSON.stringify(localRequests));
            }
            
            return result;
        } catch (error) {
            console.error('Failed to update request status in sheets, keeping local changes:', error);
            
            // Return failure so sync logic can detect this
            return { 
                success: false, 
                error: error.message || 'Network error',
                message: 'Status updated locally (offline)', 
                offline: true 
            };
        }
    }

    /**
     * Get conflict data
     */
    static async getConflictData() {
        try {
            const result = await this.makeRequest(API_CONFIG.ENDPOINTS.CONFLICT_DATA);
            return result.data || [];
        } catch (error) {
            console.error('Failed to get conflict data from sheets, using local data:', error);
            
            // Fallback to local data.json
            try {
                const response = await fetch('data.json');
                return await response.json();
            } catch (localError) {
                console.error('Failed to load local data:', localError);
                return [];
            }
        }
    }

    /**
     * Add conflict data
     */
    static async addConflictData(conflictData) {
        try {
            return await this.makeRequest(API_CONFIG.ENDPOINTS.ADD_CONFLICT_DATA, conflictData);
        } catch (error) {
            console.error('Failed to add conflict data to sheets:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Check if API is configured
     */
    static isConfigured() {
        return API_CONFIG.BASE_URL !== 'YOUR_GOOGLE_APPS_SCRIPT_URL';
    }

    /**
     * Sync pending changes to the server
     */
    static async syncPendingChanges() {
        const localRequests = JSON.parse(localStorage.getItem('lossRequests') || '[]');
        const pendingItems = localRequests.filter(item => item.pendingSync);
        
        if (pendingItems.length === 0) {
            return; // Nothing to sync
        }
        
        console.log(`Syncing ${pendingItems.length} pending changes...`);
        
        for (const item of pendingItems) {
            try {
                let synced = false;
                
                // Always try to add the request first if it has a dateSubmitted
                if (item.dateSubmitted) {
                    // Temporarily remove pendingSync to avoid infinite recursion
                    const originalPendingSync = item.pendingSync;
                    item.pendingSync = false;
                    
                    const addResult = await this.addLossRequest(item);
                    
                    if (addResult.success) {
                        synced = true;
                        console.log(`Successfully synced new request ${item.id}`);
                    } else if (addResult.offline) {
                        // Network failure - keep pending for retry
                        item.pendingSync = originalPendingSync;
                        throw new Error('Network unavailable');
                    } else {
                        // Request already exists, try to update status if needed
                        if (item.statusUpdatedAt) {
                            console.log(`Request ${item.id} already exists, updating status...`);
                            const updateResult = await this.updateRequestStatus(item.id, item.status);
                            
                            if (updateResult.success) {
                                synced = true;
                                console.log(`Successfully synced status update for ${item.id}`);
                            } else if (updateResult.offline) {
                                item.pendingSync = originalPendingSync;
                                throw new Error('Network unavailable for status update');
                            } else {
                                throw new Error(updateResult.error || 'Status update failed');
                            }
                        } else {
                            synced = true; // Request exists and no status update needed
                        }
                    }
                } else if (item.statusUpdatedAt) {
                    // This is a pure status update
                    const updateResult = await this.updateRequestStatus(item.id, item.status);
                    
                    if (updateResult.success) {
                        synced = true;
                        console.log(`Successfully synced status update for ${item.id}`);
                    } else if (updateResult.needsCreate) {
                        console.log(`Request ${item.id} not found on server, creating it first...`);
                        // Temporarily remove pendingSync for the add operation
                        const originalPendingSync = item.pendingSync;
                        item.pendingSync = false;
                        
                        const addResult = await this.addLossRequest(item, true); // fromSync = true
                        
                        if (addResult.success) {
                            // Now retry the status update
                            const retryResult = await this.updateRequestStatus(item.id, item.status);
                            if (retryResult.success) {
                                synced = true;
                                console.log(`Successfully created and updated ${item.id}`);
                            } else {
                                item.pendingSync = originalPendingSync;
                                throw new Error(retryResult.error || 'Retry update failed');
                            }
                        } else {
                            item.pendingSync = originalPendingSync;
                            throw new Error(addResult.error || 'Create failed');
                        }
                    } else if (updateResult.offline) {
                        throw new Error('Network unavailable for status update');
                    } else {
                        throw new Error(updateResult.error || 'Status update failed');
                    }
                }
                
                // Mark as synced if successful
                if (synced) {
                    const requestIndex = localRequests.findIndex(r => r.id === item.id);
                    if (requestIndex !== -1) {
                        localRequests[requestIndex].pendingSync = false;
                    }
                }
                
            } catch (error) {
                console.error(`Failed to sync item ${item.id}:`, error);
                // Keep the pendingSync flag for retry later
            }
        }
        
        // Update localStorage with sync status
        localStorage.setItem('lossRequests', JSON.stringify(localRequests));
    }

    /**
     * Merge local and remote data, prioritizing local changes that are pending sync
     */
    static mergeLocalAndRemoteData(localData, remoteData) {
        const merged = [...remoteData];
        
        // Add or update items from local data that have pending changes
        localData.forEach(localItem => {
            if (localItem.pendingSync) {
                const remoteIndex = merged.findIndex(item => item.id === localItem.id);
                if (remoteIndex !== -1) {
                    // Update existing item with local changes
                    merged[remoteIndex] = { ...merged[remoteIndex], ...localItem };
                } else {
                    // Add new local item
                    merged.push(localItem);
                }
            }
        });
        
        return merged;
    }

    /**
     * Show configuration warning if not set up
     */
    static showConfigWarning() {
        if (!this.isConfigured()) {
            console.warn('Google Apps Script URL not configured. Using offline mode with localStorage.');
            
            // Show user-friendly message
            const notification = document.createElement('div');
            notification.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: #fff3cd;
                border: 1px solid #ffeaa7;
                color: #856404;
                padding: 15px;
                border-radius: 5px;
                box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                z-index: 1000;
                max-width: 300px;
            `;
            notification.innerHTML = `
                <strong>Offline Mode</strong><br>
                Configure Google Apps Script URL in api-config.js for cloud storage.
            `;
            
            document.body.appendChild(notification);
            
            setTimeout(() => {
                notification.remove();
            }, 5000);
        }
    }
}

// Show configuration warning on page load
document.addEventListener('DOMContentLoaded', function() {
    SheetsAPI.showConfigWarning();
});