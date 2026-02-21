// Simple JavaScript for Real Estate Website

// Wait for page to load
document.addEventListener('DOMContentLoaded', function() {
    
    // Check if user is logged in and update navigation
    updateNavigation();
    
    // Check if we're on login or register page
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    // Login form handling
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleLogin();
        });
    }

// -------------------- Wishlist Utilities --------------------
function getCurrentUserSafe() {
    try { return JSON.parse(localStorage.getItem('currentUser') || 'null'); } catch { return null; }
}

function wishlistKey() {
    const user = getCurrentUserSafe();
    const email = user && user.email ? user.email : 'guest';
    return `wishlist:${email}`;
}

function getWishlist() {
    try { return JSON.parse(localStorage.getItem(wishlistKey()) || '[]'); } catch { return []; }
}

function saveWishlist(list) {
    try { localStorage.setItem(wishlistKey(), JSON.stringify(list || [])); } catch {}
}

function isPropertySaved(propertyId) {
    const list = getWishlist();
    return list.some(p => String(p.id) === String(propertyId));
}

function toggleWishlistItem(propertyObj) {
    if (!propertyObj || typeof propertyObj.id === 'undefined') return { saved: false, list: getWishlist() };
    const list = getWishlist();
    const idx = list.findIndex(p => String(p.id) === String(propertyObj.id));
    let saved;
    if (idx >= 0) {
        list.splice(idx, 1);
        saved = false;
        showMessage('Property removed from wishlist');
    } else {
        // Store minimal fields needed to render on profile
        const pick = (({ id, title, price, image, location }) => ({ id, title, price, image, location }))(propertyObj);
        list.unshift(pick);
        saved = true;
        showMessage('Property saved to wishlist!');
    }
    saveWishlist(list);
    return { saved, list };
}

function inr(n) {
    try { return Number(n || 0).toLocaleString('en-IN'); } catch { return String(n); }
}

function renderWishlistOnProfile(gridEl, emptyEl) {
    const list = getWishlist();
    if (!list || list.length === 0) {
        gridEl.innerHTML = '';
        emptyEl.style.display = 'block';
        return;
    }
    emptyEl.style.display = 'none';
    const placeholder = 'https://via.placeholder.com/800x500?text=Property+Image';
    gridEl.innerHTML = list.map(p => `
        <div class="property-card">
            <div class="property-image">
                <img src="${p.image || placeholder}" alt="${p.title || 'Saved property'}" onerror="this.onerror=null;this.src='${placeholder}';">
            </div>
            <div class="property-info">
                <h4>${p.title || 'Saved property'}</h4>
                <p class="property-location"><i class="fas fa-map-marker-alt"></i> ${(p.location || '').toString().charAt(0).toUpperCase() + (p.location || '').toString().slice(1)}</p>
                <div class="property-price"><span class="price">₹${inr(p.price || 0)}</span></div>
                <div class="buttons" style="margin-top:.5rem;display:flex;gap:.5rem;">
                    <button class="btn-secondary wishlist-remove-btn" data-id="${p.id}"><i class="fas fa-heart-broken"></i> Remove</button>
                </div>
            </div>
        </div>
    `).join('');

    gridEl.querySelectorAll('.wishlist-remove-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-id');
            toggleWishlistItem({ id });
            renderWishlistOnProfile(gridEl, emptyEl);
        });
    });
}

// Expose limited API for other scripts
window.isPropertySaved = isPropertySaved;
window.toggleWishlistItem = toggleWishlistItem;
window.renderWishlistOnProfile = renderWishlistOnProfile;
    
    // Register form handling
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleRegister();
        });
    }
    
    // Homepage browse navigation (for index page)
    const searchButton = document.querySelector('.search-box button');
    const searchInput = document.querySelector('.search-box input');

    if (searchButton && searchInput) {
        // Always navigate to browse page on click
        searchButton.addEventListener('click', function() {
            window.location.href = 'browse.html';
        });

        // Navigate on Enter key as well
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                window.location.href = 'browse.html';
            }
        });
    }
    
    // Gallery image click functionality (for index page)
    const galleryItems = document.querySelectorAll('.gallery-item');
    const mainImage = document.querySelector('.property-image img');
    
    if (galleryItems.length > 0 && mainImage) {
        galleryItems.forEach(function(item, index) {
            item.addEventListener('click', function() {
                const clickedImage = item.querySelector('img').src;
                mainImage.src = clickedImage;
                
                // Update photo counter
                const imageInfo = document.querySelector('.image-info span');
                if (imageInfo) {
                    imageInfo.textContent = (index + 1) + ' of 5 photos';
                }
                
                // Show feedback
                showMessage('Viewing photo ' + (index + 1));
            });
        });
    }
    
    // Save button functionality (for index page)
    const saveButton = document.querySelector('.btn-secondary');
    if (saveButton) {
        let isSaved = false;
        
        saveButton.addEventListener('click', function() {
            if (!isSaved) {
                saveButton.textContent = 'Saved!';
                saveButton.style.backgroundColor = '#27ae60';
                isSaved = true;
                showMessage('Property saved to favorites!');
            } else {
                saveButton.textContent = 'Save';
                saveButton.style.backgroundColor = '#95a5a6';
                isSaved = false;
                showMessage('Property removed from favorites');
            }
        });
    }
    
    // Contact Agent button (for index page)
    const contactButton = document.querySelector('.btn-primary');
    if (contactButton && contactButton.textContent.includes('Contact')) {
        contactButton.addEventListener('click', function() {
            window.location.href = 'agent.html';
        });
    }
    
    // Navigation links - messages removed as requested
    const navLinks = document.querySelectorAll('.nav a');
    
    navLinks.forEach(function(link) {
        link.addEventListener('click', function(e) {
            // Don't prevent default for actual links
            if (this.getAttribute('href') === '#') {
                e.preventDefault();
                // Navigation message removed
            }
        });
    });
    
    // Property slider initialization (index page)
    const slider = document.querySelector('.property-slider');
    if (slider) {
        initPropertySlider(slider);
    }

// Initialize property slider (homepage)
function initPropertySlider(sliderEl) {
    const track = sliderEl.querySelector('.slides');
    let slides = Array.from(sliderEl.querySelectorAll('.slide'));
    const prevBtn = sliderEl.querySelector('.slider-control.prev');
    const nextBtn = sliderEl.querySelector('.slider-control.next');
    let index = 0;
    let autoTimer = null;

    // If only one slide exists, add more from preset data
    if (slides.length <= 1) {
        const extraProps = [
            {
                title: 'Cozy Suburban Home',
                location: 'Thane, Maharashtra',
                img: 'https://images.unsplash.com/photo-1560185008-b033106af12c?auto=format&fit=crop&w=1200&q=80',
                badge: 'Popular',
                features: [
                    { icon: 'fas fa-bed', text: '3 Bedrooms' },
                    { icon: 'fas fa-bath', text: '2 Bathrooms' },
                    { icon: 'fas fa-tree', text: 'Garden' }
                ],
                price: 'Rupee 85,000',
                period: 'per month'
            },
            {
                title: 'Sea View Condo',
                location: 'Mumbai, Maharashtra',
                img: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
                badge: 'Sea View',
                features: [
                    { icon: 'fas fa-bed', text: '2 Bedrooms' },
                    { icon: 'fas fa-bath', text: '2 Bathrooms' },
                    { icon: 'fas fa-water', text: 'Pool' }
                ],
                price: 'Rupee 1,10,000',
                period: 'per month'
            }
        ];

        extraProps.forEach(p => {
            const html = `
                <div class="slide">
                    <div class="property-image">
                        <img src="${p.img}" alt="${p.title}">
                        <div class="image-info">
                            <span>${p.badge}</span>
                        </div>
                    </div>
                    <div class="property-details">
                        <h3>${p.title}</h3>
                        <p class="location">
                            <i class="fas fa-map-marker-alt"></i>
                            ${p.location}
                        </p>
                        <div class="features">
                            ${p.features.map(f => `
                                <div class=\"feature\">
                                    <i class=\"${f.icon}\"></i>
                                    <span>${f.text}</span>
                                </div>
                            `).join('')}
                        </div>
                        <div class="price">
                            <span class="amount">${p.price}</span>
                            <span class="period">${p.period}</span>
                        </div>
                        <div class="buttons">
                            <button class="btn-primary">Contact Agent</button>
                            <button class="btn-secondary">Save</button>
                        </div>
                    </div>
                </div>`;
            track.insertAdjacentHTML('beforeend', html);
        });

        slides = Array.from(sliderEl.querySelectorAll('.slide'));
    }

    // Size track and slides so translateX(-100%) moves exactly one slide
    function layout() {
        const count = slides.length;
        track.style.width = `${count * 100}%`;
        slides.forEach(s => {
            s.style.flex = '0 0 auto';
            s.style.width = `${100 / count}%`;
        });
    }
    layout();

    function goTo(i) {
        index = (i + slides.length) % slides.length;
        const offset = -(index * (100 / slides.length));
        track.style.transform = `translateX(${offset}%)`;
    }

    function next() { goTo(index + 1); }
    function prev() { goTo(index - 1); }

    function startAuto() {
        stopAuto();
        autoTimer = setInterval(next, 5000);
    }

    function stopAuto() {
        if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    }

    // Events
    prevBtn?.addEventListener('click', () => { prev(); startAuto(); });
    nextBtn?.addEventListener('click', () => { next(); startAuto(); });

    sliderEl.addEventListener('mouseenter', stopAuto);
    sliderEl.addEventListener('mouseleave', startAuto);

    // Touch support (basic swipe)
    let startX = 0;
    sliderEl.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; stopAuto(); }, { passive: true });
    sliderEl.addEventListener('touchend', (e) => {
        const endX = e.changedTouches[0].clientX;
        const dx = endX - startX;
        if (Math.abs(dx) > 40) { dx < 0 ? next() : prev(); }
        startAuto();
    });

    // Init
    goTo(0);
    startAuto();

    // Set background-image on the left image column, not the entire slide
    slides.forEach(slide => {
        try {
            const imgWrap = slide.querySelector('.property-image');
            const imgEl = imgWrap?.querySelector('img');
            if (imgWrap && imgEl && imgEl.src) {
                // Clear any slide-level background from previous behavior
                slide.style.backgroundImage = '';
                slide.classList.remove('bg-slide');

                // Apply background to the image cell
                imgWrap.classList.add('bg-cell');
                imgWrap.style.display = '';
                imgWrap.style.backgroundImage = `url('${imgEl.src}')`;
                // Remove inline img to avoid layering issues
                imgEl.remove();
            }
        } catch (_) { /* no-op */ }
    });
}

    // Manual image slideshow (skip when slider is present)
    if (mainImage && !document.querySelector('.property-slider')) {
        let currentImageIndex = 0;
        const images = [
            'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1505691723518-36a5ac3b2ef5?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1494526585095-c41746248156?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80'
        ];
        
        // Add navigation arrows to the main image
        addImageNavigation(mainImage, images, currentImageIndex);
    }

    // Loan page logic
    const loanForm = document.getElementById('loanForm');
    if (loanForm) {
        const priceEl = document.getElementById('propertyPrice');
        const downEl = document.getElementById('downPayment');
        const rateEl = document.getElementById('interestRate');
        const tenureEl = document.getElementById('tenureYears');
        const incomeEl = document.getElementById('monthlyIncome');
        const existingEmiEl = document.getElementById('existingEmi');

        const emiEl = document.getElementById('resultEmi');
        const totalInterestEl = document.getElementById('resultTotalInterest');
        const totalAmountEl = document.getElementById('resultTotalAmount');
        const eligibilityEl = document.getElementById('resultEligibility');
        const bankNameEl = document.getElementById('bankName');
        const bankLinkEl = document.getElementById('bankLink');

        function toNumber(v) { return Math.max(0, Number(String(v).replace(/[, ]/g, '')) || 0); }
        function inr(n) { try { return n.toLocaleString('en-IN', { maximumFractionDigits: 0 }); } catch { return String(Math.round(n)); } }

        function computeEMI(P, annualRate, years) {
            const n = Math.max(1, Math.round(years * 12));
            const r = Math.max(0, annualRate) / 12 / 100;
            if (r === 0) return P / n;
            const pow = Math.pow(1 + r, n);
            return (P * r * pow) / (pow - 1);
        }

        function suggestBank(principal) {
            if (principal >= 10000000) {
                return { name: 'SBI Home Loan', url: 'https://homeloans.sbi/' };
            } else if (principal >= 5000000) {
                return { name: 'HDFC Home Loan', url: 'https://www.hdfc.com/home-loan' };
            } else if (principal >= 3000000) {
                return { name: 'Axis Bank Home Loan', url: 'https://www.axisbank.com/retail/loans/home-loan' };
            }
            return { name: 'ICICI Home Loan', url: 'https://www.icicibank.com/Personal-Banking/loans/home-loan/index.page' };
        }

        function recalc() {
            const price = toNumber(priceEl.value);
            const down = toNumber(downEl.value);
            const annualRate = toNumber(rateEl.value);
            const years = toNumber(tenureEl.value);
            const income = toNumber(incomeEl.value);
            const existing = toNumber(existingEmiEl.value);

            const principal = Math.max(0, price - down);
            const emi = computeEMI(principal, annualRate, years);
            const months = Math.max(1, Math.round(years * 12));
            const totalPay = emi * months;
            const totalInt = Math.max(0, totalPay - principal);

            const capacity = Math.max(0, income - existing);
            const maxAllowed = capacity * 0.4;
            const eligible = emi <= maxAllowed && principal > 0 && annualRate >= 0 && years > 0;

            emiEl.textContent = `₹ ${inr(emi)}/mo`;
            totalInterestEl.textContent = `₹ ${inr(totalInt)}`;
            totalAmountEl.textContent = `₹ ${inr(totalPay)}`;
            eligibilityEl.textContent = eligible ? 'Eligible based on 40% income rule' : 'Not eligible with current inputs';
            eligibilityEl.style.color = eligible ? '#22c55e' : '#ef4444';

            const bank = suggestBank(principal);
            bankNameEl.textContent = bank.name;
            bankLinkEl.href = bank.url;
        }

        ['input', 'change'].forEach(evt => {
            loanForm.addEventListener(evt, recalc);
        });
        loanForm.addEventListener('submit', function(e) {
            e.preventDefault();
            recalc();
        });
        recalc();
    }

    

});

// Add manual image navigation controls
function addImageNavigation(mainImage, images, currentImageIndex) {
    const propertyImage = document.querySelector('.property-image');
    
    // Create navigation arrows
    const leftArrow = document.createElement('button');
    leftArrow.innerHTML = '<i class="fas fa-chevron-left"></i>';
    leftArrow.className = 'image-nav-btn image-nav-left';
    leftArrow.style.cssText = `
        position: absolute;
        left: 1rem;
        top: 50%;
        transform: translateY(-50%);
        background: rgba(0, 0, 0, 0.7);
        color: white;
        border: none;
        padding: 1rem;
        border-radius: 50%;
        cursor: pointer;
        font-size: 1.2rem;
        z-index: 10;
        transition: all 0.3s ease;
    `;
    
    const rightArrow = document.createElement('button');
    rightArrow.innerHTML = '<i class="fas fa-chevron-right"></i>';
    rightArrow.className = 'image-nav-btn image-nav-right';
    rightArrow.style.cssText = `
        position: absolute;
        right: 1rem;
        top: 50%;
        transform: translateY(-50%);
        background: rgba(0, 0, 0, 0.7);
        color: white;
        border: none;
        padding: 1rem;
        border-radius: 50%;
        cursor: pointer;
        font-size: 1.2rem;
        z-index: 10;
        transition: all 0.3s ease;
    `;
    
    // Add hover effects
    leftArrow.addEventListener('mouseenter', () => {
        leftArrow.style.background = 'rgba(0, 0, 0, 0.9)';
        leftArrow.style.transform = 'translateY(-50%) scale(1.1)';
    });
    
    leftArrow.addEventListener('mouseleave', () => {
        leftArrow.style.background = 'rgba(0, 0, 0, 0.7)';
        leftArrow.style.transform = 'translateY(-50%) scale(1)';
    });
    
    rightArrow.addEventListener('mouseenter', () => {
        rightArrow.style.background = 'rgba(0, 0, 0, 0.9)';
        rightArrow.style.transform = 'translateY(-50%) scale(1.1)';
    });
    
    rightArrow.addEventListener('mouseleave', () => {
        rightArrow.style.background = 'rgba(0, 0, 0, 0.7)';
        rightArrow.style.transform = 'translateY(-50%) scale(1)';
    });
    
    // Add click handlers
    leftArrow.addEventListener('click', () => {
        currentImageIndex = currentImageIndex === 0 ? images.length - 1 : currentImageIndex - 1;
        updateMainImage(mainImage, images, currentImageIndex);
    });
    
    rightArrow.addEventListener('click', () => {
        currentImageIndex = (currentImageIndex + 1) % images.length;
        updateMainImage(mainImage, images, currentImageIndex);
    });
    
    // Append arrows to property image container
    propertyImage.appendChild(leftArrow);
    propertyImage.appendChild(rightArrow);
    
    // Update gallery click handlers to work with new system
    const galleryItems = document.querySelectorAll('.gallery-item');
    galleryItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            currentImageIndex = index;
            updateMainImage(mainImage, images, currentImageIndex);
        });
        
        // Add hover effect
        item.addEventListener('mouseenter', () => {
            item.style.transform = 'scale(1.05)';
        });
        
        item.addEventListener('mouseleave', () => {
            item.style.transform = 'scale(1)';
        });
    });
}

// Update main image function
function updateMainImage(mainImage, images, currentImageIndex) {
    mainImage.src = images[currentImageIndex];
    
    // Update photo counter
    const imageInfo = document.querySelector('.image-info span');
    if (imageInfo) {
        imageInfo.textContent = (currentImageIndex + 1) + ' of 5 photos';
    }
    
    // Message popup removed as requested
}

// Update navigation based on login status
function updateNavigation() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    const nav = document.querySelector('.nav');
    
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
  <div class="sidebar-overlay" id="sidebarOverlay"></div>
  <div class="hamburger-dropdown" role="menu">
    <div class="sidebar-header">
      <h3 class="sidebar-title">Menu</h3>
      <button class="sidebar-close" aria-label="Close menu">
        <i class="fas fa-times"></i>
      </button>
    </div>
    <div class="sidebar-nav">
      <a href="dashboard.html" role="menuitem">
        <i class="fas fa-chart-line"></i>
        Dashboard
      </a>
      <a href="recommendations.html" role="menuitem">
        <i class="fas fa-magic"></i>
        Smart Recommendations
      </a>
      <a href="chatbot.html" role="menuitem">
        <i class="fas fa-robot"></i>
        Chatbot
      </a>
      <a href="loan.html" role="menuitem">
        <i class="fas fa-calculator"></i>
        Loan Calculator
      </a>
      <a href="ai-price-prediction.html" role="menuitem">
        <i class="fas fa-brain"></i>
        AI Price Prediction
      </a>
      <a href="about.html" role="menuitem">
        <i class="fas fa-info-circle"></i>
        About
      </a>
      <a href="#" role="menuitem" class="voice-assistant-link">
        <i class="fas fa-microphone"></i>
        AI Voice Assistant
      </a>
    </div>
    <div class="sidebar-footer">
      <p>House Predictions</p>
    </div>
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
            <span style="color: #3498db; font-weight: bold; margin-left: 6px;">Welcome, ${currentUser.firstName}!</span>
        `;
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
  <div class="sidebar-overlay" id="sidebarOverlay"></div>
  <div class="hamburger-dropdown" role="menu">
    <div class="sidebar-header">
      <h3 class="sidebar-title">Menu</h3>
      <button class="sidebar-close" aria-label="Close menu">
        <i class="fas fa-times"></i>
      </button>
    </div>
    <div class="sidebar-nav">
      <a href="dashboard.html" role="menuitem">
        <i class="fas fa-chart-line"></i>
        Dashboard
      </a>
      <a href="recommendations.html" role="menuitem">
        <i class="fas fa-magic"></i>
        Smart Recommendations
      </a>
      <a href="chatbot.html" role="menuitem">
        <i class="fas fa-robot"></i>
        Chatbot
      </a>
      <a href="loan.html" role="menuitem">
        <i class="fas fa-calculator"></i>
        Loan Calculator
      </a>
      <a href="ai-price-prediction.html" role="menuitem">
        <i class="fas fa-brain"></i>
        AI Price Prediction
      </a>
      <a href="about.html" role="menuitem">
        <i class="fas fa-info-circle"></i>
        About
      </a>
      <a href="#" role="menuitem" class="voice-assistant-link">
        <i class="fas fa-microphone"></i>
        AI Voice Assistant
      </a>
    </div>
    <div class="sidebar-footer">
      <p>House Predictions</p>
    </div>
  </div>
            </div>
            <a href="login.html">Login</a>
            <a href="register.html">Register</a>
        `;
    }

    // Highlight active link based on current page
    const currentPage = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    nav.querySelectorAll('a[href]')?.forEach(a => {
        const href = a.getAttribute('href');
        if (href && !href.startsWith('#') && href.toLowerCase() === currentPage) {
            a.classList.add('active');
        }
    });

    // Wire up profile dropdown and logout
    const toggle = nav.querySelector('.profile-toggle');
    const dropdown = nav.querySelector('.profile-dropdown');
    const logoutAnchor = nav.querySelector('.logout-link');
    if (toggle && dropdown) {
        toggle.addEventListener('click', (e) => {
            e.preventDefault();
            const open = dropdown.classList.toggle('open');
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
        document.addEventListener('click', (e) => {
            if (!dropdown.contains(e.target) && !toggle.contains(e.target)) {
                dropdown.classList.remove('open');
                toggle.setAttribute('aria-expanded', 'false');
            }
        });
    }
    if (logoutAnchor) {
        logoutAnchor.addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
    }

    // Wire up hamburger sidebar
    const hamToggle = nav.querySelector('.hamburger-toggle');
    const hamDropdown = nav.querySelector('.hamburger-dropdown');
    const sidebarOverlay = nav.querySelector('.sidebar-overlay');
    const sidebarClose = nav.querySelector('.sidebar-close');

    if (hamToggle && hamDropdown && sidebarOverlay) {
        // Open sidebar
        hamToggle.addEventListener('click', (e) => {
            e.preventDefault();
            openSidebar();
        });
        
        // Close sidebar
        const closeSidebar = () => {
            hamDropdown.classList.remove('open');
            sidebarOverlay.classList.remove('open');
            hamToggle.setAttribute('aria-expanded', 'false');
            document.body.style.overflow = '';
        };
        
        // Close on overlay click
        sidebarOverlay.addEventListener('click', closeSidebar);
        
        // Close on close button click
        if (sidebarClose) {
            sidebarClose.addEventListener('click', closeSidebar);
        }
        
        // Close on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && hamDropdown.classList.contains('open')) {
                closeSidebar();
            }
        });
        
        // Close on link click
        hamDropdown.querySelectorAll('a[href]').forEach(link => {
            link.addEventListener('click', () => {
                if (link.getAttribute('href') !== '#') {
                    closeSidebar();
                }
            });
        });
    }

    function openSidebar() {
        hamDropdown.classList.add('open');
        sidebarOverlay.classList.add('open');
        hamToggle.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
    }

    // Wire up voice assistant link
    const voiceAssistantLink = nav.querySelector('.voice-assistant-link');
    if (voiceAssistantLink) {
        voiceAssistantLink.addEventListener('click', (e) => {
            e.preventDefault();
            // Close sidebar
            if (hamDropdown && sidebarOverlay) {
                hamDropdown.classList.remove('open');
                sidebarOverlay.classList.remove('open');
                hamToggle.setAttribute('aria-expanded', 'false');
                document.body.style.overflow = '';
            }
            
            // Navigate to voice assistant page
            window.location.href = 'voice-assistant.html';
        });
    }
}

// Logout function
function logout() {
    localStorage.removeItem('currentUser');
    showMessage('You have been logged out successfully.', 'success');
    updateNavigation();
    
    // Redirect to home page
    setTimeout(function() {
        window.location.href = 'index.html';
    }, 1500);
}

// Populate profile page
document.addEventListener('DOMContentLoaded', function() {
    const nameEl = document.getElementById('profileName');
    const emailEl = document.getElementById('profileEmail');
    const phoneEl = document.getElementById('profilePhone');
    if (nameEl && emailEl && phoneEl) {
        const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
        if (currentUser) {
            nameEl.textContent = `${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim();
            emailEl.textContent = currentUser.email || '';
            phoneEl.textContent = currentUser.phone || '';
        } else {
            nameEl.textContent = 'Guest';
            emailEl.textContent = '-';
            phoneEl.textContent = '-';
        }
    }

    // Render wishlist on profile page if containers exist
    const wishlistGrid = document.getElementById('wishlistGrid');
    const wishlistEmpty = document.getElementById('wishlistEmpty');
    if (wishlistGrid && wishlistEmpty) {
        renderWishlistOnProfile(wishlistGrid, wishlistEmpty);
    }
});

// Login form handling
function handleLogin() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    if (!email || !password) {
        showMessage('Please fill in all fields', 'error');
        return;
    }
    
    // Simple validation
    if (!isValidEmail(email)) {
        showMessage('Please enter a valid email address', 'error');
        return;
    }
    
    // Check if user exists in localStorage
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        // Store current user session
        localStorage.setItem('currentUser', JSON.stringify({
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            phone: user.phone,
            userType: user.userType
        }));
        
        showMessage('Login successful! Welcome back!', 'success');
        
        // Update navigation immediately
        updateNavigation();
        
        // Redirect to home page after successful login
        setTimeout(function() {
            window.location.href = 'index.html';
        }, 1500);
    } else {
        showMessage('Invalid email or password. Please try again.', 'error');
    }
}

// Register form handling
function handleRegister() {
    const firstName = document.getElementById('firstName').value;
    const lastName = document.getElementById('lastName').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const terms = document.querySelector('input[name="terms"]').checked;
    
    // Validation
    if (!firstName || !lastName || !email || !phone || !password || !confirmPassword) {
        showMessage('Please fill in all fields', 'error');
        return;
    }
    
    if (!isValidEmail(email)) {
        showMessage('Please enter a valid email address', 'error');
        return;
    }
    
    if (password.length < 6) {
        showMessage('Password must be at least 6 characters long', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showMessage('Passwords do not match', 'error');
        return;
    }
    
    if (!terms) {
        showMessage('Please accept the terms and conditions', 'error');
        return;
    }
    
    // Check if user already exists
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const existingUser = users.find(u => u.email === email);
    
    if (existingUser) {
        showMessage('An account with this email already exists. Please use a different email.', 'error');
        return;
    }
    
    // Create new user
    const newUser = {
        firstName: firstName,
        lastName: lastName,
        email: email,
        phone: phone,
        password: password,
        userType: 'buyer', // Default user type
        createdAt: new Date().toISOString()
    };
    
    // Add user to localStorage
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    showMessage('Account created successfully! Welcome to House Predictions!', 'success');
    
    // Redirect to login page after successful registration
    setTimeout(function() {
        window.location.href = 'login.html';
    }, 2000);
}

// Email validation
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Password toggle functionality
function togglePassword() {
    const passwordInput = document.getElementById('password');
    const toggleButton = document.querySelector('.toggle-password i');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleButton.className = 'fas fa-eye-slash';
    } else {
        passwordInput.type = 'password';
        toggleButton.className = 'fas fa-eye';
    }
}

function toggleConfirmPassword() {
    const passwordInput = document.getElementById('confirmPassword');
    const toggleButton = document.querySelectorAll('.toggle-password')[1].querySelector('i');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleButton.className = 'fas fa-eye-slash';
    } else {
        passwordInput.type = 'password';
        toggleButton.className = 'fas fa-eye';
    }
}

// Simple message function
function showMessage(message, type = 'success') {
    // Create a simple notification
    const notification = document.createElement('div');
    const bgColor = type === 'error' ? '#e74c3c' : '#27ae60';
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background-color: ${bgColor};
        color: white;
        padding: 1rem 2rem;
        border-radius: 5px;
        z-index: 1000;
        font-weight: bold;
        box-shadow: 0 2px 10px rgba(0,0,0,0.3);
        max-width: 300px;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(function() {
        notification.remove();
    }, 3000);
}

// Map view switching function
function switchMapView(viewType) {
    const mapBtns = document.querySelectorAll('.map-btn');
    const mapPlaceholder = document.querySelector('.map-placeholder');
    
    // Update active button
    mapBtns.forEach(btn => btn.classList.remove('active'));
    event.target.closest('.map-btn').classList.add('active');
    
    // Change map background based on view type
    if (viewType === 'satellite') {
        mapPlaceholder.style.background = 'linear-gradient(45deg, #2d5016, #1a3009)';
        showMessage('Switched to satellite view');
    } else {
        mapPlaceholder.style.background = 'linear-gradient(45deg, #e0e7ff, #f3e8ff)';
        showMessage('Switched to map view');
    }
}

// Contact modal function (for index page)
function showContactModal() {
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0,0,0,0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
    `;
    
    const modalContent = document.createElement('div');
    modalContent.style.cssText = `
        background-color: white;
        padding: 2rem;
        border-radius: 10px;
        max-width: 400px;
        width: 90%;
        text-align: center;
    `;
    
    modalContent.innerHTML = `
        <h3 style="color: #2c3e50; margin-bottom: 1rem;">Contact Agent</h3>
        <p style="margin-bottom: 1.5rem; color: #7f8c8d;">Get in touch with abc for more information about this property.</p>
        <div style="margin-bottom: 1.5rem;">
            <p><strong>Phone:</strong> +91 9999999999</p>
            <p><strong>Email:</strong> email.com</p>
        </div>
        <button onclick="this.closest('.modal').remove()" style="background-color: #3498db; color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 5px; cursor: pointer; font-weight: bold;">
            Close
        </button>
    `;
    
    modal.className = 'modal';
    modal.appendChild(modalContent);
    document.body.appendChild(modal);
    
    // Close modal when clicking outside
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
}