// API Configuration
const API_BASE_URL = 'http://localhost:5000';

// Sample property data (fallback)
const properties = [
    {
        id: 1,
        title: "Modern Villa in Mumbai",
        type: "villa",
        location: "mumbai",
        bedrooms: 4,
        bathrooms: 3,
        price: 25000000,
        image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=500",
        amenities: ["parking", "garden", "pool", "security"],
        description: "Luxurious 4-bedroom villa with modern amenities and beautiful garden."
    },
    {
        id: 2,
        title: "Cozy Apartment in Delhi",
        type: "apartment",
        location: "delhi",
        bedrooms: 2,
        bathrooms: 2,
        price: 8500000,
        image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=500",
        amenities: ["parking", "gym", "security"],
        description: "Beautiful 2-bedroom apartment in the heart of Delhi."
    },
    {
        id: 3,
        title: "Farm House Retreat",
        type: "farmhouse",
        location: "pune",
        bedrooms: 3,
        bathrooms: 2,
        price: 12000000,
        image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=500",
        amenities: ["garden", "parking"],
        description: "Peaceful farm house perfect for weekend getaways."
    },
    {
        id: 4,
        title: "Luxury House in Bangalore",
        type: "house",
        location: "bangalore",
        bedrooms: 3,
        bathrooms: 3,
        price: 15000000,
        image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=500",
        amenities: ["parking", "garden", "pool", "gym", "security"],
        description: "Spacious 3-bedroom house with all modern amenities."
    },
    {
        id: 5,
        title: "Beachside Villa in Chennai",
        type: "villa",
        location: "chennai",
        bedrooms: 5,
        bathrooms: 4,
        price: 35000000,
        image: "https://luxurystays.in/ecr/lsecr401/10.jpg",
        amenities: ["parking", "garden", "pool", "security"],
        description: "Stunning beachside villa with panoramic ocean views."
    },
    {
        id: 6,
        title: "Modern Condo in Hyderabad",
        type: "condo",
        location: "hyderabad",
        bedrooms: 2,
        bathrooms: 2,
        price: 6500000,
        image: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=500",
        amenities: ["parking", "gym", "security"],
        description: "Contemporary condo with city skyline views."
    },
    {
        id: 7,
        title: "Family House in Kolkata",
        type: "house",
        location: "kolkata",
        bedrooms: 4,
        bathrooms: 3,
        price: 9500000,
        image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=500",
        amenities: ["parking", "garden"],
        description: "Perfect family home in a quiet neighborhood."
    },
    {
        id: 8,
        title: "Penthouse Apartment",
        type: "apartment",
        location: "mumbai",
        bedrooms: 3,
        bathrooms: 3,
        price: 45000000,
        image: "https://images.unsplash.com/photo-1600566752355-35792bedcfea?w=500",
        amenities: ["parking", "garden", "pool", "gym", "security"],
        description: "Exclusive penthouse with panoramic city views."
    }
];

let filteredProperties = [...properties];
let realEstateData = [];
let isUsingRealData = false;

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    loadRealEstateData();
    displayProperties(properties);
    setupPriceRange();
    setupEventListeners();
    setupSmartFilters();
});

// Setup event listeners
function setupEventListeners() {
    // Search input
    document.getElementById('searchInput').addEventListener('input', performSearch);
    
    // Filter checkboxes
    const filterInputs = document.querySelectorAll('input[type="checkbox"], select');
    filterInputs.forEach(input => {
        input.addEventListener('change', applyFilters);
    });
    
    // Price range sliders
    document.getElementById('priceMin').addEventListener('input', updatePriceLabels);
    document.getElementById('priceMax').addEventListener('input', updatePriceLabels);
}

// Setup price range sliders
function setupPriceRange() {
    const priceMin = document.getElementById('priceMin');
    const priceMax = document.getElementById('priceMax');
    
    priceMin.addEventListener('input', function() {
        if (parseInt(priceMin.value) >= parseInt(priceMax.value)) {
            priceMax.value = priceMin.value;
        }
        updatePriceLabels();
    });
    
    priceMax.addEventListener('input', function() {
        if (parseInt(priceMax.value) <= parseInt(priceMin.value)) {
            priceMin.value = priceMax.value;
        }
        updatePriceLabels();
    });
}

// Update price range labels
function updatePriceLabels() {
    const priceMin = document.getElementById('priceMin');
    const priceMax = document.getElementById('priceMax');
    const minLabel = document.getElementById('minPriceLabel');
    const maxLabel = document.getElementById('maxPriceLabel');
    
    minLabel.textContent = formatPrice(parseInt(priceMin.value));
    maxLabel.textContent = formatPrice(parseInt(priceMax.value));
}

// Format price for display
function formatPrice(price) {
    return '₹' + price.toLocaleString('en-IN');
}

// Perform search
function performSearch() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    
    if (searchTerm === '') {
        filteredProperties = [...properties];
    } else {
        filteredProperties = properties.filter(property => 
            property.title.toLowerCase().includes(searchTerm) ||
            property.description.toLowerCase().includes(searchTerm) ||
            property.location.toLowerCase().includes(searchTerm)
        );
    }
    
    applyFilters();
}

// Apply filters
function applyFilters() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    let results = [...properties];
    
    // Apply search filter
    if (searchTerm !== '') {
        results = results.filter(property => 
            property.title.toLowerCase().includes(searchTerm) ||
            property.description.toLowerCase().includes(searchTerm) ||
            property.location.toLowerCase().includes(searchTerm)
        );
    }
    
    // Apply property type filter
    const selectedTypes = Array.from(document.querySelectorAll('input[name="propertyType"]:checked'))
        .map(input => input.value);
    if (selectedTypes.length > 0) {
        results = results.filter(property => selectedTypes.includes(property.type));
    }
    
    // Apply bedrooms filter
    const selectedBedrooms = Array.from(document.querySelectorAll('input[name="bedrooms"]:checked'))
        .map(input => parseInt(input.value));
    if (selectedBedrooms.length > 0) {
        results = results.filter(property => {
            if (selectedBedrooms.includes(4)) {
                return property.bedrooms >= 4 || selectedBedrooms.includes(property.bedrooms);
            }
            return selectedBedrooms.includes(property.bedrooms);
        });
    }
    
    // Apply bathrooms filter
    const selectedBathrooms = Array.from(document.querySelectorAll('input[name="bathrooms"]:checked'))
        .map(input => parseInt(input.value));
    if (selectedBathrooms.length > 0) {
        results = results.filter(property => {
            if (selectedBathrooms.includes(3)) {
                return property.bathrooms >= 3 || selectedBathrooms.includes(property.bathrooms);
            }
            return selectedBathrooms.includes(property.bathrooms);
        });
    }
    
    // Apply price range filter
    const minPrice = parseInt(document.getElementById('priceMin').value);
    const maxPrice = parseInt(document.getElementById('priceMax').value);
    results = results.filter(property => property.price >= minPrice && property.price <= maxPrice);
    
    // Apply location filter
    const selectedLocation = document.getElementById('locationFilter').value;
    if (selectedLocation !== '') {
        results = results.filter(property => property.location === selectedLocation);
    }
    
    // Apply amenities filter
    const selectedAmenities = Array.from(document.querySelectorAll('input[name="amenities"]:checked'))
        .map(input => input.value);
    if (selectedAmenities.length > 0) {
        results = results.filter(property => 
            selectedAmenities.every(amenity => property.amenities.includes(amenity))
        );
    }
    
    filteredProperties = results;
    displayProperties(filteredProperties);
}

// Display properties
function displayProperties(propertiesToShow) {
    const propertiesGrid = document.getElementById('propertiesGrid');
    const noResults = document.getElementById('noResults');
    const resultsCount = document.getElementById('resultsCount');
    
    resultsCount.textContent = `${propertiesToShow.length} properties found`;
    
    if (propertiesToShow.length === 0) {
        propertiesGrid.innerHTML = '';
        noResults.style.display = 'block';
        return;
    }
    
    noResults.style.display = 'none';
    
    const placeholder = 'https://via.placeholder.com/800x500?text=Property+Image';
    propertiesGrid.innerHTML = propertiesToShow.map(property => {
        const saved = (typeof window !== 'undefined' && window.isPropertySaved) ? window.isPropertySaved(property.id) : false;
        const saveLabel = saved ? 'Saved' : 'Save';
        const saveIcon = saved ? 'fas fa-heart' : 'far fa-heart';
        return `
        <div class="property-card">
            <div class="property-image">
                <img src="${property.image}" alt="${property.title}" onerror="this.onerror=null;this.src='${placeholder}';">
                <div class="property-type">${property.type.charAt(0).toUpperCase() + property.type.slice(1)}</div>
            </div>
            <div class="property-info">
                <h4>${property.title}</h4>
                <p class="property-location">
                    <i class="fas fa-map-marker-alt"></i>
                    ${property.location.charAt(0).toUpperCase() + property.location.slice(1)}
                </p>
                <p class="property-description">${property.description}</p>
                <div class="property-details">
                    <div class="detail">
                        <i class="fas fa-bed"></i>
                        <span>${property.bedrooms} Bed${property.bedrooms > 1 ? 's' : ''}</span>
                    </div>
                    <div class="detail">
                        <i class="fas fa-bath"></i>
                        <span>${property.bathrooms} Bath${property.bathrooms > 1 ? 's' : ''}</span>
                    </div>
                </div>
                <div class="property-amenities">
                    ${property.amenities.map(amenity => `
                        <span class="amenity">${amenity.charAt(0).toUpperCase() + amenity.slice(1)}</span>
                    `).join('')}
                </div>
                <div class="property-price">
                    <span class="price">${formatPrice(property.price)}</span>
                </div>
                <div class="buttons" style="display:flex; gap:.5rem;">
                    <button class="btn-primary property-btn" onclick="viewProperty(${property.id})">
                        <i class="fas fa-eye"></i>
                        View Details
                    </button>
                    <button class="btn-secondary wishlist-toggle-btn" data-id="${property.id}" data-title="${property.title.replace(/"/g, '&quot;')}" data-price="${property.price}" data-image="${property.image.replace(/"/g, '&quot;')}" data-location="${property.location}">
                        <i class="${saveIcon}"></i> ${saveLabel}
                    </button>
                </div>
            </div>
        </div>`;
    }).join('');

    // Wire wishlist buttons
    propertiesGrid.querySelectorAll('.wishlist-toggle-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (!(window && window.toggleWishlistItem && window.isPropertySaved)) return;
            const property = {
                id: btn.getAttribute('data-id'),
                title: btn.getAttribute('data-title'),
                price: Number(btn.getAttribute('data-price') || 0),
                image: btn.getAttribute('data-image'),
                location: btn.getAttribute('data-location')
            };
            const { saved } = window.toggleWishlistItem(property);
            // Update button state
            btn.innerHTML = saved ? '<i class="fas fa-heart"></i> Saved' : '<i class="far fa-heart"></i> Save';
        });
    });
}

// Clear all filters
function clearFilters() {
    // Clear search input
    document.getElementById('searchInput').value = '';
    
    // Clear all checkboxes
    document.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
        checkbox.checked = false;
    });
    
    // Reset location filter
    document.getElementById('locationFilter').value = '';
    
    // Reset price range
    document.getElementById('priceMin').value = 0;
    document.getElementById('priceMax').value = 10000000;
    updatePriceLabels();
    
    // Reset results
    filteredProperties = [...properties];
    displayProperties(filteredProperties);
}

// Load real estate data from API
async function loadRealEstateData() {
    try {
        const response = await fetch(`${API_BASE_URL}/property_stats`);
        const data = await response.json();
        
        if (data.status === 'ok') {
            console.log('Real estate data loaded:', data.stats);
            // Load sample properties from API
            await loadSampleProperties();
        }
    } catch (error) {
        console.log('Using sample data - API not available');
    }
}

// Load sample properties from API
async function loadSampleProperties() {
    try {
        const response = await fetch(`${API_BASE_URL}/budget_recommendations`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                min_budget: 0,
                max_budget: 100000000,
                max_results: 20
            })
        });
        
        const data = await response.json();
        
        if (data.status === 'ok' && data.recommendations.length > 0) {
            realEstateData = data.recommendations;
            isUsingRealData = true;
            console.log('Loaded real estate data:', realEstateData.length, 'properties');
        }
    } catch (error) {
        console.log('Could not load real estate data, using sample data');
    }
}

// Setup smart filters
function setupSmartFilters() {
    // Show/hide workplace location inputs based on smart filters
    const smartFilters = document.querySelectorAll('input[name="smartFilters"]');
    smartFilters.forEach(filter => {
        filter.addEventListener('change', function() {
            const workplaceGroup = document.getElementById('workplaceGroup');
            if (this.value === 'nearWorkplace' && this.checked) {
                workplaceGroup.style.display = 'block';
            } else if (this.value === 'nearWorkplace' && !this.checked) {
                workplaceGroup.style.display = 'none';
            }
        });
    });
}

// Get smart recommendations
async function getSmartRecommendations() {
    const preferences = getFilterPreferences();
    
    try {
        const response = await fetch(`${API_BASE_URL}/recommend_properties`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(preferences)
        });
        
        const data = await response.json();
        
        if (data.status === 'ok') {
            realEstateData = data.recommendations;
            isUsingRealData = true;
            displayRealEstateProperties(realEstateData);
        } else {
            alert('Error getting recommendations: ' + data.message);
        }
    } catch (error) {
        console.error('Error getting recommendations:', error);
        alert('Failed to get recommendations. Please try again.');
    }
}

// Get filter preferences
function getFilterPreferences() {
    const preferences = {};
    
    // Budget
    const minPrice = parseInt(document.getElementById('priceMin').value);
    const maxPrice = parseInt(document.getElementById('priceMax').value);
    if (minPrice > 0) preferences.budget_min = minPrice;
    if (maxPrice < 100000000) preferences.budget_max = maxPrice;
    
    // Property details
    const selectedBedrooms = Array.from(document.querySelectorAll('input[name="bedrooms"]:checked'))
        .map(input => parseInt(input.value));
    if (selectedBedrooms.length === 1) {
        preferences.bedrooms = selectedBedrooms[0];
    }
    
    const selectedBathrooms = Array.from(document.querySelectorAll('input[name="bathrooms"]:checked'))
        .map(input => parseInt(input.value));
    if (selectedBathrooms.length === 1) {
        preferences.bathrooms = selectedBathrooms[0];
    }
    
    // Property type
    const selectedTypes = Array.from(document.querySelectorAll('input[name="propertyType"]:checked'))
        .map(input => input.value);
    if (selectedTypes.length === 1) {
        const typeMap = {
            'apartment': 0,
            'house': 1,
            'villa': 2,
            'condo': 0
        };
        preferences.property_type = typeMap[selectedTypes[0]];
    }
    
    // Smart filters
    const smartFilters = Array.from(document.querySelectorAll('input[name="smartFilters"]:checked'))
        .map(input => input.value);
    
    if (smartFilters.includes('nearWorkplace')) {
        const lat = document.getElementById('workplaceLat').value;
        const lon = document.getElementById('workplaceLon').value;
        const maxCommute = document.getElementById('maxCommute').value;
        
        if (lat && lon) {
            preferences.workplace_lat = parseFloat(lat);
            preferences.workplace_lon = parseFloat(lon);
            preferences.max_commute_km = parseInt(maxCommute) || 15;
        }
    }
    
    return preferences;
}

// Display real estate properties
function displayRealEstateProperties(properties) {
    const propertiesGrid = document.getElementById('propertiesGrid');
    const noResults = document.getElementById('noResults');
    const resultsCount = document.getElementById('resultsCount');
    
    resultsCount.textContent = `${properties.length} properties found`;
    
    if (properties.length === 0) {
        propertiesGrid.innerHTML = '';
        noResults.style.display = 'block';
        return;
    }
    
    noResults.style.display = 'none';
    
    propertiesGrid.innerHTML = properties.map(property => {
        const score = property.score ? Math.round(property.score * 100) : 0;
        const priceFormatted = formatPrice(property.price);
        const areaFormatted = property.area ? `${property.area} sq ft` : 'N/A';
        
        return `
        <div class="property-card">
            ${property.score ? `<div class="recommendation-score">${score}% Match</div>` : ''}
            <div class="property-image">
                <i class="fas fa-home"></i>
            </div>
            <div class="property-info">
                <h4>${property.title || 'Property'}</h4>
                <p class="property-location">
                    <i class="fas fa-map-marker-alt"></i>
                    ${property.locality_name || 'Mumbai'}
                </p>
                <p class="property-description">Beautiful property in a great location</p>
                <div class="property-details">
                    <div class="detail">
                        <i class="fas fa-bed"></i>
                        <span>${property.bedroom_num || 0} Bed${(property.bedroom_num || 0) > 1 ? 's' : ''}</span>
                    </div>
                    <div class="detail">
                        <i class="fas fa-bath"></i>
                        <span>${property.bathroom_num || 0} Bath${(property.bathroom_num || 0) > 1 ? 's' : ''}</span>
                    </div>
                    <div class="detail">
                        <i class="fas fa-ruler-combined"></i>
                        <span>${areaFormatted}</span>
                    </div>
                </div>
                <div class="property-price">
                    <span class="price">${priceFormatted}</span>
                </div>
                <div class="buttons" style="display:flex; gap:.5rem;">
                    <button class="btn-primary property-btn" onclick="viewRealEstateProperty(${property.property_id})">
                        <i class="fas fa-eye"></i>
                        View Details
                    </button>
                    <button class="btn-secondary" onclick="toggleFavorite(${property.property_id})">
                        <i class="far fa-heart"></i>
                        Save
                    </button>
                </div>
            </div>
        </div>`;
    }).join('');
}

// View real estate property details
async function viewRealEstateProperty(propertyId) {
    try {
        const response = await fetch(`${API_BASE_URL}/property_details/${propertyId}`);
        const data = await response.json();
        
        if (data.status === 'ok') {
            showPropertyModal(data.property);
        } else {
            alert('Property details not found');
        }
    } catch (error) {
        console.error('Error fetching property details:', error);
        alert('Failed to load property details');
    }
}

// Show property modal
function showPropertyModal(property) {
    const modal = document.createElement('div');
    modal.className = 'property-modal';
    modal.innerHTML = `
        <div class="modal-overlay" onclick="this.parentElement.remove()">
            <div class="modal-content" onclick="event.stopPropagation()">
                <div class="modal-header">
                    <h2>${property.title || 'Property Details'}</h2>
                    <button class="modal-close" onclick="this.closest('.property-modal').remove()">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="property-detail-grid">
                        <div class="detail-section">
                            <h3>Price Information</h3>
                            <p><strong>Price:</strong> ${formatPrice(property.price)}</p>
                            <p><strong>Price per sq ft:</strong> ₹${property.price_per_sqft?.toLocaleString() || 'N/A'}</p>
                            <p><strong>Area:</strong> ${property.area || 'N/A'} sq ft</p>
                        </div>
                        <div class="detail-section">
                            <h3>Property Details</h3>
                            <p><strong>Bedrooms:</strong> ${property.bedroom_num || 0}</p>
                            <p><strong>Bathrooms:</strong> ${property.bathroom_num || 0}</p>
                            <p><strong>Balconies:</strong> ${property.balcony_num || 0}</p>
                            <p><strong>Furnishing:</strong> ${property.furnishing_text || 'N/A'}</p>
                        </div>
                        <div class="detail-section">
                            <h3>Location</h3>
                            <p><strong>Locality:</strong> ${property.locality_name || 'N/A'}</p>
                            <p><strong>Property Type:</strong> ${property.property_type_text || 'N/A'}</p>
                            <p><strong>Age:</strong> ${property.age || 'N/A'} years</p>
                            <p><strong>Floors:</strong> ${property.total_floors || 'N/A'}</p>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn-primary" onclick="toggleFavorite(${property.property_id}); this.closest('.property-modal').remove();">
                        <i class="fas fa-heart"></i> Save Property
                    </button>
                    <button class="btn-secondary" onclick="this.closest('.property-modal').remove()">
                        Close
                    </button>
                </div>
            </div>
        </div>
    `;

    // Add modal styles
    const style = document.createElement('style');
    style.textContent = `
        .property-modal {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            z-index: 1000;
        }
        .modal-overlay {
            background: rgba(0,0,0,0.7);
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 2rem;
        }
        .modal-content {
            background: white;
            border-radius: 15px;
            max-width: 600px;
            width: 100%;
            max-height: 80vh;
            overflow-y: auto;
        }
        .modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 1.5rem;
            border-bottom: 1px solid #eee;
        }
        .modal-close {
            background: none;
            border: none;
            font-size: 2rem;
            cursor: pointer;
            color: #666;
        }
        .modal-body {
            padding: 1.5rem;
        }
        .property-detail-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 1.5rem;
        }
        .detail-section h3 {
            color: #333;
            margin-bottom: 1rem;
            border-bottom: 2px solid #007bff;
            padding-bottom: 0.5rem;
        }
        .detail-section p {
            margin-bottom: 0.5rem;
            color: #666;
        }
        .modal-footer {
            padding: 1.5rem;
            border-top: 1px solid #eee;
            display: flex;
            gap: 1rem;
            justify-content: flex-end;
        }
        .recommendation-score {
            position: absolute;
            top: 1rem;
            right: 1rem;
            background: rgba(0,123,255,0.9);
            color: white;
            padding: 0.5rem 1rem;
            border-radius: 20px;
            font-weight: 600;
            font-size: 0.9rem;
        }
    `;
    document.head.appendChild(style);
    document.body.appendChild(modal);
}

// Toggle favorite
function toggleFavorite(propertyId) {
    // This would integrate with a favorites system
    console.log('Toggle favorite for property:', propertyId);
}

// View property details
function viewProperty(propertyId) {
    if (isUsingRealData) {
        viewRealEstateProperty(propertyId);
    } else {
        const property = properties.find(p => p.id === propertyId);
        if (property) {
            alert(`Property: ${property.title}\nPrice: ${formatPrice(property.price)}\nLocation: ${property.location}\nBedrooms: ${property.bedrooms}\nBathrooms: ${property.bathrooms}\n\n${property.description}`);
        }
    }
}
