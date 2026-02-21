// Sample property data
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
        image: "https://images.unsplash.com/photo-1600607687644-c7171b42498b?w=500",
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

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    displayProperties(properties);
    setupPriceRange();
    setupEventListeners();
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
    
    propertiesGrid.innerHTML = propertiesToShow.map(property => `
        <div class="property-card">
            <div class="property-image">
                <img src="${property.image}" alt="${property.title}">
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
                <button class="btn-primary property-btn" onclick="viewProperty(${property.id})">
                    <i class="fas fa-eye"></i>
                    View Details
                </button>
            </div>
        </div>
    `).join('');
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

// View property details
function viewProperty(propertyId) {
    const property = properties.find(p => p.id === propertyId);
    if (property) {
        alert(`Property: ${property.title}\nPrice: ${formatPrice(property.price)}\nLocation: ${property.location}\nBedrooms: ${property.bedrooms}\nBathrooms: ${property.bathrooms}\n\n${property.description}`);
    }
}
