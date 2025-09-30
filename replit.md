# Overview

This is a Wildlife Conflict Prediction System - a web application designed to help farmers and government officials predict and manage human-wildlife conflicts in agricultural areas. The system provides interactive risk mapping, loss coverage requests, animal footprint detection, AI-based predictions, a government dashboard for managing claims, and a community cooperative fund for mutual support. Built as a static web application using vanilla HTML, CSS, and JavaScript, it can be deployed without a backend server while offering optional Google Sheets integration for data persistence.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Pure Client-Side Application**: Built entirely with vanilla HTML5, CSS3, and JavaScript without any build tools, frameworks, or bundlers
- **Multi-Page Application**: Six distinct HTML pages serving different user roles and features:
  - `index.html`: Home page with interactive risk map
  - `loss-coverage.html`: Farmer-facing loss reporting form
  - `footprint-detection.html`: Image upload for animal identification
  - `predict.html`: AI prediction training and visualization
  - `dashboard.html`: Government official claim management interface
  - `community-fund.html`: Community cooperative fund management
- **Interactive Mapping**: Leaflet.js library integration for geographic visualization with risk-based markers, heatmaps, and interactive popups
- **Responsive Design**: Mobile-first CSS with custom green/agricultural theme (primary color: #2c5234)
- **Static Deployment Ready**: Can be hosted on any static file server, GitHub Pages, Netlify, or similar platforms

## Data Storage Strategy

### Current Implementation (localStorage)
- **Primary Storage**: Browser localStorage serves as the MVP data persistence layer
- **Storage Keys**:
  - `lossRequests`: All crop loss coverage submissions
  - `communityFundData`: Community fund contributions and claims
  - `footprintDetections`: Animal footprint analysis results
- **Data Management Features**: JSON import/export, sample data generation, and reset functionality across all dashboards
- **Cross-Page Synchronization**: SharedStorage utility class handles data access and deduplication across pages
- **Static Seed Data**: `data.json` provides pre-loaded conflict hotspot data for map visualization

### Active Backend Integration (Google Sheets)
- **API Abstraction**: `SheetsAPI` class in `api-config.js` wraps all Google Sheets communication
- **Google Apps Script Backend**: `google-apps-script.js` exposes Sheets as REST API with CORS enabled
- **Active on Loss Coverage Form**: Loss report submissions automatically sync to Google Sheets LossRequests sheet
- **Offline-First Architecture**: localStorage remains primary storage with automatic sync to Google Sheets when online
- **Pending Sync Queue**: Items marked with `pendingSync` flag are automatically synchronized when connection is available
- **Sheet Structure**: Two sheets configured - `LossRequests` (ACTIVE) and `ConflictData` (prepared)
- **Remaining Integration**: Dashboard, community fund, and predict pages still use localStorage-only (can be activated by uncommenting API calls)

## Core Feature Modules

### 1. Wildlife Risk Mapping (`index.html` + `main.js`)
- **Risk Visualization**: Color-coded circular markers (red/orange/green) representing high/medium/low risk zones
- **Risk Scoring System**: Numerical scores (0-100) based on historical wildlife activity
- **Hotspot Data**: Each marker contains village name, animal type, risk level, and detailed popup information
- **Geographic Coverage**: Centered on India with sample data across major regions

### 2. Loss Coverage System (`loss-coverage.html` + `loss-coverage.js`)
- **Farmer Submission Form**: Collects name, village, crop type, loss amount/weight, incident date, and description
- **Request ID Generation**: Unique identifiers (WCP-XXXXXX format) for tracking submissions
- **Dual Storage**: Automatically saves to both localStorage AND Google Sheets via SheetsAPI integration
- **Offline Support**: Falls back to localStorage-only if Google Sheets API is unavailable
- **Status Tracking**: Pending/Approved/Rejected workflow with timestamp tracking
- **Form Validation**: Client-side validation for required fields and data types
- **Success Feedback**: Reference ID display and confirmation message after submission

### 3. Animal Footprint Detection (`footprint-detection.html` + `footprint-detection.js`)
- **Image Upload Interface**: Drag-and-drop zone with file picker fallback (JPG/PNG/GIF, max 5MB)
- **Mock AI Analysis**: Simulated species identification from predefined animal database
- **Animal Database**: Contains Wild Boar, Nilgai, Elephant, Monkey, Leopard with characteristics and damage risk
- **Risk Assessment**: Provides damage risk level and mitigation recommendations
- **Visual Preview**: Image preview before analysis with results display

### 4. AI Prediction Model (`predict.html` + `predict.js`)
- **Model Training Simulation**: Combines historical data and user reports to generate predictions
- **Heatmap Visualization**: Leaflet Heat plugin creates intensity-based conflict prediction overlays
- **Data Sources Display**: Shows counts of historical records and recent user reports
- **Risk Prediction Algorithm**: Calculates risk scores based on location proximity, seasonal patterns, crop cycles, and weather
- **Model Reset**: Allows clearing predictions and retraining with updated data

### 5. Government Dashboard (`dashboard.html` + `dashboard.js`)
- **Request Management**: View, approve, or reject loss coverage submissions
- **Statistics Overview**: Dashboard cards showing total/pending/approved/rejected counts
- **Hotspot Monitoring**: Integrated risk map showing current conflict zones
- **Status Updates**: Action buttons to change request status with localStorage persistence
- **Detail View**: Expandable request details with farmer information and loss specifics

### 6. Community Fund (`community-fund.html` + `community-fund.js`)
- **Contribution System**: Community members can contribute to cooperative insurance fund
- **Claim Management**: Farmers can submit claims against the fund for crop damage
- **Fund Dashboard**: Real-time display of total contributions, approved claims, and available balance
- **Activity Tracking**: Recent contributions and pending claims display
- **Microfinance Model**: Enables community-level mutual support without government dependence

## Security Considerations

### Current Vulnerabilities
- **XSS Risks**: Some modules (community-fund.js, predict.js) use innerHTML for rendering user data, creating script injection vulnerabilities
- **Client-Side Storage**: localStorage data is accessible and modifiable via browser DevTools
- **No Authentication**: No user authentication or authorization layer implemented

### Mitigation Strategies (Recommended)
- **Safe DOM Methods**: Replace innerHTML with createElement/textContent patterns (already implemented in dashboard.js)
- **Input Sanitization**: Validate and sanitize all user inputs before storage and display
- **Backend Migration**: Move sensitive operations to Google Sheets backend with authentication
- **Content Security Policy**: Implement CSP headers when deploying to production

## External Dependencies

### Third-Party Libraries
- **Leaflet.js v1.9.4**: Open-source mapping library for interactive geographic visualization
- **Leaflet.heat v0.2.0**: Heatmap plugin for intensity-based prediction visualization
- **OpenStreetMap Tiles**: Free tile layer for base map rendering

### Google Services Integration (Optional)
- **Google Apps Script**: Serverless backend for Google Sheets as database
- **Google Sheets API**: Data persistence layer when localStorage is insufficient
- **Sheet ID**: Pre-configured with ID `1o9qleVQNt-BsLVAwtPwqqfHbwxDutnOzQS0Q9Kdhp9c`
- **CORS Configuration**: Apps Script configured for cross-origin requests from static sites

### External Resources
- **CDN Dependencies**: Leaflet CSS/JS loaded from unpkg.com CDN
- **Font Stack**: System fonts (Segoe UI, Tahoma, Geneva, Verdana, sans-serif)
- **No Build Tools**: Zero npm dependencies or build pipeline required