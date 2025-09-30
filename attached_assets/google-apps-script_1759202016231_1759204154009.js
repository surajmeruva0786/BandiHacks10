/**
 * Google Apps Script for Wildlife Conflict Predictor
 * This script exposes Google Sheets as a REST API for the static website
 */

// Configuration
const SHEET_ID = '1o9qleVQNt-BsLVAwtPwqqfHbwxDutnOzQS0Q9Kdhp9c'; // Replace with your Google Sheet ID
const REQUESTS_SHEET_NAME = 'LossRequests';
const CONFLICTS_SHEET_NAME = 'ConflictData';

/**
 * Main function to handle all HTTP requests
 */
function doPost(e) {
  return handleRequest(e);
}

function doGet(e) {
  return handleRequest(e);
}

function handleRequest(e) {
  // Enable CORS for static website
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
  };

  try {
    const method = e.parameter.method || 'GET';
    const action = e.parameter.action;
    
    let result;
    
    switch (action) {
      case 'getLossRequests':
        result = getLossRequests();
        break;
      case 'addLossRequest':
        const requestData = JSON.parse(e.parameter.data);
        result = addLossRequest(requestData);
        break;
      case 'updateRequestStatus':
        result = updateRequestStatus(e.parameter.id, e.parameter.status);
        break;
      case 'getConflictData':
        result = getConflictData();
        break;
      case 'addConflictData':
        const conflictData = JSON.parse(e.parameter.data);
        result = addConflictData(conflictData);
        break;
      default:
        result = { error: 'Invalid action' };
    }

    return ContentService
      .createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON)
      .setHeaders(headers);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON)
      .setHeaders(headers);
  }
}

/**
 * Initialize the Google Sheet with proper headers
 */
function initializeSheets() {
  const spreadsheet = SpreadsheetApp.openById(SHEET_ID);
  
  // Initialize Loss Requests sheet
  let requestsSheet = spreadsheet.getSheetByName(REQUESTS_SHEET_NAME);
  if (!requestsSheet) {
    requestsSheet = spreadsheet.insertSheet(REQUESTS_SHEET_NAME);
    requestsSheet.getRange(1, 1, 1, 10).setValues([[
      'ID', 'Name', 'Village', 'Crop Type', 'Loss Amount', 'Loss Weight', 
      'Description', 'Date Occurred', 'Date Submitted', 'Status'
    ]]);
  }
  
  // Initialize Conflict Data sheet
  let conflictsSheet = spreadsheet.getSheetByName(CONFLICTS_SHEET_NAME);
  if (!conflictsSheet) {
    conflictsSheet = spreadsheet.insertSheet(CONFLICTS_SHEET_NAME);
    conflictsSheet.getRange(1, 1, 1, 10).setValues([[
      'ID', 'Latitude', 'Longitude', 'Risk', 'Village', 'Animal Type', 
      'Risk Score', 'Season', 'Crop Cycle', 'Weather Pattern'
    ]]);
  }
}

/**
 * Get all loss coverage requests
 */
function getLossRequests() {
  try {
    const spreadsheet = SpreadsheetApp.openById(SHEET_ID);
    const sheet = spreadsheet.getSheetByName(REQUESTS_SHEET_NAME);
    
    if (!sheet) {
      return { data: [] };
    }
    
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const rows = data.slice(1);
    
    const requests = rows.map(row => {
      const request = {};
      headers.forEach((header, index) => {
        request[toCamelCase(header)] = row[index];
      });
      return request;
    });
    
    return { data: requests };
  } catch (error) {
    return { error: error.toString() };
  }
}

/**
 * Add a new loss coverage request
 */
function addLossRequest(requestData) {
  try {
    const spreadsheet = SpreadsheetApp.openById(SHEET_ID);
    let sheet = spreadsheet.getSheetByName(REQUESTS_SHEET_NAME);
    
    if (!sheet) {
      initializeSheets();
      sheet = spreadsheet.getSheetByName(REQUESTS_SHEET_NAME);
    }
    
    // Check if request with this ID already exists
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const idColumnIndex = headers.indexOf('ID');
    
    if (idColumnIndex !== -1) {
      for (let i = 1; i < data.length; i++) {
        if (data[i][idColumnIndex] === requestData.id) {
          return { 
            error: 'Request with this ID already exists',
            duplicate: true 
          };
        }
      }
    }
    
    const newRow = [
      requestData.id,
      requestData.name,
      requestData.village,
      requestData.cropType,
      requestData.lossAmount,
      requestData.lossWeight,
      requestData.description,
      requestData.dateOccurred,
      requestData.dateSubmitted,
      requestData.status || 'pending'
    ];
    
    sheet.appendRow(newRow);
    
    return { 
      success: true, 
      message: 'Request added successfully',
      id: requestData.id 
    };
  } catch (error) {
    return { error: error.toString() };
  }
}

/**
 * Update request status
 */
function updateRequestStatus(requestId, newStatus) {
  try {
    const spreadsheet = SpreadsheetApp.openById(SHEET_ID);
    const sheet = spreadsheet.getSheetByName(REQUESTS_SHEET_NAME);
    
    if (!sheet) {
      return { error: 'Sheet not found' };
    }
    
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const idColumnIndex = headers.indexOf('ID');
    const statusColumnIndex = headers.indexOf('Status');
    
    if (idColumnIndex === -1 || statusColumnIndex === -1) {
      return { error: 'Required columns not found' };
    }
    
    // Find the row with the matching ID
    for (let i = 1; i < data.length; i++) {
      if (data[i][idColumnIndex] === requestId) {
        sheet.getRange(i + 1, statusColumnIndex + 1).setValue(newStatus);
        return { 
          success: true, 
          message: `Request ${requestId} status updated to ${newStatus}` 
        };
      }
    }
    
    return { error: 'Request not found' };
  } catch (error) {
    return { error: error.toString() };
  }
}

/**
 * Get conflict data
 */
function getConflictData() {
  try {
    const spreadsheet = SpreadsheetApp.openById(SHEET_ID);
    const sheet = spreadsheet.getSheetByName(CONFLICTS_SHEET_NAME);
    
    if (!sheet) {
      return { data: [] };
    }
    
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const rows = data.slice(1);
    
    const conflicts = rows.map(row => {
      const conflict = {};
      headers.forEach((header, index) => {
        conflict[toCamelCase(header)] = row[index];
      });
      return conflict;
    });
    
    return { data: conflicts };
  } catch (error) {
    return { error: error.toString() };
  }
}

/**
 * Add conflict data
 */
function addConflictData(conflictData) {
  try {
    const spreadsheet = SpreadsheetApp.openById(SHEET_ID);
    let sheet = spreadsheet.getSheetByName(CONFLICTS_SHEET_NAME);
    
    if (!sheet) {
      initializeSheets();
      sheet = spreadsheet.getSheetByName(CONFLICTS_SHEET_NAME);
    }
    
    const newRow = [
      conflictData.id,
      conflictData.lat,
      conflictData.lng,
      conflictData.risk,
      conflictData.village,
      conflictData.animalType,
      conflictData.riskScore,
      conflictData.season,
      conflictData.cropCycle,
      conflictData.weatherPattern
    ];
    
    sheet.appendRow(newRow);
    
    return { 
      success: true, 
      message: 'Conflict data added successfully' 
    };
  } catch (error) {
    return { error: error.toString() };
  }
}

/**
 * Helper function to convert header names to camelCase
 */
function toCamelCase(str) {
  return str.replace(/(?:^\w|[A-Z]|\b\w)/g, function(word, index) {
    return index === 0 ? word.toLowerCase() : word.toUpperCase();
  }).replace(/\s+/g, '');
}

/**
 * Test function to verify setup
 */
function testAPI() {
  console.log('Testing API...');
  
  // Test adding a request
  const testRequest = {
    id: 'TEST-' + Date.now(),
    name: 'Test User',
    village: 'Test Village',
    cropType: 'rice',
    lossAmount: 5000,
    lossWeight: 100,
    description: 'Test description',
    dateOccurred: '2025-01-01',
    dateSubmitted: new Date().toISOString(),
    status: 'pending'
  };
  
  const result = addLossRequest(testRequest);
  console.log('Add request result:', result);
  
  // Test getting requests
  const requests = getLossRequests();
  console.log('Get requests result:', requests);
}