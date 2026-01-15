// ========== Storage Keys ==========
const ITEMS_KEY = 'shoujo_items';
const CATEGORIES_KEY = 'shoujo_categories';
const PROFILE_KEY = 'shoujo_profile';

// ========== Default Data ==========
const defaultCategories = ['Anime', 'Manga', 'Movies', 'Series', 'Books', 'Manhwa', 'Webtoon'];
const defaultProfile = {
    name: '',
    avatar: '',
    bio: '',
    frame: 'none'
};

// ========== Data Functions ==========
function getItems() {
    const data = localStorage.getItem(ITEMS_KEY);
    return data ? JSON.parse(data) : [];
}

function saveItems(items) {
    localStorage.setItem(ITEMS_KEY, JSON.stringify(items));
}

function getCategories() {
    const data = localStorage.getItem(CATEGORIES_KEY);
    return data ? JSON.parse(data) : defaultCategories;
}

function saveCategories(categories) {
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
}

function getProfile() {
    const data = localStorage.getItem(PROFILE_KEY);
    return data ? JSON.parse(data) : { ...defaultProfile };
}

function saveProfile(profile) {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// ========== Rating Labels ==========
const ratingLabels = {
    1: 'Nada',
    2: 'Poco',
    3: 'Me gustó',
    4: 'Mucho',
    5: 'De mis favoritos'
};

// ========== DOM Elements ==========
const navBtns = document.querySelectorAll('.nav-btn');
const pages = document.querySelectorAll('.page');

// Home
const itemsGrid = document.getElementById('itemsGrid');
const emptyState = document.getElementById('emptyState');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const ratingFilter = document.getElementById('ratingFilter');

// Add/Edit Form
const itemForm = document.getElementById('itemForm');
const editItemId = document.getElementById('editItemId');
const formTitleText = document.getElementById('formTitleText');
const itemTitle = document.getElementById('itemTitle');
// itemImage URL input removed - only gallery upload now
const itemImageFile = document.getElementById('itemImageFile');
const imagePreview = document.getElementById('imagePreview');
const itemCategory = document.getElementById('itemCategory');
const newCatName = document.getElementById('newCatName');
const addCatBtn = document.getElementById('addCatBtn');
const itemRewatch = document.getElementById('itemRewatch');
const itemNotes = document.getElementById('itemNotes');
const cancelBtn = document.getElementById('cancelBtn');

// Profile
const avatarFrame = document.getElementById('avatarFrame');
const avatarImage = document.getElementById('avatarImage');
const avatarPlaceholder = document.getElementById('avatarPlaceholder');
// Frame buttons removed
const profileName = document.getElementById('profileName');
const profileAvatar = document.getElementById('profileAvatar');
const profileBio = document.getElementById('profileBio');
const saveProfileBtn = document.getElementById('saveProfileBtn');
const totalItems = document.getElementById('totalItems');
const totalFavorites = document.getElementById('totalFavorites');
const totalRewatches = document.getElementById('totalRewatches');
const manageCategoriesBtn = document.getElementById('manageCategoriesBtn');

// Category Modal
const categoryModal = document.getElementById('categoryModal');
const closeCatModal = document.getElementById('closeCatModal');
const modalNewCatName = document.getElementById('modalNewCatName');
const modalAddCatBtn = document.getElementById('modalAddCatBtn');
const categoryList = document.getElementById('categoryList');

// Delete Modal
const deleteModal = document.getElementById('deleteModal');
const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
let deleteItemId = null;

// ========== Navigation ==========
navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const page = btn.dataset.page;
        
        navBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        pages.forEach(p => p.classList.remove('active'));
        
        if (page === 'home') {
            document.getElementById('homePage').classList.add('active');
        } else if (page === 'add') {
            document.getElementById('addPage').classList.add('active');
            resetForm();
        } else if (page === 'profile') {
            document.getElementById('profilePage').classList.add('active');
            loadProfile();
            updateStats();
        }
    });
});

// ========== Render Items ==========
function renderItems() {
    const items = getItems();
    const categories = getCategories();
    const search = searchInput.value.toLowerCase();
    const catFilter = categoryFilter.value;
    const ratFilter = ratingFilter.value;
    
    let filtered = items;
    
    if (search) {
        filtered = filtered.filter(item => item.title.toLowerCase().includes(search));
    }
    
    if (catFilter !== 'all') {
        filtered = filtered.filter(item => item.category === catFilter);
    }
    
    if (ratFilter !== 'all') {
        filtered = filtered.filter(item => item.rating === parseInt(ratFilter));
    }
    
    if (filtered.length === 0) {
        itemsGrid.innerHTML = '';
        emptyState.classList.add('show');
    } else {
        emptyState.classList.remove('show');
        itemsGrid.innerHTML = filtered.map(item => `
            <div class="item-card" data-id="${item.id}">
                <div class="card-actions">
                    <button class="card-action-btn edit-btn" data-id="${item.id}"><img src="assets/icon-edit.png" alt="Edit"></button>
                    <button class="card-action-btn delete" data-id="${item.id}"><img src="assets/icon-trash.png" alt="Delete"></button>
                </div>
                <div class="card-image-container">
                    ${item.image 
                        ? `<img src="${item.image}" alt="${item.title}" class="card-image" onerror="this.parentElement.innerHTML='<div class=\\'card-placeholder\\'>🎀</div>'">`
                        : `<div class="card-placeholder">🎀</div>`
                    }
                </div>
                <div class="card-content">
                    <h3 class="card-title">${item.title}</h3>
                    <span class="card-category">${item.category}</span>
                    <div class="card-rating">${ratingLabels[item.rating] || 'Me gustó'}</div>
                    ${item.rewatch > 0 ? `<div class="card-rewatch">Rewatched ${item.rewatch}x</div>` : ''}
                </div>
            </div>
        `).join('');
    }
}

// ========== Render Categories ==========
function renderCategorySelects() {
    const categories = getCategories();
    
    // Filter dropdown
    categoryFilter.innerHTML = '<option value="all">All Categories</option>' +
        categories.map(cat => `<option value="${cat}">${cat}</option>`).join('');
    
    // Form select
    itemCategory.innerHTML = categories.map(cat => `<option value="${cat}">${cat}</option>`).join('');
    
    // Modal list
    categoryList.innerHTML = categories.map(cat => `
        <li>
            <span>${cat}</span>
            <button class="delete-cat-btn" data-cat="${cat}">x</button>
        </li>
    `).join('');
}

// ========== Image Preview ==========
let currentImageData = ''; // Store base64

// File upload handler (gallery only)
itemImageFile.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            currentImageData = event.target.result;
            imagePreview.innerHTML = `<img src="${currentImageData}" alt="Preview">`;
        };
        reader.readAsDataURL(file);
    }
});

// ========== Rewatch Counter ==========
document.querySelector('.counter-btn.minus').addEventListener('click', () => {
    const val = parseInt(itemRewatch.value) || 0;
    if (val > 0) itemRewatch.value = val - 1;
});

document.querySelector('.counter-btn.plus').addEventListener('click', () => {
    const val = parseInt(itemRewatch.value) || 0;
    itemRewatch.value = val + 1;
});

// ========== Add Category Inline ==========
addCatBtn.addEventListener('click', () => {
    const name = newCatName.value.trim();
    if (name) {
        const categories = getCategories();
        if (!categories.includes(name)) {
            categories.push(name);
            saveCategories(categories);
            renderCategorySelects();
            itemCategory.value = name;
        }
        newCatName.value = '';
    }
});

// ========== Form Submit ==========
itemForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const items = getItems();
    const rating = document.querySelector('input[name="rating"]:checked')?.value || 3;
    
    const itemData = {
        id: editItemId.value || generateId(),
        title: itemTitle.value,
        image: currentImageData,
        category: itemCategory.value,
        rewatch: parseInt(itemRewatch.value) || 0,
        rating: parseInt(rating),
        notes: itemNotes.value
    };
    
    if (editItemId.value) {
        const index = items.findIndex(i => i.id === editItemId.value);
        if (index !== -1) items[index] = itemData;
    } else {
        items.push(itemData);
    }
    
    saveItems(items);
    renderItems();
    currentImageData = ''; // Reset image data
    
    // Go to home
    document.querySelector('[data-page="home"]').click();
});

// ========== Reset Form ==========
function resetForm() {
    formTitleText.textContent = 'New Entry';
    editItemId.value = '';
    itemForm.reset();
    itemRewatch.value = 0;
    currentImageData = '';
    document.querySelector('input[name="rating"][value="3"]').checked = true;
    imagePreview.innerHTML = '<span class="preview-placeholder">Preview</span>';
}

// ========== Cancel Button ==========
cancelBtn.addEventListener('click', () => {
    document.querySelector('[data-page="home"]').click();
});

// ========== Edit/Delete Items ==========
itemsGrid.addEventListener('click', (e) => {
    const editBtn = e.target.closest('.edit-btn');
    const deleteBtn = e.target.closest('.delete');
    
    if (editBtn) {
        e.stopPropagation();
        const id = editBtn.dataset.id;
        const items = getItems();
        const item = items.find(i => i.id === id);
        
        if (item) {
            formTitleText.textContent = 'Edit Entry';
            editItemId.value = item.id;
            itemTitle.value = item.title;
            itemCategory.value = item.category;
            itemRewatch.value = item.rewatch || 0;
            itemNotes.value = item.notes || '';
            
            const ratingRadio = document.querySelector(`input[name="rating"][value="${item.rating}"]`);
            if (ratingRadio) ratingRadio.checked = true;
            
            if (item.image) {
                currentImageData = item.image;
                imagePreview.innerHTML = `<img src="${item.image}" alt="Preview">`;
            } else {
                currentImageData = '';
            }
            
            document.querySelector('[data-page="add"]').click();
        }
    }
    
    if (deleteBtn) {
        e.stopPropagation();
        deleteItemId = deleteBtn.dataset.id;
        deleteModal.classList.add('show');
    }
});

// ========== Delete Modal ==========
cancelDeleteBtn.addEventListener('click', () => {
    deleteModal.classList.remove('show');
    deleteItemId = null;
});

confirmDeleteBtn.addEventListener('click', () => {
    if (deleteItemId) {
        let items = getItems();
        items = items.filter(i => i.id !== deleteItemId);
        saveItems(items);
        renderItems();
    }
    deleteModal.classList.remove('show');
    deleteItemId = null;
});

// ========== Profile ==========
function loadProfile() {
    const profile = getProfile();
    
    profileName.value = profile.name || '';
    profileAvatar.value = profile.avatar || '';
    profileBio.value = profile.bio || '';
    
    // Set avatar image
    if (profile.avatar) {
        avatarImage.src = profile.avatar;
        avatarImage.classList.add('show');
        avatarPlaceholder.classList.add('hide');
    } else {
        avatarImage.classList.remove('show');
        avatarPlaceholder.classList.remove('hide');
    }
}

function updateStats() {
    const items = getItems();
    totalItems.textContent = items.length;
    totalFavorites.textContent = items.filter(i => i.rating === 5).length;
    totalRewatches.textContent = items.reduce((sum, i) => sum + (i.rewatch || 0), 0);
}

// Save profile
saveProfileBtn.addEventListener('click', () => {
    const profile = {
        name: profileName.value,
        avatar: profileAvatar.value,
        bio: profileBio.value,
        frame: 'none'
    };
    
    saveProfile(profile);
    loadProfile();
    
    // Show feedback
    saveProfileBtn.textContent = '✓ Saved!';
    setTimeout(() => {
        saveProfileBtn.innerHTML = '<span class="btn-wings">༶</span> Save Profile <span class="btn-wings">༶</span>';
    }, 1500);
});

// Avatar URL change
profileAvatar.addEventListener('input', () => {
    const url = profileAvatar.value;
    if (url) {
        avatarImage.src = url;
        avatarImage.classList.add('show');
        avatarPlaceholder.classList.add('hide');
    } else {
        avatarImage.classList.remove('show');
        avatarPlaceholder.classList.remove('hide');
    }
});

// ========== Category Modal ==========
manageCategoriesBtn.addEventListener('click', () => {
    categoryModal.classList.add('show');
    renderCategorySelects();
});

closeCatModal.addEventListener('click', () => {
    categoryModal.classList.remove('show');
});

categoryModal.addEventListener('click', (e) => {
    if (e.target === categoryModal) categoryModal.classList.remove('show');
});

modalAddCatBtn.addEventListener('click', () => {
    const name = modalNewCatName.value.trim();
    if (name) {
        const categories = getCategories();
        if (!categories.includes(name)) {
            categories.push(name);
            saveCategories(categories);
            renderCategorySelects();
        }
        modalNewCatName.value = '';
    }
});

categoryList.addEventListener('click', (e) => {
    const deleteBtn = e.target.closest('.delete-cat-btn');
    if (deleteBtn) {
        const cat = deleteBtn.dataset.cat;
        let categories = getCategories();
        categories = categories.filter(c => c !== cat);
        saveCategories(categories);
        renderCategorySelects();
    }
});

// ========== Search & Filters ==========
searchInput.addEventListener('input', renderItems);
categoryFilter.addEventListener('change', renderItems);
ratingFilter.addEventListener('change', renderItems);

// ========== Export/Import Data ==========
const exportDataBtn = document.getElementById('exportDataBtn');
const importDataFile = document.getElementById('importDataFile');

// Export all data to JSON file
exportDataBtn.addEventListener('click', () => {
    const data = {
        version: 1,
        exportDate: new Date().toISOString(),
        items: getItems(),
        categories: getCategories(),
        profile: getProfile()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `my-shelf-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    // Feedback
    exportDataBtn.innerHTML = '<span class="backup-icon">✓</span> Exported!';
    setTimeout(() => {
        exportDataBtn.innerHTML = '<span class="backup-icon">↓</span> Export Data';
    }, 2000);
});

// Import data from JSON file
importDataFile.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const data = JSON.parse(event.target.result);
            
            // Validate data structure
            if (!data.items || !data.categories || !data.profile) {
                alert('Invalid backup file format');
                return;
            }
            
            // Confirm before overwriting
            if (confirm('This will replace all your current data. Continue?')) {
                saveItems(data.items);
                saveCategories(data.categories);
                saveProfile(data.profile);
                
                // Refresh UI
                renderCategorySelects();
                renderItems();
                loadProfile();
                updateStats();
                
                alert('Data imported successfully!');
            }
        } catch (err) {
            alert('Error reading backup file. Please check the file format.');
        }
    };
    reader.readAsText(file);
    
    // Reset input
    e.target.value = '';
});

// ========== Welcome Modal ==========
const WELCOME_KEY = 'fairy_welcome_shown';
const welcomeModal = document.getElementById('welcomeModal');
const welcomeBtn = document.getElementById('welcomeBtn');

function showWelcomeIfNeeded() {
    if (!localStorage.getItem(WELCOME_KEY)) {
        welcomeModal.classList.add('show');
    }
}

if (welcomeBtn) {
    welcomeBtn.addEventListener('click', () => {
        localStorage.setItem(WELCOME_KEY, 'true');
        welcomeModal.classList.remove('show');
    });
}

// ========== Initialize ==========
function init() {
    // Initialize categories if empty
    if (!localStorage.getItem(CATEGORIES_KEY)) {
        saveCategories(defaultCategories);
    }
    
    renderCategorySelects();
    renderItems();
    loadProfile();
    updateStats();
    
    // Show welcome for first-time users
    showWelcomeIfNeeded();
}

init();
