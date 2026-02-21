// AI Price Prediction JavaScript - Enhanced Version

// Configuration
const API_BASE_URL = 'http://localhost:8000';
let map = null;
let locationMap = null;
let priceTrendChart = null;
let categoryChart = null;
let autocomplete = null;

// DOM Elements
const form = document.getElementById('predictionForm');
const predictBtn = document.getElementById('predictBtn');
const resetBtn = document.getElementById('resetBtn');
const predictionDisplay = document.getElementById('predictionDisplay');
const defaultState = document.getElementById('defaultState');
const chartsSection = document.getElementById('chartsSection');
const recommendationsSection = document.getElementById('recommendationsSection');
const predictedPriceEl = document.getElementById('predictedPrice');
const confidenceValueEl = document.getElementById('confidenceValue');
const confidenceRing = document.getElementById('confidenceRing');
const detectLocationBtn = document.getElementById('detectLocationBtn');
const localityInput = document.getElementById('locality');
const explainPriceBtn = document.getElementById('explainPriceBtn');
const shareResultBtn = document.getElementById('shareResultBtn');

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    initializePage();
    setupEventListeners();
    updateNavigation();
    initializeLocationFeatures();
});

function initializePage() {
    // Set default values
    setDefaultValues();
    
    // Setup form validation
    setupFormValidation();
}

function setupEventListeners() {
    // Form submission
    form.addEventListener('submit', handleFormSubmit);
    
    // Reset button
    resetBtn.addEventListener('click', resetForm);
    
    // Location detection
    detectLocationBtn.addEventListener('click', detectUserLocation);
    
    // Action buttons
    explainPriceBtn.addEventListener('click', explainPrice);
    shareResultBtn.addEventListener('click', shareResult);
    
    // Real-time validation
    const inputs = form.querySelectorAll('input, select');
    inputs.forEach(input => {
        input.addEventListener('blur', validateField);
        input.addEventListener('input', clearFieldError);
    });
    
    // Location inputs for map updates
    const locationInputs = ['locality', 'latitude', 'longitude'];
    locationInputs.forEach(inputId => {
        const input = document.getElementById(inputId);
        if (input) {
            input.addEventListener('change', updateLocationMap);
        }
    });
}

function setDefaultValues() {
    // Set Mumbai coordinates as default
    document.getElementById('latitude').value = '19.0760';
    document.getElementById('longitude').value = '72.8777';
    document.getElementById('city').value = 'mumbai';
}

// Location Features
function initializeLocationFeatures() {
    // Initialize Google Places Autocomplete
    if (typeof google !== 'undefined' && google.maps && google.maps.places) {
        initializeAutocomplete();
        initializeLocationMap();
    } else {
        // Fallback if Google Maps is not loaded
        console.warn('Google Maps not loaded, using fallback location features');
        initializeFallbackLocation();
    }
}

function initializeAutocomplete() {
    const options = {
        types: ['establishment', 'geocode'],
        componentRestrictions: { country: 'in' }
    };
    
    autocomplete = new google.maps.places.Autocomplete(localityInput, options);
    
    autocomplete.addListener('place_changed', function() {
        const place = autocomplete.getPlace();
        if (place.geometry) {
            const lat = place.geometry.location.lat();
            const lng = place.geometry.location.lng();
            
            document.getElementById('latitude').value = lat;
            document.getElementById('longitude').value = lng;
            
            // Update location map
            updateLocationMap();
        }
    });
}

function initializeLocationMap() {
    const mapElement = document.getElementById('locationMap');
    if (!mapElement) return;
    
    const mumbai = { lat: 19.0760, lng: 72.8777 };
    
    locationMap = new google.maps.Map(mapElement, {
        center: mumbai,
        zoom: 12,
        styles: [
            {
                featureType: 'all',
                elementType: 'geometry',
                stylers: [{ color: '#f5f5f5' }]
            },
            {
                featureType: 'water',
                elementType: 'geometry',
                stylers: [{ color: '#c9c9c9' }]
            }
        ]
    });
    
    // Add click listener to map
    locationMap.addListener('click', function(event) {
        const lat = event.latLng.lat();
        const lng = event.latLng.lng();
        
        document.getElementById('latitude').value = lat;
        document.getElementById('longitude').value = lng;
        
        // Reverse geocoding to get address
        reverseGeocode(lat, lng);
        
        // Update marker
        updateLocationMarker(lat, lng);
    });
    
    // Add initial marker
    updateLocationMarker(mumbai.lat, mumbai.lng);
}

function updateLocationMarker(lat, lng) {
    // Remove existing marker
    if (window.locationMarker) {
        window.locationMarker.setMap(null);
    }
    
    // Add new marker
    window.locationMarker = new google.maps.Marker({
        position: { lat: lat, lng: lng },
        map: locationMap,
        title: 'Selected Location',
        icon: {
            url: 'https://maps.google.com/mapfiles/ms/icons/red-dot.png'
        }
    });
}

function reverseGeocode(lat, lng) {
    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ location: { lat: lat, lng: lng } }, function(results, status) {
        if (status === 'OK' && results[0]) {
            const address = results[0].formatted_address;
            // Extract locality from address
            const locality = extractLocalityFromAddress(address);
            if (locality) {
                localityInput.value = locality;
            }
        }
    });
}

function extractLocalityFromAddress(address) {
    // Simple extraction - look for common Mumbai localities
    const mumbaiLocalities = [
        'Andheri', 'Bandra', 'Borivali', 'Chembur', 'Dadar', 'Goregaon',
        'Jogeshwari', 'Kandivali', 'Kurla', 'Malad', 'Mira Road', 'Mulund',
        'Nerul', 'Powai', 'Thane', 'Ulwe', 'Vashi', 'Ville Parle',
        'Bhandup', 'Dombivali', 'Kalyan', 'Nalasopara', 'Panvel'
    ];
    
    for (const locality of mumbaiLocalities) {
        if (address.toLowerCase().includes(locality.toLowerCase())) {
            return locality;
        }
    }
    
    return '';
}

function initializeFallbackLocation() {
    // Fallback location features without Google Maps
    console.log('Using fallback location features');
}

function detectUserLocation() {
    if (!navigator.geolocation) {
        showError('Geolocation is not supported by this browser.');
        return;
    }
    
    detectLocationBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
    detectLocationBtn.disabled = true;
    
    navigator.geolocation.getCurrentPosition(
        function(position) {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            
            document.getElementById('latitude').value = lat;
            document.getElementById('longitude').value = lng;
            
            // Update location map if available
            if (locationMap) {
                locationMap.setCenter({ lat: lat, lng: lng });
                updateLocationMarker(lat, lng);
                reverseGeocode(lat, lng);
            }
            
            detectLocationBtn.innerHTML = '<i class="fas fa-crosshairs"></i>';
            detectLocationBtn.disabled = false;
            
            showSuccess('Location detected successfully!');
        },
        function(error) {
            console.error('Error getting location:', error);
            showError('Unable to detect your location. Please try again or select manually on the map.');
            
            detectLocationBtn.innerHTML = '<i class="fas fa-crosshairs"></i>';
            detectLocationBtn.disabled = false;
        }
    );
}

function updateLocationMap() {
    const latitude = parseFloat(document.getElementById('latitude').value);
    const longitude = parseFloat(document.getElementById('longitude').value);
    
    if (latitude && longitude && locationMap) {
        locationMap.setCenter({ lat: latitude, lng: longitude });
        updateLocationMarker(latitude, longitude);
    }
}

function setupFormValidation() {
    // Custom validation rules
    const areaInput = document.getElementById('area');
    if (areaInput) {
    areaInput.addEventListener('input', function() {
        const value = parseInt(this.value);
        if (value < 100) {
            showFieldError(this, 'Area should be at least 100 sqft');
        } else if (value > 10000) {
            showFieldError(this, 'Area should not exceed 10,000 sqft');
        } else {
            clearFieldError(this);
        }
    });
    }
}

function validateField(event) {
    const field = event.target;
    const value = field.value.trim();
    
    if (field.hasAttribute('required') && !value) {
        showFieldError(field, 'This field is required');
        return false;
    }
    
    if (field.type === 'number') {
        const numValue = parseFloat(value);
        if (isNaN(numValue)) {
            showFieldError(field, 'Please enter a valid number');
            return false;
        }
    }
    
    clearFieldError(field);
    return true;
}

function showFieldError(field, message) {
    clearFieldError(field);
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'field-error';
    errorDiv.textContent = message;
    errorDiv.style.cssText = `
        color: #e53e3e;
        font-size: 0.8rem;
        margin-top: 0.25rem;
    `;
    
    field.parentNode.appendChild(errorDiv);
    field.style.borderColor = '#e53e3e';
}

function clearFieldError(field) {
    const errorDiv = field.parentNode.querySelector('.field-error');
    if (errorDiv) {
        errorDiv.remove();
    }
    field.style.borderColor = 'rgba(255,255,255,0.3)';
}

async function handleFormSubmit(event) {
    event.preventDefault();
    
    if (!validateForm()) {
        return;
    }
    
    const formData = new FormData(form);
    const propertyData = {
        locality: formData.get('locality'),
        city: formData.get('city'),
        property_type: formData.get('property_type'),
        bedroom_num: parseInt(formData.get('bedroom_num')),
        bathroom_num: parseInt(formData.get('bathroom_num')),
        balcony_num: 0, // Not in form, using default
        furnished: formData.get('furnished'),
        age: parseInt(formData.get('age')),
        total_floors: 1, // Not in form, using default
        latitude: parseFloat(formData.get('latitude')),
        longitude: parseFloat(formData.get('longitude')),
        area: parseFloat(formData.get('area'))
    };
    
    await makePrediction(propertyData);
}

function validateForm() {
    const inputs = form.querySelectorAll('input[required], select[required]');
    let isValid = true;
    
    inputs.forEach(input => {
        if (!validateField({ target: input })) {
            isValid = false;
        }
    });
    
    return isValid;
}

async function makePrediction(propertyData) {
    try {
        setLoadingState(true);
        
        const response = await fetch(`${API_BASE_URL}/predict`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(propertyData)
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        
        displayPrediction(result);
        await loadRecommendations(propertyData, result);
        
    } catch (error) {
        console.error('Prediction error:', error);
        showError('Failed to get prediction. Please try again.');
    } finally {
        setLoadingState(false);
    }
}

function setLoadingState(loading) {
    const btnText = predictBtn.querySelector('.btn-text');
    const spinner = predictBtn.querySelector('.loading-spinner');
    
    if (loading) {
        btnText.style.display = 'none';
        spinner.style.display = 'block';
        predictBtn.disabled = true;
        form.classList.add('loading');
    } else {
        btnText.style.display = 'block';
        spinner.style.display = 'none';
        predictBtn.disabled = false;
        form.classList.remove('loading');
    }
}

function displayPrediction(result) {
    // Hide default state
    defaultState.style.display = 'none';
    
    // Show prediction display
    predictionDisplay.style.display = 'block';
    
    // Animate price counter
    animatePriceCounter(result.predicted_price);
    
    // Update confidence meter
    updateConfidenceMeter(result.confidence_score);
    
    // Show charts with delay to prevent UI blocking
    setTimeout(() => {
        showCharts(result);
    }, 300);
    
    // Add success animation
    predictionDisplay.classList.add('success-animation');
    setTimeout(() => {
        predictionDisplay.classList.remove('success-animation');
    }, 600);
    
    // Scroll to results section smoothly
    setTimeout(() => {
        predictionDisplay.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 500);
}

function animatePriceCounter(targetPrice) {
    const duration = 2000; // 2 seconds
    const startTime = Date.now();
    const startPrice = 0;
    
    function updateCounter() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function for smooth animation
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const currentPrice = startPrice + (targetPrice - startPrice) * easeOutQuart;
        
        predictedPriceEl.textContent = formatPrice(currentPrice);
        
        if (progress < 1) {
            requestAnimationFrame(updateCounter);
        } else {
            predictedPriceEl.textContent = formatPrice(targetPrice);
        }
    }
    
    updateCounter();
}

function formatPrice(price) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(price);
}

function updateConfidenceMeter(confidence) {
    const percentage = Math.round(confidence * 100);
    const circumference = 2 * Math.PI * 52; // radius = 52
    const offset = circumference - (confidence * circumference);
    
    confidenceRing.style.strokeDashoffset = offset;
    confidenceValueEl.textContent = `${percentage}%`;
    
    // Color based on confidence level
    if (confidence >= 0.9) {
        confidenceRing.style.stroke = '#22c55e'; // Green
    } else if (confidence >= 0.8) {
        confidenceRing.style.stroke = '#3b82f6'; // Blue
    } else if (confidence >= 0.7) {
        confidenceRing.style.stroke = '#f59e0b'; // Yellow
    } else {
        confidenceRing.style.stroke = '#ef4444'; // Red
    }
}

function showCharts(result) {
    chartsSection.style.display = 'block';
    
    // Ensure the charts section is properly positioned
    chartsSection.style.position = 'relative';
    chartsSection.style.overflow = 'visible';
    
    // Use requestAnimationFrame to prevent blocking UI
    requestAnimationFrame(() => {
        // Create price trend chart
        createPriceTrendChart(result);
        
        // Create category comparison chart with delay
        setTimeout(() => {
            createCategoryChart(result);
        }, 150);
    });
}

function createPriceTrendChart(result) {
    const ctx = document.getElementById('priceTrendChart').getContext('2d');
    
    // Destroy existing chart
    if (priceTrendChart) {
        priceTrendChart.destroy();
    }
    
    // Simplified data for better performance
    const months = ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov'];
    const prices = [result.predicted_price * 0.85, result.predicted_price * 0.88, result.predicted_price * 0.92, result.predicted_price * 0.95, result.predicted_price * 0.98, result.predicted_price];
    
    priceTrendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: months,
            datasets: [{
                label: 'Price Trend',
                data: prices,
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.3,
                pointRadius: 4,
                pointHoverRadius: 6,
                pointBackgroundColor: '#3b82f6',
                pointBorderColor: '#1d4ed8',
                pointBorderWidth: 2,
                pointHoverBackgroundColor: '#1d4ed8',
                pointHoverBorderColor: '#ffffff',
                pointHoverBorderWidth: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                duration: 800,
                easing: 'easeInOutQuart'
            },
            layout: {
                padding: {
                    top: 10,
                    bottom: 10,
                    left: 10,
                    right: 10
                }
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    enabled: true,
                    mode: 'index',
                    intersect: false,
                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                    titleColor: '#f1f5f9',
                    bodyColor: '#f1f5f9',
                    borderColor: '#3b82f6',
                    borderWidth: 2,
                    cornerRadius: 8,
                    displayColors: true
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: '#f1f5f9',
                        font: {
                            size: 11,
                            weight: '600'
                        },
                        maxTicksLimit: 6
                    },
                    grid: {
                        color: 'rgba(148, 163, 184, 0.2)',
                        drawBorder: false
                    }
                },
                y: {
                    ticks: {
                        color: '#f1f5f9',
                        font: {
                            size: 11,
                            weight: '600'
                        },
                        maxTicksLimit: 5,
                        callback: function(value) {
                            return formatPrice(value);
                        }
                    },
                    grid: {
                        color: 'rgba(148, 163, 184, 0.2)',
                        drawBorder: false
                    }
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            }
        }
    });
}

function createCategoryChart(result) {
    const ctx = document.getElementById('categoryChart').getContext('2d');
    
    // Destroy existing chart
    if (categoryChart) {
        categoryChart.destroy();
    }
    
    // Simplified data for better performance
    const categories = ['Your Property', '1 BHK', '2 BHK', '3 BHK', '4+ BHK'];
    const prices = [
        result.predicted_price,
        result.predicted_price * 0.6,
        result.predicted_price * 0.8,
        result.predicted_price * 1.2,
        result.predicted_price * 1.5
    ];
    
    categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: categories,
            datasets: [{
                data: prices,
                backgroundColor: [
                    '#3b82f6',
                    '#8b5cf6',
                    '#ec4899',
                    '#10b981',
                    '#f59e0b'
                ],
                borderColor: [
                    '#1d4ed8',
                    '#7c3aed',
                    '#db2777',
                    '#059669',
                    '#d97706'
                ],
                borderWidth: 3,
                hoverOffset: 8,
                hoverBackgroundColor: [
                    '#1d4ed8',
                    '#7c3aed',
                    '#db2777',
                    '#059669',
                    '#d97706'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                duration: 1000,
                easing: 'easeInOutQuart'
            },
            layout: {
                padding: {
                    top: 15,
                    bottom: 15,
                    left: 15,
                    right: 15
                }
            },
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#f1f5f9',
                        padding: 15,
                        font: {
                            size: 12,
                            weight: '700'
                        },
                        usePointStyle: true,
                        pointStyle: 'circle',
                        boxWidth: 12,
                        generateLabels: function(chart) {
                            const data = chart.data;
                            if (data.labels.length && data.datasets.length) {
                                return data.labels.map((label, i) => {
                                    const dataset = data.datasets[0];
                                    const value = dataset.data[i];
                                    return {
                                        text: `${label}: ${formatPrice(value)}`,
                                        fillStyle: dataset.backgroundColor[i],
                                        strokeStyle: dataset.borderColor[i],
                                        lineWidth: dataset.borderWidth,
                                        pointStyle: 'circle',
                                        hidden: false,
                                        index: i
                                    };
                                });
                            }
                            return [];
                        }
                    }
                },
                tooltip: {
                    enabled: true,
                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                    titleColor: '#f1f5f9',
                    bodyColor: '#f1f5f9',
                    borderColor: '#3b82f6',
                    borderWidth: 2,
                    cornerRadius: 8,
                    displayColors: true,
                    callbacks: {
                        label: function(context) {
                            return context.label + ': ' + formatPrice(context.parsed);
                        }
                    }
                }
            },
            cutout: '60%',
            elements: {
                arc: {
                    borderWidth: 3
                }
            }
        }
    });
}

async function loadRecommendations(propertyData, predictionResult) {
    try {
        // Show recommendations section with animation
        recommendationsSection.style.display = 'block';
        recommendationsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        
        // Add loading state
        const grid = document.getElementById('recommendationsGrid');
        grid.innerHTML = '<div class="loading-skeleton">Loading recommendations...</div>';
        
        // Simulate loading delay for better UX
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Mock recommendations based on the property data
        const recommendations = generateMockRecommendations(propertyData, predictionResult);
        
        // Display recommendations
        displayRecommendations(recommendations);
        
    } catch (error) {
        console.error('Error loading recommendations:', error);
        const grid = document.getElementById('recommendationsGrid');
        grid.innerHTML = '<div class="error-message">Unable to load recommendations. Please try again.</div>';
    }
}

function generateMockRecommendations(propertyData, predictionResult) {
    // Generate mock recommendations based on property data
    const basePrice = predictionResult.predicted_price;
    const localities = ['Bandra', 'Andheri', 'Powai', 'Goregaon', 'Malad', 'Thane', 'Juhu', 'Khar', 'Santacruz', 'Vile Parle'];
    const propertyTypes = ['Apartment', 'Villa', 'House', 'Penthouse'];
    const images = [
        'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
        'https://images.unsplash.com/photo-1600585154526-990dced4db0d?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
        'https://images.unsplash.com/photo-1570129477492-45c003edd2be?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
        'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
        'https://images.unsplash.com/photo-1600607687644-c7171b42498b?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80'
    ];
    
    return [
        {
            title: 'Modern ' + propertyTypes[0] + ' in ' + localities[Math.floor(Math.random() * localities.length)],
            price: basePrice * (0.8 + Math.random() * 0.4),
            area: propertyData.area + Math.floor(Math.random() * 200 - 100),
            locality: localities[Math.floor(Math.random() * localities.length)],
            bedrooms: propertyData.bedroom_num,
            bathrooms: propertyData.bathroom_num,
            propertyType: propertyTypes[0],
            image: images[0]
        },
        {
            title: 'Luxury ' + propertyTypes[1] + ' in ' + localities[Math.floor(Math.random() * localities.length)],
            price: basePrice * (1.2 + Math.random() * 0.3),
            area: propertyData.area + Math.floor(Math.random() * 300 - 50),
            locality: localities[Math.floor(Math.random() * localities.length)],
            bedrooms: propertyData.bedroom_num + 1,
            bathrooms: propertyData.bathroom_num + 1,
            propertyType: propertyTypes[1],
            image: images[1]
        },
        {
            title: 'Cozy ' + propertyTypes[2] + ' in ' + localities[Math.floor(Math.random() * localities.length)],
            price: basePrice * (0.7 + Math.random() * 0.2),
            area: propertyData.area - Math.floor(Math.random() * 100),
            locality: localities[Math.floor(Math.random() * localities.length)],
            bedrooms: Math.max(1, propertyData.bedroom_num - 1),
            bathrooms: propertyData.bathroom_num,
            propertyType: propertyTypes[2],
            image: images[2]
        },
        {
            title: 'Premium ' + propertyTypes[3] + ' in ' + localities[Math.floor(Math.random() * localities.length)],
            price: basePrice * (1.1 + Math.random() * 0.2),
            area: propertyData.area + Math.floor(Math.random() * 150),
            locality: localities[Math.floor(Math.random() * localities.length)],
            bedrooms: propertyData.bedroom_num,
            bathrooms: propertyData.bathroom_num + 1,
            propertyType: propertyTypes[3],
            image: images[3]
        }
    ];
}

function displayRecommendations(recommendations) {
    const grid = document.getElementById('recommendationsGrid');
    grid.innerHTML = '';
    
    recommendations.forEach((property, index) => {
        const card = document.createElement('div');
        card.className = 'recommendation-card';
        card.style.animationDelay = `${index * 0.1}s`;
        card.innerHTML = `
            <div class="recommendation-image">
                <img src="${property.image}" alt="${property.title}" loading="lazy">
                <div class="property-type-badge">${property.propertyType}</div>
            </div>
            <div class="recommendation-info">
                <h4>${property.title}</h4>
                <div class="recommendation-location">
                    <i class="fas fa-map-marker-alt"></i>
                    ${property.locality}
                </div>
                <div class="recommendation-details">
                    <div class="recommendation-detail">
                        <i class="fas fa-bed"></i>
                        <span>${property.bedrooms} BHK</span>
                    </div>
                    <div class="recommendation-detail">
                        <i class="fas fa-bath"></i>
                        <span>${property.bathrooms} Bath</span>
                    </div>
                    <div class="recommendation-detail">
                        <i class="fas fa-expand-arrows-alt"></i>
                        <span>${property.area} sqft</span>
                    </div>
                </div>
                <div class="recommendation-price">${formatPrice(property.price)}</div>
                <div class="recommendation-actions">
                    <button class="btn-secondary btn-sm">View Details</button>
                </div>
            </div>
        `;
        
        grid.appendChild(card);
    });
}

function explainPrice() {
    // Placeholder for voice explanation feature
    showSuccess('Voice explanation feature coming soon!');
}

function shareResult() {
    const price = predictedPriceEl.textContent;
    const locality = document.getElementById('locality').value;
    const city = document.getElementById('city').value;
    
    const shareText = `Check out this property price prediction: ${price} for a property in ${locality}, ${city}. Predicted using AI!`;
    
    if (navigator.share) {
        navigator.share({
            title: 'Property Price Prediction',
            text: shareText,
            url: window.location.href
        });
    } else {
        // Fallback to copying to clipboard
        navigator.clipboard.writeText(shareText).then(() => {
            showSuccess('Prediction details copied to clipboard!');
        }).catch(() => {
            showError('Unable to share. Please try again.');
        });
    }
}

function resetForm() {
    form.reset();
    setDefaultValues();
    
    // Hide results
    predictionDisplay.style.display = 'none';
    chartsSection.style.display = 'none';
    recommendationsSection.style.display = 'none';
    
    // Show default state
    defaultState.style.display = 'block';
    
    // Clear any errors
    const errorElements = form.querySelectorAll('.field-error');
    errorElements.forEach(error => error.remove());
    
    const inputs = form.querySelectorAll('input, select');
    inputs.forEach(input => {
        input.style.borderColor = 'rgba(255,255,255,0.3)';
    });
    
    // Reset charts
    if (priceTrendChart) {
        priceTrendChart.destroy();
        priceTrendChart = null;
    }
    if (categoryChart) {
        categoryChart.destroy();
        categoryChart = null;
    }
    
    // Reset location map
    if (locationMap) {
        const mumbai = { lat: 19.0760, lng: 72.8777 };
        locationMap.setCenter(mumbai);
        updateLocationMarker(mumbai.lat, mumbai.lng);
    }
}

function showError(message) {
    // Create error notification
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background-color: #ef4444;
        color: white;
        padding: 1rem 2rem;
        border-radius: 10px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        z-index: 10000;
        font-weight: 500;
        max-width: 300px;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Remove notification after 5 seconds
    setTimeout(() => {
        notification.remove();
    }, 5000);
}

function showSuccess(message) {
    // Create success notification
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background-color: #22c55e;
        color: white;
        padding: 1rem 2rem;
        border-radius: 10px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        z-index: 10000;
        font-weight: 500;
        max-width: 300px;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Navigation functions (from script.js)
function updateNavigation() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    const nav = document.querySelector('.nav');
    const welcomeText = document.querySelector('.welcome-text');
    
    if (currentUser) {
        // User is logged in - show hamburger and profile
        nav.innerHTML = `
            <a href="index.html">Home</a>
            <a href="browse.html">Browse</a>
            <a href="agent.html">Agents</a>
            <a href="contact.html">Contact</a>
            <div class="hamburger-menu">
              <button class="hamburger-toggle" aria-haspopup="true" aria-expanded="false" title="More">
                <i class="fas fa-bars" style="font-size:1.25rem;"></i>
              </button>
              <div class="hamburger-dropdown" role="menu">
                <a href="dashboard.html" role="menuitem">Dashboard</a>
                <a href="chatbot.html" role="menuitem">Chatbot</a>
                <a href="loan.html" role="menuitem">Loan</a>
                <a href="about.html" role="menuitem">About</a>
                <a href="voice-assistant.html" role="menuitem">AI Voice Assistant</a>
                <a href="ai-price-prediction.html" role="menuitem" class="active">AI Price Prediction</a>
              </div>
            </div>
            <div class="profile-menu">
              <button class="profile-toggle" aria-haspopup="true" aria-expanded="false" title="Profile menu">
                <i class="fas fa-user-circle" style="font-size:1.25rem;"></i>
              </button>
              <div class="profile-dropdown" role="menu">
                <a href="profile.html" role="menuitem">Profile</a>
                <a href="#" role="menuitem" class="logout-link">Logout</a>
              </div>
            </div>
        `;
        if (welcomeText) {
            welcomeText.textContent = `Welcome, ${currentUser.firstName}!`;
            welcomeText.style.display = 'inline';
        }
    } else {
        // User is not logged in - show hamburger and auth
        nav.innerHTML = `
            <a href="index.html">Home</a>
            <a href="browse.html">Browse</a>
            <a href="agent.html">Agents</a>
            <a href="contact.html">Contact</a>
            <div class="hamburger-menu">
              <button class="hamburger-toggle" aria-haspopup="true" aria-expanded="false" title="More">
                <i class="fas fa-bars" style="font-size:1.25rem;"></i>
              </button>
              <div class="hamburger-dropdown" role="menu">
                <a href="chatbot.html" role="menuitem">Chatbot</a>
                <a href="loan.html" role="menuitem">Loan</a>
                <a href="about.html" role="menuitem">About</a>
                <a href="voice-assistant.html" role="menuitem">AI Voice Assistant</a>
                <a href="ai-price-prediction.html" role="menuitem" class="active">AI Price Prediction</a>
              </div>
            </div>
            <a href="login.html">Login</a>
            <a href="register.html">Register</a>
        `;
        if (welcomeText) {
            welcomeText.style.display = 'none';
        }
    }

    // Wire up dropdown functionality
    setupDropdownHandlers();
}

function setupDropdownHandlers() {
    const nav = document.querySelector('.nav');
    
    // Hamburger dropdown
    const hamToggle = nav.querySelector('.hamburger-toggle');
    const hamDropdown = nav.querySelector('.hamburger-dropdown');
    if (hamToggle && hamDropdown) {
        hamToggle.addEventListener('click', (e) => {
            e.preventDefault();
            const open = hamDropdown.classList.toggle('open');
            hamToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
    }
    
    // Profile dropdown
    const profileToggle = nav.querySelector('.profile-toggle');
    const profileDropdown = nav.querySelector('.profile-dropdown');
    if (profileToggle && profileDropdown) {
        profileToggle.addEventListener('click', (e) => {
            e.preventDefault();
            const open = profileDropdown.classList.toggle('open');
            profileToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
    }
    
    // Logout functionality
    const logoutLink = nav.querySelector('.logout-link');
    if (logoutLink) {
        logoutLink.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('currentUser');
            updateNavigation();
            window.location.href = 'index.html';
        });
    }
    
    // Close dropdowns when clicking outside
    document.addEventListener('click', (e) => {
        if (hamDropdown && !hamDropdown.contains(e.target) && !hamToggle.contains(e.target)) {
            hamDropdown.classList.remove('open');
            hamToggle.setAttribute('aria-expanded', 'false');
        }
        if (profileDropdown && !profileDropdown.contains(e.target) && !profileToggle.contains(e.target)) {
            profileDropdown.classList.remove('open');
            profileToggle.setAttribute('aria-expanded', 'false');
        }
    });
}
