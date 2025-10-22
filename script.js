// User Management System
document.addEventListener('DOMContentLoaded', function() {
    // Initialize variables
    let selectedRole = null;
    let currentUser = null;
    const mainWebsite = document.getElementById('main-website');
    const sellerDashboard = document.getElementById('seller-dashboard');
    const buyerDashboard = document.getElementById('buyer-dashboard');
    const roleSelectionModal = new bootstrap.Modal(document.getElementById('roleSelectionModal'));
    const loginModal = new bootstrap.Modal(document.getElementById('loginModal'));
    const signupModal = new bootstrap.Modal(document.getElementById('signupModal'));
    
    // Initialize sample data if not exists
    initializeSampleData();
    
    // Check if user is already logged in
    checkExistingLogin();

    // Signup form submission
    document.getElementById('signupForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const name = document.getElementById('signupName').value;
        const email = document.getElementById('signupEmail').value;
        const password = document.getElementById('signupPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        // Validate passwords match
        if (password !== confirmPassword) {
            alert('Passwords do not match!');
            return;
        }

        // Check if user already exists
        if (userExists(email)) {
            alert('An account with this email already exists!');
            return;
        }

        // Create new user
        createUser(name, email, password);
        signupModal.hide();
        roleSelectionModal.show();
    });

    // Login form submission
    document.getElementById('loginForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        if (authenticateUser(email, password)) {
            loginModal.hide();
            const user = getUserByEmail(email);
            showDashboard(user.role);
        } else {
            alert('Invalid email or password!');
        }
    });

    // Role selection
    const roleCards = document.querySelectorAll('.role-card');
    roleCards.forEach(card => {
        card.addEventListener('click', function() {
            // Remove selected class from all cards
            roleCards.forEach(c => c.classList.remove('selected'));
            // Add selected class to clicked card
            this.classList.add('selected');
            // Enable confirm button
            document.getElementById('confirmRoleBtn').disabled = false;
            // Store selected role
            selectedRole = this.getAttribute('data-role');
        });
    });

    // Confirm role selection
    document.getElementById('confirmRoleBtn').addEventListener('click', function() {
        if (selectedRole && currentUser) {
            // Update user role
            updateUserRole(currentUser.email, selectedRole);
            showDashboard(selectedRole);
            roleSelectionModal.hide();
        }
    });

    // Dashboard links in footer
    document.getElementById('sellerDashboardLink').addEventListener('click', function(e) {
        e.preventDefault();
        if (currentUser) {
            showDashboard(currentUser.role);
        } else {
            loginModal.show();
        }
    });

    document.getElementById('buyerDashboardLink').addEventListener('click', function(e) {
        e.preventDefault();
        if (currentUser) {
            showDashboard(currentUser.role);
        } else {
            loginModal.show();
        }
    });

    // Logout functionality
    document.getElementById('logoutSeller').addEventListener('click', function(e) {
        e.preventDefault();
        logoutUser();
    });

    document.getElementById('logoutBuyer').addEventListener('click', function(e) {
        e.preventDefault();
        logoutUser();
    });

    // Account deactivation
    document.getElementById('deactivateAccountSeller')?.addEventListener('click', function(e) {
        e.preventDefault();
        deactivateAccount();
    });

    document.getElementById('deactivateAccountBuyer')?.addEventListener('click', function(e) {
        e.preventDefault();
        deactivateAccount();
    });

    // User Management Functions
    function initializeSampleData() {
        if (!localStorage.getItem('directTradeUsers')) {
            const sampleUsers = [
                {
                    id: 1,
                    name: 'Sarah Johnson',
                    email: 'sarah@example.com',
                    password: 'password123',
                    role: 'seller',
                    active: true,
                    joinDate: new Date().toISOString(),
                    lastLogin: new Date().toISOString()
                },
                {
                    id: 2,
                    name: 'Michael Chen',
                    email: 'michael@example.com',
                    password: 'password123',
                    role: 'buyer',
                    active: true,
                    joinDate: new Date().toISOString(),
                    lastLogin: new Date().toISOString()
                }
            ];
            localStorage.setItem('directTradeUsers', JSON.stringify(sampleUsers));
        }

        // Initialize sample products if not exists
        if (!localStorage.getItem('directTradeProducts')) {
            const sampleProducts = [
                {
                    id: 1,
                    sellerId: 1,
                    title: 'Handcrafted Wooden Desk',
                    price: 245.00,
                    category: 'furniture',
                    description: 'Beautiful handcrafted wooden desk made from reclaimed wood.',
                    images: [],
                    status: 'active',
                    created: new Date().toISOString(),
                    sales: 12
                },
                {
                    id: 2,
                    sellerId: 1,
                    title: 'Organic Cotton T-Shirt',
                    price: 24.99,
                    category: 'clothing',
                    description: '100% organic cotton t-shirt, comfortable and eco-friendly.',
                    images: [],
                    status: 'active',
                    created: new Date().toISOString(),
                    sales: 28
                }
            ];
            localStorage.setItem('directTradeProducts', JSON.stringify(sampleProducts));
        }

        // Initialize sample orders if not exists
        if (!localStorage.getItem('directTradeOrders')) {
            const sampleOrders = [
                {
                    id: 'DT-7842',
                    buyerId: 2,
                    sellerId: 1,
                    productId: 1,
                    quantity: 1,
                    total: 245.00,
                    status: 'pending',
                    orderDate: new Date().toISOString(),
                    deliveryAddress: '123 Main St, City, State 12345'
                }
            ];
            localStorage.setItem('directTradeOrders', JSON.stringify(sampleOrders));
        }
    }

    function userExists(email) {
        const users = getUsers();
        return users.some(user => user.email === email && user.active);
    }

    function getUserByEmail(email) {
        const users = getUsers();
        return users.find(user => user.email === email && user.active);
    }

    function getUsers() {
        return JSON.parse(localStorage.getItem('directTradeUsers') || '[]');
    }

    function createUser(name, email, password) {
        const users = getUsers();
        const newUser = {
            id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
            name: name,
            email: email,
            password: password, // In a real app, this should be hashed
            role: null,
            active: true,
            joinDate: new Date().toISOString(),
            lastLogin: new Date().toISOString(),
            profile: {
                phone: '',
                address: '',
                bio: ''
            }
        };
        users.push(newUser);
        localStorage.setItem('directTradeUsers', JSON.stringify(users));
        currentUser = newUser;
        return newUser;
    }

    function updateUserRole(email, role) {
        const users = getUsers();
        const userIndex = users.findIndex(user => user.email === email);
        if (userIndex !== -1) {
            users[userIndex].role = role;
            users[userIndex].lastLogin = new Date().toISOString();
            localStorage.setItem('directTradeUsers', JSON.stringify(users));
            currentUser = users[userIndex];
        }
    }

    function authenticateUser(email, password) {
        const users = getUsers();
        const user = users.find(user => 
            user.email === email && 
            user.password === password && 
            user.active
        );
        
        if (user) {
            // Update last login
            const userIndex = users.findIndex(u => u.id === user.id);
            users[userIndex].lastLogin = new Date().toISOString();
            localStorage.setItem('directTradeUsers', JSON.stringify(users));
            
            currentUser = users[userIndex];
            return true;
        }
        return false;
    }

    function checkExistingLogin() {
        const lastUserEmail = localStorage.getItem('directTradeLastUser');
        if (lastUserEmail) {
            const user = getUserByEmail(lastUserEmail);
            if (user && user.active) {
                currentUser = user;
                showDashboard(user.role);
            }
        }
    }

    // Animation code (same as before)
    const animatedElements = document.querySelectorAll('.animate-fadeInUp');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = 1;
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1 });

    animatedElements.forEach(el => {
        el.style.opacity = 0;
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        observer.observe(el);
    });
});

// Category Navigation
document.addEventListener('DOMContentLoaded', function() {
    // Add click event listeners to all category cards
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.addEventListener('click', function() {
            const category = this.getAttribute('data-category');
            openCategoryPage(category);
        });
    });

    // Check if we're on a category page and load appropriate products
    const urlParams = new URLSearchParams(window.location.search);
    const categoryParam = urlParams.get('category');
    if (categoryParam) {
        loadCategoryPage(categoryParam);
    }
});

function openCategoryPage(category) {
    // Navigate to category page with category parameter
    window.location.href = `category.html?category=${category}`;
    // If you want to use the same HTML file, you can use:
    // window.location.href = `index.html?category=${category}&page=category`;
}

// Function to load category page content
function loadCategoryPage(category) {
    // Update page title and header based on category
    const categoryNames = {
        'electronics': 'Electronics',
        'fashion': 'Fashion',
        'home-garden': 'Home & Garden',
        'sports': 'Sports',
        'books': 'Books',
        'automotive': 'Automotive',
        'games-toys': 'Games & Toys',
        'food-beverages': 'Food & Beverages'
    };

    const categoryName = categoryNames[category] || 'Category';
    document.title = `${categoryName} - DirectTrade`;
    
    // Update header content
    const categoryHeader = document.querySelector('.category-header');
    if (categoryHeader) {
        categoryHeader.innerHTML = `
            <div class="container">
                <div class="row align-items-center">
                    <div class="col-md-8">
                        <h1>${categoryName}</h1>
                        <p>Discover amazing ${categoryName.toLowerCase()} products from independent sellers</p>
                    </div>
                    <div class="col-md-4 text-md-end">
                        <a href="index.html" class="back-to-categories">
                            <i class="fas fa-arrow-left me-2"></i>Back to Categories
                        </a>
                    </div>
                </div>
            </div>
        `;
    }

    // Load products for this category
    loadCategoryProducts(category);
}

// Sample product data - in a real app, this would come from a database
const sampleProducts = {
    electronics: [
        {
            id: 1,
            name: "Wireless Bluetooth Headphones",
            price: 79.99,
            seller: "TechGadgets Inc",
            rating: 4.5,
            image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&h=400&q=80"
        },
        {
            id: 2,
            name: "Smartphone 128GB",
            price: 599.99,
            seller: "MobileTech",
            rating: 4.8,
            image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&h=400&q=80"
        },
        {
            id: 3,
            name: "Laptop Stand Aluminum",
            price: 45.99,
            seller: "OfficePro",
            rating: 4.3,
            image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&h=400&q=80"
        },
        {
            id: 4,
            name: "Wireless Mouse",
            price: 29.99,
            seller: "ComputerAccessories",
            rating: 4.6,
            image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&h=400&q=80"
        },
        {
            id: 5,
            name: "Tablet 10 inch",
            price: 299.99,
            seller: "TechWorld",
            rating: 4.4,
            image: "https://images.unsplash.com/photo-1561154464-82e9adf32764?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&h=400&q=80"
        },
        {
            id: 6,
            name: "Smart Watch",
            price: 199.99,
            seller: "WearableTech",
            rating: 4.7,
            image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&h=400&q=80"
        }
    ],
    fashion: [
        {
            id: 7,
            name: "Men's Casual Shirt",
            price: 45.99,
            seller: "FashionHub",
            rating: 4.2,
            image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&h=400&q=80"
        },
        {
            id: 8,
            name: "Women's Summer Dress",
            price: 65.99,
            seller: "StyleBoutique",
            rating: 4.8,
            image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&h=400&q=80"
        },
        {
            id: 9,
            name: "Women's White Leather Handbag",
            price: 50.99,
            seller: "FemmeGlowEssentials",
            rating: 5.0,
            image: "https://images.unsplash.com/photo-1506152983158-b4a74a01c721?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTl8fGZhc2hpb258ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&q=60&w=500"
        },
        {
            id: 10,
            name: "Black long sleeve shirt",
            price: 65.99,
            seller: "VogueVista",
            rating: 4.0,
            image: "https://images.unsplash.com/photo-1601762603339-fd61e28b698a?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTB8fGZhc2hpb258ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&q=60&w=500"
        },
        {
            id: 11,
            name: "Black suit jacket",
            price: 60.01,
            seller: "TurkishTailors",
            rating: 4.6,
            image: "https://images.unsplash.com/photo-1617113930975-f9c7243ae527?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8ZmFzaGlvbiUyMG1lbnxlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&q=60&w=500"
        },
        {
            id: 12,
            name: "White low top sneakers",
            price: 25.99,
            seller: "FashionHub",
            rating: 3.8,
            image: "https://images.unsplash.com/photo-1544441893-675973e31985?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTV8fGNsb3RoaW5nfGVufDB8fDB8fHww&auto=format&fit=crop&q=60&w=500"
        },
        
    ],
   
    // Add products for other categories...
   sports: [
        {
            id: 13,
            name: "Mountain Bike",
            price: 499.99,
            seller: "OutdoorGear",
            rating: 4.5,
            image: "https://plus.unsplash.com/premium_photo-1684820878202-52781d8e0ea9?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8c3BvcnRzfGVufDB8fDB8fHww&auto=format&fit=crop&q=60&w=500"
        },
        {
            id: 14,
            name: "Spalding Basketball",
            price: 29.99,
            seller: "FitnessWorld",
            rating: 4.3,
            image: "https://images.unsplash.com/photo-1519861531473-9200262188bf?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8YmFza2V0YmFsbHxlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&q=60&w=500"
        },
        {
            id: 15,
            name: "Tennis Racket",
            price: 89.99,
            seller: "SportyGoods",
            rating: 4.7,
            image: "https://plus.unsplash.com/premium_photo-1666913667082-c1fecc45275d?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8dGVubmlzfGVufDB8fDB8fHww&auto=format&fit=crop&q=60&w=500"
        },
        {
            id: 16,
            name: "Soccer Ball & boots Set",
            price: 59.99,
            seller: "AdidasOfficial",
            rating: 4.5,
            image: "https://images.unsplash.com/photo-1511886929837-354d827aae26?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTh8fHNvY2NlcnxlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&q=60&w=500"
        },
        {
            id: 17,
            name: "Nikey Sketchers",
            price: 29.99,
            seller: "NikeStore",
            rating: 4.5,
            image: "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTh8fHJ1bm5pbmd8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&q=60&w=500"
        },
        {
            id: 18,
            name: "Brown wilson american football",
            price: 39.99,
            seller: "wilsonSports",
            rating: 4.5,
            image: "https://images.unsplash.com/photo-1566577739254-faaafa7b4fa7?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTZ8fGZvb3RiYWxsJTIwYW1lcmljYW58ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&q=60&w=500"
        },
        {
            id: 19,
            name: "Leather baseball glove and ball",
            price: 91.99,
            seller: "skySports",
            rating: 4.5,
            image: "https://images.unsplash.com/photo-1620740528428-59fb523a484a?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NTl8fGJhc2ViYWxsfGVufDB8fDB8fHww&auto=format&fit=crop&q=60&w=500"
        },
        {
            id: 20,
            name: "Yellow and blue volleyball",
            price: 15.99,
            seller: "MikasaSports",
            rating: 4.5,
            image: "https://images.unsplash.com/photo-1588492069485-d05b56b2831d?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Nnx8dm9sbGV5YmFsbHxlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&q=60&w=500"
        },

   ],
   books: [
        {
            id: 21,
            name: "The Great Gatsby",
            price: 10.99,
            seller: "BookWorld",
            rating: 4.4,
            image: "https://plus.unsplash.com/premium_photo-1664006988924-16f386bcd40e?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8Ym9va3xlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&q=60&w=500"
        },
        
   ]
};

function loadCategoryProducts(category) {
    const productGrid = document.querySelector('.product-grid');
    if (!productGrid) return;

    const products = sampleProducts[category] || [];
    
    if (products.length === 0) {
        productGrid.innerHTML = `
            <div class="col-12 text-center py-5">
                <i class="fas fa-box-open fa-3x text-muted mb-3"></i>
                <h4>No products available</h4>
                <p class="text-muted">Check back later for new ${category} products</p>
            </div>
        `;
        return;
    }

    productGrid.innerHTML = products.map(product => `
        <div class="product-card">
            <img src="${product.image}" alt="${product.name}" class="product-image">
            <div class="product-info">
                <h4 class="product-title">${product.name}</h4>
                <div class="product-price">$${product.price}</div>
                <div class="product-seller">By ${product.seller}</div>
                <div class="product-rating">
                    ${generateStarRating(product.rating)}
                    <span class="ms-1">(${product.rating})</span>
                </div>
                <button class="btn-view-product" onclick="viewProduct(${product.id})">
                    <i class="fas fa-eye me-2"></i>View Product
                </button>
            </div>
        </div>
    `).join('');
}

function generateStarRating(rating) {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
    
    let stars = '';
    for (let i = 0; i < fullStars; i++) {
        stars += '<i class="fas fa-star"></i>';
    }
    if (halfStar) {
        stars += '<i class="fas fa-star-half-alt"></i>';
    }
    for (let i = 0; i < emptyStars; i++) {
        stars += '<i class="far fa-star"></i>';
    }
    return stars;
}

function viewProduct(productId) {
    alert(`Viewing product ${productId} - This would open a product detail page in a real application`);
    // In a real app: window.location.href = `product.html?id=${productId}`;
}