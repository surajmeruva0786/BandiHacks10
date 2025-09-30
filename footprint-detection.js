// Footprint detection JavaScript
// Uses localStorage for data persistence
// GOOGLE SHEETS INTEGRATION: To sync detection results with Google Sheets, add API calls below

document.addEventListener('DOMContentLoaded', function() {
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const imagePreview = document.getElementById('imagePreview');
    const previewImg = document.getElementById('previewImg');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const analysisResult = document.getElementById('analysisResult');

    // Mock animal database for predictions
    const animalDatabase = [
        {
            name: 'Wild Boar',
            description: 'Medium-sized omnivorous mammal',
            characteristics: ['Cloven hooves', 'Heavy build', '4-5 cm track length', 'Round shape'],
            damageRisk: 'high',
            recommendations: ['Install sturdy fencing', 'Use motion-activated lights', 'Plant deterrent crops around fields']
        },
        {
            name: 'Nilgai',
            description: 'Large antelope species',
            characteristics: ['Split hooves', 'Elongated tracks', '6-8 cm track length', 'Pointed shape'],
            damageRisk: 'medium',
            recommendations: ['Use reflective tape barriers', 'Install solar-powered alarms', 'Create buffer zones with thorny plants']
        },
        {
            name: 'Elephant',
            description: 'Large herbivorous mammal',
            characteristics: ['Large round footprint', '30-40 cm diameter', 'No claws visible', 'Distinctive toe marks'],
            damageRisk: 'high',
            recommendations: ['Contact forest department immediately', 'Create elephant corridors', 'Use bee-hive fencing']
        },
        {
            name: 'Monkey',
            description: 'Primate species',
            characteristics: ['Hand-like prints', '5-8 cm length', 'Finger marks visible', 'Opposable thumb'],
            damageRisk: 'medium',
            recommendations: ['Install monkey-proof storage', 'Use ultrasonic deterrents', 'Remove food sources']
        },
        {
            name: 'Leopard',
            description: 'Large carnivorous cat',
            characteristics: ['Paw prints with retracted claws', '8-10 cm width', 'Four toe pads', 'Asymmetrical shape'],
            damageRisk: 'high',
            recommendations: ['Contact wildlife authorities', 'Secure livestock enclosures', 'Install bright lighting']
        }
    ];

    // Set up drag and drop
    dropZone.addEventListener('dragover', handleDragOver);
    dropZone.addEventListener('drop', handleDrop);
    dropZone.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', handleFileSelect);
    analyzeBtn.addEventListener('click', analyzeFootprint);

    function handleDragOver(e) {
        e.preventDefault();
        dropZone.classList.add('dragover');
    }

    function handleDrop(e) {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFile(files[0]);
        }
    }

    function handleFileSelect(e) {
        const file = e.target.files[0];
        if (file) {
            handleFile(file);
        }
    }

    function handleFile(file) {
        if (!file.type.startsWith('image/')) {
            alert('Please select a valid image file.');
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert('File size should be less than 5MB.');
            return;
        }

        const reader = new FileReader();
        reader.onload = function(e) {
            previewImg.src = e.target.result;
            imagePreview.style.display = 'block';
            analysisResult.style.display = 'none';
        };
        reader.readAsDataURL(file);
    }

    function analyzeFootprint() {
        // Mock AI analysis - randomly select an animal
        const randomAnimal = animalDatabase[Math.floor(Math.random() * animalDatabase.length)];
        const confidence = Math.floor(Math.random() * 30) + 70; // 70-100%

        // Save to localStorage
        // GOOGLE SHEETS INTEGRATION: Replace localStorage with API call
        // Example: await SheetsAPI.addFootprintDetection(detectionData);
        const detectionData = {
            id: 'FP-' + Date.now(),
            animalName: randomAnimal.name,
            description: randomAnimal.description,
            damageRisk: randomAnimal.damageRisk,
            confidence: confidence,
            timestamp: new Date().toISOString(),
            date: new Date().toLocaleDateString()
        };

        const detections = JSON.parse(localStorage.getItem('footprintDetections') || '[]');
        detections.push(detectionData);
        localStorage.setItem('footprintDetections', JSON.stringify(detections));

        displayAnalysisResult(randomAnimal, confidence);
    }

    function displayAnalysisResult(animal, confidence) {
        document.getElementById('animalName').textContent = animal.name;
        document.getElementById('animalDescription').textContent = animal.description;
        document.getElementById('confidenceLevel').textContent = `${confidence}%`;

        // Display characteristics
        const characteristicsList = document.getElementById('animalCharacteristics');
        characteristicsList.innerHTML = '';
        animal.characteristics.forEach(char => {
            const li = document.createElement('li');
            li.textContent = char;
            characteristicsList.appendChild(li);
        });

        // Display damage risk
        const damageRiskEl = document.getElementById('damageRisk');
        damageRiskEl.textContent = animal.damageRisk.toUpperCase();
        damageRiskEl.className = `risk-level ${animal.damageRisk}`;

        // Display recommendations
        const recommendationsList = document.getElementById('recommendations');
        recommendationsList.innerHTML = '';
        animal.recommendations.forEach(rec => {
            const li = document.createElement('li');
            li.textContent = rec;
            recommendationsList.appendChild(li);
        });

        analysisResult.style.display = 'block';
        analysisResult.scrollIntoView({ behavior: 'smooth' });
    }
});

// Get all footprint detections from localStorage
// GOOGLE SHEETS INTEGRATION: Replace with API call
// Example: async function getAllDetections() { return await SheetsAPI.getFootprintDetections(); }
function getAllDetections() {
    return JSON.parse(localStorage.getItem('footprintDetections') || '[]');
}
