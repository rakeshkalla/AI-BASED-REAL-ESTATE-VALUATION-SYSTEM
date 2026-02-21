// recommendations.js
class PropertyRecommendations {
    constructor() {
        this.apiBaseUrl = 'http://localhost:5000';
        this.currentPage = 1;
        this.itemsPerPage = 12;
        this.currentView = 'grid';
        this.currentRecommendations = [];
        this.favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
        
        this.initializeEventListeners();
        this.loadLocalities();
    }

    initializeEventListeners() {
        // Form submission
        document.getElementById('preferencesForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.getRecommendations();
        });

        // Auto-fill Mumbai coordinates
        document.getElementById('workplaceLat').addEventListener('focus', () => {
            if (!document.getElementById('workplaceLat').value) {
                document.getElementById('workplaceLat').value = '19.0760';
            }
        });

        document.getElementById('workplaceLon').addEventListener('focus', () => {
            if (!document.getElementById('workplaceLon').value) {
                document.getElementById('workplaceLon').value = '72.8777';
            }
        });
    }

    async loadLocalities() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/localities`);
            const data = await response.json();
            
            if (data.status === 'ok') {
                this.localities = data.localities;
                this.populateLocalitySuggestions();
            }
        } catch (error) {
            console.error('Error loading localities:', error);
        }
    }

    populateLocalitySuggestions() {
        // This could be enhanced to show locality suggestions
        console.log('Loaded localities:', this.localities.length);
    }

    async getRecommendations() {
        const formData = new FormData(document.getElementById('preferencesForm'));
        const preferences = {};
        
        // Convert form data to object
        for (let [key, value] of formData.entries()) {
            if (value) {
                preferences[key] = value;
            }
        }

        // Convert numeric fields
        if (preferences.budget_min) preferences.budget_min = parseFloat(preferences.budget_min);
        if (preferences.budget_max) preferences.budget_max = parseFloat(preferences.budget_max);
        if (preferences.bedrooms) preferences.bedrooms = parseInt(preferences.bedrooms);
        if (preferences.bathrooms) preferences.bathrooms = parseInt(preferences.bathrooms);
        if (preferences.property_type) preferences.property_type = parseInt(preferences.property_type);
        if (preferences.workplace_lat) preferences.workplace_lat = parseFloat(preferences.workplace_lat);
        if (preferences.workplace_lon) preferences.workplace_lon = parseFloat(preferences.workplace_lon);
        if (preferences.max_commute_km) preferences.max_commute_km = parseInt(preferences.max_commute_km);

        this.showLoading(true);
        this.hideResults();

        try {
            const response = await fetch(`${this.apiBaseUrl}/recommend_properties`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(preferences)
            });

            const data = await response.json();
            
            if (data.status === 'ok') {
                this.currentRecommendations = data.recommendations;
                this.displayRecommendations();
                this.showResults();
            } else {
                this.showError(data.message || 'Failed to get recommendations');
            }
        } catch (error) {
            console.error('Error getting recommendations:', error);
            this.showError('Failed to connect to recommendation service');
        } finally {
            this.showLoading(false);
        }
    }

    displayRecommendations() {
        const container = document.getElementById('propertiesGrid');
        const resultsCount = document.getElementById('resultsCount');
        
        if (this.currentRecommendations.length === 0) {
            this.showNoResults();
            return;
        }

        resultsCount.textContent = `${this.currentRecommendations.length} properties found`;
        
        // Calculate pagination
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        const pageRecommendations = this.currentRecommendations.slice(startIndex, endIndex);

        container.innerHTML = pageRecommendations.map(property => this.createPropertyCard(property)).join('');
        
        this.updatePagination();
    }

    createPropertyCard(property) {
        const isFavorite = this.favorites.includes(property.property_id);
        const priceFormatted = this.formatPrice(property.price);
        const areaFormatted = property.area ? `${property.area} sq ft` : 'N/A';
        const score = property.score ? Math.round(property.score * 100) : 0;
        
        return `
            <div class="property-card">
                ${property.score ? `<div class="recommendation-score">${score}% Match</div>` : ''}
                <div class="property-image">
                    <i class="fas fa-home"></i>
                </div>
                <div class="property-content">
                    <h3 class="property-title">${property.title || 'Property'}</h3>
                    <div class="property-price">${priceFormatted}</div>
                    <div class="property-details">
                        <div class="detail-item">
                            <i class="fas fa-bed"></i>
                            <span>${property.bedroom_num || 0} Beds</span>
                        </div>
                        <div class="detail-item">
                            <i class="fas fa-bath"></i>
                            <span>${property.bathroom_num || 0} Baths</span>
                        </div>
                        <div class="detail-item">
                            <i class="fas fa-ruler-combined"></i>
                            <span>${areaFormatted}</span>
                        </div>
                        <div class="detail-item">
                            <i class="fas fa-map-marker-alt"></i>
                            <span>${property.locality_name || 'Mumbai'}</span>
                        </div>
                    </div>
                    <div class="property-location">
                        <i class="fas fa-map-pin"></i>
                        ${property.latitude ? `Lat: ${property.latitude.toFixed(4)}` : ''}
                        ${property.longitude ? `Lng: ${property.longitude.toFixed(4)}` : ''}
                    </div>
                    <div class="property-actions">
                        <button class="btn-action btn-primary" onclick="recommendations.viewPropertyDetails(${property.property_id})">
                            <i class="fas fa-eye"></i> View Details
                        </button>
                        <button class="btn-action btn-secondary" onclick="recommendations.toggleFavorite(${property.property_id})">
                            <i class="fas fa-heart${isFavorite ? '' : '-o'}"></i>
                            ${isFavorite ? 'Saved' : 'Save'}
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    formatPrice(price) {
        if (price >= 10000000) {
            return `₹${(price / 10000000).toFixed(1)} Cr`;
        } else if (price >= 100000) {
            return `₹${(price / 100000).toFixed(1)} L`;
        } else {
            return `₹${price.toLocaleString()}`;
        }
    }

    async viewPropertyDetails(propertyId) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/property_details/${propertyId}`);
            const data = await response.json();
            
            if (data.status === 'ok') {
                this.showPropertyModal(data.property);
            } else {
                this.showError('Property details not found');
            }
        } catch (error) {
            console.error('Error fetching property details:', error);
            this.showError('Failed to load property details');
        }
    }

    showPropertyModal(property) {
        // Create modal HTML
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
                                <p><strong>Price:</strong> ${this.formatPrice(property.price)}</p>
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
                        <button class="btn-action btn-primary" onclick="recommendations.toggleFavorite(${property.property_id}); this.closest('.property-modal').remove();">
                            <i class="fas fa-heart"></i> Save Property
                        </button>
                        <button class="btn-action btn-secondary" onclick="this.closest('.property-modal').remove()">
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
        `;
        document.head.appendChild(style);
        document.body.appendChild(modal);
    }

    toggleFavorite(propertyId) {
        const index = this.favorites.indexOf(propertyId);
        if (index > -1) {
            this.favorites.splice(index, 1);
        } else {
            this.favorites.push(propertyId);
        }
        localStorage.setItem('favorites', JSON.stringify(this.favorites));
        
        // Update UI
        this.displayRecommendations();
    }

    updatePagination() {
        const totalPages = Math.ceil(this.currentRecommendations.length / this.itemsPerPage);
        const pagination = document.getElementById('pagination');
        
        if (totalPages <= 1) {
            pagination.innerHTML = '';
            return;
        }

        let paginationHTML = '';
        
        // Previous button
        paginationHTML += `
            <button class="page-btn" ${this.currentPage === 1 ? 'disabled' : ''} 
                    onclick="recommendations.goToPage(${this.currentPage - 1})">
                <i class="fas fa-chevron-left"></i>
            </button>
        `;

        // Page numbers
        for (let i = 1; i <= totalPages; i++) {
            if (i === 1 || i === totalPages || (i >= this.currentPage - 2 && i <= this.currentPage + 2)) {
                paginationHTML += `
                    <button class="page-btn ${i === this.currentPage ? 'active' : ''}" 
                            onclick="recommendations.goToPage(${i})">
                        ${i}
                    </button>
                `;
            } else if (i === this.currentPage - 3 || i === this.currentPage + 3) {
                paginationHTML += '<span class="page-btn">...</span>';
            }
        }

        // Next button
        paginationHTML += `
            <button class="page-btn" ${this.currentPage === totalPages ? 'disabled' : ''} 
                    onclick="recommendations.goToPage(${this.currentPage + 1})">
                <i class="fas fa-chevron-right"></i>
            </button>
        `;

        pagination.innerHTML = paginationHTML;
    }

    goToPage(page) {
        const totalPages = Math.ceil(this.currentRecommendations.length / this.itemsPerPage);
        if (page >= 1 && page <= totalPages) {
            this.currentPage = page;
            this.displayRecommendations();
        }
    }

    setView(view) {
        this.currentView = view;
        const container = document.getElementById('propertiesGrid');
        
        if (view === 'list') {
            container.style.gridTemplateColumns = '1fr';
        } else {
            container.style.gridTemplateColumns = 'repeat(auto-fill, minmax(350px, 1fr))';
        }
        
        // Update view buttons
        document.querySelectorAll('.view-btn').forEach(btn => btn.classList.remove('active'));
        event.target.classList.add('active');
    }

    showLoading(show) {
        const loading = document.getElementById('loading');
        if (show) {
            loading.classList.add('show');
        } else {
            loading.classList.remove('show');
        }
    }

    showResults() {
        document.getElementById('resultsSection').style.display = 'block';
        document.getElementById('noResults').style.display = 'none';
    }

    hideResults() {
        document.getElementById('resultsSection').style.display = 'none';
        document.getElementById('noResults').style.display = 'none';
    }

    showNoResults() {
        document.getElementById('resultsSection').style.display = 'none';
        document.getElementById('noResults').style.display = 'block';
    }

    showError(message) {
        alert(`Error: ${message}`);
    }
}

// Global functions
function clearForm() {
    document.getElementById('preferencesForm').reset();
    recommendations.hideResults();
}

function setView(view) {
    recommendations.setView(view);
}

// Initialize the recommendations system
const recommendations = new PropertyRecommendations();
