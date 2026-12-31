// LaciKu - Menu & Product Management Module

function loadMenuList() {
    console.log('[Menu] Loading menu list...');
    
    // Show menu tab by default
    switchMenuTab('menu');
}

function switchMenuTab(tab) {
    console.log('[Menu] Switching to tab:', tab);
    
    const menuSection = document.getElementById('menuSection');
    const stokSection = document.getElementById('stokSection');
    const menuTabBtn = document.getElementById('menuTabBtn');
    const stokTabBtn = document.getElementById('stokTabBtn');
    
    if (tab === 'menu') {
        if (menuSection) menuSection.classList.remove('hidden');
        if (stokSection) stokSection.classList.add('hidden');
        
        if (menuTabBtn) {
            menuTabBtn.classList.add('text-primary', 'border-b-2', 'border-primary');
            menuTabBtn.classList.remove('text-gray-600');
        }
        if (stokTabBtn) {
            stokTabBtn.classList.remove('text-primary', 'border-b-2', 'border-primary');
            stokTabBtn.classList.add('text-gray-600');
        }
        
        loadMenuTable();
    } else {
        if (menuSection) menuSection.classList.add('hidden');
        if (stokSection) stokSection.classList.remove('hidden');
        
        if (stokTabBtn) {
            stokTabBtn.classList.add('text-primary', 'border-b-2', 'border-primary');
            stokTabBtn.classList.remove('text-gray-600');
        }
        if (menuTabBtn) {
            menuTabBtn.classList.remove('text-primary', 'border-b-2', 'border-primary');
            menuTabBtn.classList.add('text-gray-600');
        }
        
        loadMaterialTable();
    }
}

function loadMenuTable() {
    console.log('[Menu] Loading menu table...');
    
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    const categories = JSON.parse(localStorage.getItem('categories') || '[]');
    const menuList = document.getElementById('menuList');
    
    if (!menuList) {
        console.error('[Menu] menuList not found');
        return;
    }
    
    menuList.innerHTML = '';
    
    if (products.length === 0) {
        menuList.innerHTML = `
            <tr>
                <td colspan="5" class="text-center py-16">
                    <svg class="w-20 h-20 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path>
                    </svg>
                    <p class="text-gray-500 font-medium">Belum ada produk</p>
                    <button onclick="showAddMenuModal()" class="mt-4 px-6 py-2.5 bg-primary text-white rounded-lg font-semibold hover:bg-opacity-90 transition">
                        Tambah Produk Pertama
                    </button>
                </td>
            </tr>
        `;
        return;
    }
    
    products.forEach(product => {
        const category = categories.find(c => c.id === product.categoryId);
        
        const tr = document.createElement('tr');
        tr.className = 'border-b border-gray-100 hover:bg-gray-50 transition';
        
        // Stock badge
        const stockBadge = product.stock === 0 ? 
            '<span class="px-3 py-1 text-xs font-semibold bg-red-100 text-red-700 rounded-full">Habis</span>' :
            product.stock < 10 ?
            '<span class="px-3 py-1 text-xs font-semibold bg-amber-100 text-amber-700 rounded-full">' + product.stock + ' Menipis</span>' :
            '<span class="px-3 py-1 text-xs font-semibold bg-primary bg-opacity-10 text-primary rounded-full">' + product.stock + ' Tersedia</span>';
        
        tr.innerHTML = `
            <td class="py-4 px-6">
                <div class="flex items-center gap-4">
                    <div class="w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                        ${product.image ? 
                            `<img src="${product.image}" alt="${product.name}" class="w-full h-full object-cover">` :
                            `<div class="w-full h-full flex items-center justify-center text-2xl">
                                <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 7h16v10H4zM7 7V5h10v2"></path></svg>
                            </div>`
                        }
                    </div>
                    <div>
                        <p class="font-semibold text-gray-800">${product.name}</p>
                        ${product.promo ? 
                            `<span class="text-xs px-2 py-0.5 bg-yellow-100 text-yellow-800 rounded-full font-semibold">Promo</span>` :
                            ''
                        }
                    </div>
                </div>
            </td>
            <td class="py-4 px-6 text-center">
                ${stockBadge}
            </td>
            <td class="py-4 px-6 text-right">
                <span class="text-gray-600">${formatCurrency(product.cost || 0)}</span>
            </td>
            <td class="py-4 px-6 text-right">
                <span class="font-bold text-primary text-lg">${formatCurrency(product.price)}</span>
                ${product.promo ? 
                    `<br><span class="text-xs line-through text-gray-400">${formatCurrency(product.promoPrice)}</span>` :
                    ''
                }
            </td>
            <td class="py-4 px-6 text-center">
                <div class="flex items-center justify-center gap-2">
                    <button onclick="editProduct(${product.id})" class="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Edit">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                        </svg>
                    </button>
                    <button onclick="deleteProduct(${product.id})" class="p-2 text-red-600 hover:bg-red-50 rounded-lg transition" title="Hapus">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                        </svg>
                    </button>
                </div>
            </td>
        `;
        
        menuList.appendChild(tr);
    });
    
    console.log('[Menu] Loaded', products.length, 'products');
}

function loadMaterialTable() {
    console.log('[Menu] Loading material table...');
    
    const materials = JSON.parse(localStorage.getItem('materials') || '[]');
    const materialList = document.getElementById('materialList');
    
    if (!materialList) {
        console.error('[Menu] materialList not found');
        return;
    }
    
    materialList.innerHTML = '';
    
    if (materials.length === 0) {
        materialList.innerHTML = `
            <tr>
                <td colspan="5" class="text-center py-16">
                    <svg class="w-20 h-20 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
                    </svg>
                    <p class="text-gray-500 font-medium">Belum ada data stok bahan baku</p>
                </td>
            </tr>
        `;
        return;
    }
    
    materials.forEach(material => {
        const tr = document.createElement('tr');
        tr.className = 'border-b border-gray-100 hover:bg-gray-50 transition';
        
        const status = material.stock === 0 ? 'Habis' : 
                      material.stock <= material.minStock ? 'Menipis' : 'Aman';
        const statusBadge = material.stock === 0 ? 
            '<span class="px-4 py-1.5 text-xs font-bold bg-red-100 text-red-700 rounded-full">Habis</span>' :
            material.stock <= material.minStock ?
            '<span class="px-4 py-1.5 text-xs font-bold bg-amber-100 text-amber-700 rounded-full">Menipis</span>' :
            '<span class="px-4 py-1.5 text-xs font-bold bg-primary bg-opacity-10 text-primary rounded-full">Aman</span>';
        
        tr.innerHTML = `
            <td class="py-4 px-6">
                <span class="font-semibold text-gray-800">${material.name}</span>
            </td>
            <td class="py-4 px-6 text-center">
                <span class="text-gray-700 font-medium">${material.stock} ${material.unit}</span>
            </td>
            <td class="py-4 px-6 text-center">
                <span class="text-gray-600">${material.minStock} ${material.unit}</span>
            </td>
            <td class="py-4 px-6 text-center">
                ${statusBadge}
            </td>
            <td class="py-4 px-6 text-center">
                <div class="flex items-center justify-center gap-2">
                    <button onclick="editMaterial(${material.id})" class="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Edit">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                        </svg>
                    </button>
                    <button onclick="deleteMaterial(${material.id})" class="p-2 text-red-600 hover:bg-red-50 rounded-lg transition" title="Hapus">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                        </svg>
                    </button>
                </div>
            </td>
        `;
        
        materialList.appendChild(tr);
    });
    
    console.log('[Menu] Loaded', materials.length, 'materials');
}

function searchProducts(keyword) {
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    const categories = JSON.parse(localStorage.getItem('categories') || '[]');
    
    let filtered = products;
    
    if (keyword) {
        filtered = products.filter(p => 
            p.name.toLowerCase().includes(keyword.toLowerCase())
        );
    }
    
    // Apply category filter if selected
    const categoryFilter = document.getElementById('filterCategory');
    if (categoryFilter && categoryFilter.value) {
        filtered = filtered.filter(p => p.categoryId === parseInt(categoryFilter.value));
    }
    
    displayFilteredProducts(filtered, categories);
}

function filterProducts() {
    const keyword = document.getElementById('searchProduct')?.value || '';
    searchProducts(keyword);
}

function displayFilteredProducts(products, categories) {
    const menuList = document.getElementById('menuList');
    
    if (!menuList) return;
    
    menuList.innerHTML = '';
    
    if (products.length === 0) {
        menuList.innerHTML = `
            <tr>
                <td colspan="5" class="text-center py-12">
                    <p class="text-gray-500">Tidak ada produk ditemukan</p>
                </td>
            </tr>
        `;
        return;
    }
    
    products.forEach(product => {
        const category = categories.find(c => c.id === product.categoryId);
        
        const tr = document.createElement('tr');
        tr.className = 'border-b border-gray-100 hover:bg-gray-50 transition';
        
        const stockBadge = product.stock === 0 ? 
            '<span class="px-3 py-1 text-xs font-semibold bg-red-100 text-red-700 rounded-full">Habis</span>' :
            product.stock < 10 ?
            '<span class="px-3 py-1 text-xs font-semibold bg-amber-100 text-amber-700 rounded-full">' + product.stock + ' Menipis</span>' :
            '<span class="px-3 py-1 text-xs font-semibold bg-primary bg-opacity-10 text-primary rounded-full">' + product.stock + ' Tersedia</span>';
        
        tr.innerHTML = `
            <td class="py-4 px-6">
                <div class="flex items-center gap-4">
                    <div class="w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                        ${product.image ? 
                            `<img src="${product.image}" alt="${product.name}" class="w-full h-full object-cover">` :
                            `<div class="w-full h-full flex items-center justify-center text-2xl">
                                <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 7h16v10H4zM7 7V5h10v2"></path></svg>
                            </div>`
                        }
                    </div>
                    <div>
                        <p class="font-semibold text-gray-800">${product.name}</p>
                        ${product.promo ? 
                            `<span class="text-xs px-2 py-0.5 bg-yellow-100 text-yellow-800 rounded-full font-semibold">Promo</span>` :
                            ''
                        }
                    </div>
                </div>
            </td>
            <td class="py-4 px-6 text-center">
                ${stockBadge}
            </td>
            <td class="py-4 px-6 text-right">
                <span class="text-gray-600">${formatCurrency(product.cost || 0)}</span>
            </td>
            <td class="py-4 px-6 text-right">
                <span class="font-bold text-primary text-lg">${formatCurrency(product.price)}</span>
            </td>
            <td class="py-4 px-6 text-center">
                <div class="flex items-center justify-center gap-2">
                    <button onclick="editProduct(${product.id})" class="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                        </svg>
                    </button>
                    <button onclick="deleteProduct(${product.id})" class="p-2 text-red-600 hover:bg-red-50 rounded-lg transition">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                        </svg>
                    </button>
                </div>
            </td>
        `;
        
        menuList.appendChild(tr);
    });
}

// Make functions available globally
window.searchProducts = searchProducts;
window.filterProducts = filterProducts;

function showAddMenuModal() {
    showProductModal(null);
}

function showProductModal(productId = null) {
    const modal = document.getElementById('menuModal');
    const form = document.getElementById('menuForm');
    const title = document.getElementById('menuModalTitle');
    const imagePreview = document.getElementById('imagePreview');
    const previewImg = document.getElementById('previewImg');
    const uploadPlaceholder = document.getElementById('uploadPlaceholder');
    const removeImageBtn = document.getElementById('removeImageBtn');
    
    if (!modal || !form) {
        console.error('[Menu] Modal elements not found');
        return;
    }
    
    currentEditId = productId;
    
    if (productId) {
        title.textContent = 'Edit Menu';
        const products = JSON.parse(localStorage.getItem('products') || '[]');
        const product = products.find(p => p.id === productId);
        
        if (product) {
            document.getElementById('menuId').value = product.id;
            document.getElementById('menuName').value = product.name;
            document.getElementById('menuCategory').value = product.categoryId;
            document.getElementById('menuPrice').value = product.price;
            document.getElementById('menuCost').value = product.cost || 0;
            
            if (product.image && previewImg && uploadPlaceholder) {
                previewImg.src = product.image;
                previewImg.classList.remove('hidden');
                uploadPlaceholder.classList.add('hidden');
                if (removeImageBtn) removeImageBtn.classList.remove('hidden');
            }
        }
    } else {
        title.textContent = 'Tambah Menu';
        form.reset();
        if (previewImg) previewImg.classList.add('hidden');
        if (uploadPlaceholder) uploadPlaceholder.classList.remove('hidden');
        if (removeImageBtn) removeImageBtn.classList.add('hidden');
    }
    
    // Load categories
    const categories = JSON.parse(localStorage.getItem('categories') || '[]');
    const categorySelect = document.getElementById('menuCategory');
    if (categorySelect) {
        categorySelect.innerHTML = '<option value="">Pilih kategori</option>';
        categories.forEach(cat => {
            categorySelect.innerHTML += `<option value="${cat.id}">${cat.name}</option>`;
        });
        
        if (productId) {
            const product = JSON.parse(localStorage.getItem('products') || '[]').find(p => p.id === productId);
            if (product) categorySelect.value = product.categoryId;
        }
    }
    
    modal.classList.remove('hidden');
}

function closeMenuModal() {
    const modal = document.getElementById('menuModal');
    if (modal) modal.classList.add('hidden');
    currentEditId = null;
}

function previewImage(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    if (file.size > 2 * 1024 * 1024) {
        alert('Ukuran file terlalu besar. Maksimal 2MB');
        event.target.value = '';
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const previewImg = document.getElementById('previewImg');
        const uploadPlaceholder = document.getElementById('uploadPlaceholder');
        const removeImageBtn = document.getElementById('removeImageBtn');
        
        if (previewImg && uploadPlaceholder) {
            previewImg.src = e.target.result;
            previewImg.classList.remove('hidden');
            uploadPlaceholder.classList.add('hidden');
            if (removeImageBtn) removeImageBtn.classList.remove('hidden');
        }
    };
    reader.readAsDataURL(file);
}

function removeImage() {
    const previewImg = document.getElementById('previewImg');
    const uploadPlaceholder = document.getElementById('uploadPlaceholder');
    const removeImageBtn = document.getElementById('removeImageBtn');
    const fileInput = document.getElementById('menuImage');
    
    if (previewImg) {
        previewImg.src = '';
        previewImg.classList.add('hidden');
    }
    if (uploadPlaceholder) uploadPlaceholder.classList.remove('hidden');
    if (removeImageBtn) removeImageBtn.classList.add('hidden');
    if (fileInput) fileInput.value = '';
}

function saveProduct() {
    const id = document.getElementById('menuId')?.value;
    const name = document.getElementById('menuName')?.value;
    const categoryId = parseInt(document.getElementById('menuCategory')?.value);
    const price = parseInt(document.getElementById('menuPrice')?.value);
    const cost = parseInt(document.getElementById('menuCost')?.value) || 0;
    
    if (!name || !categoryId || !price) {
        alert('Mohon lengkapi semua field yang wajib (Nama, Kategori, Harga)');
        return;
    }
    
    if (price <= 0) {
        alert('Harga harus lebih dari 0');
        return;
    }
    
    // Get image
    const previewImg = document.getElementById('previewImg');
    const image = (previewImg && !previewImg.classList.contains('hidden')) ? previewImg.src : '';
    
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    
    if (id && parseInt(id)) {
        // Edit existing
        const index = products.findIndex(p => p.id === parseInt(id));
        if (index !== -1) {
            products[index] = {
                ...products[index],
                name, 
                categoryId, 
                price,
                cost,
                image,
                promo: false,
                promoPrice: 0
            };
        }
    } else {
        // Add new
        const newProduct = {
            id: Date.now(),
            name, 
            categoryId, 
            price,
            cost,
            stock: 100, // Default stock
            image,
            promo: false,
            promoPrice: 0
        };
        products.push(newProduct);
    }
    
    localStorage.setItem('products', JSON.stringify(products));
    console.log('[Menu] Product saved');
    
    closeMenuModal();
    loadMenuTable();
}

function editProduct(productId) {
    showProductModal(productId);
}

function deleteProduct(productId) {
    if (!confirm('Yakin ingin menghapus produk ini?')) return;
    
    let products = JSON.parse(localStorage.getItem('products') || '[]');
    products = products.filter(p => p.id !== productId);
    localStorage.setItem('products', JSON.stringify(products));
    
    console.log('[Menu] Product deleted:', productId);
    loadMenuTable();
}

function editMaterial(materialId) {
    showMaterialModal(materialId);
}

function showMaterialModal(materialId = null) {
    const modal = document.getElementById('materialModal');
    const form = document.getElementById('materialForm');
    const title = document.getElementById('materialModalTitle');
    
    if (!modal || !form) {
        console.error('[Menu] Material modal elements not found');
        return;
    }
    
    if (materialId) {
        title.textContent = 'Edit Bahan Baku';
        const materials = JSON.parse(localStorage.getItem('materials') || '[]');
        const material = materials.find(m => m.id === materialId);
        
        if (material) {
            document.getElementById('materialId').value = material.id;
            document.getElementById('materialName').value = material.name;
            document.getElementById('materialStock').value = material.stock;
            document.getElementById('materialUnit').value = material.unit;
            document.getElementById('materialMinStock').value = material.minStock;
        }
    } else {
        title.textContent = 'Tambah Bahan Baku';
        form.reset();
        document.getElementById('materialId').value = '';
    }
    
    modal.classList.remove('hidden');
}

function showAddMaterialModal() {
    showMaterialModal(null);
}

function closeMaterialModal() {
    const modal = document.getElementById('materialModal');
    if (modal) modal.classList.add('hidden');
}

function saveMaterial() {
    const id = document.getElementById('materialId')?.value;
    const name = document.getElementById('materialName')?.value;
    const stock = parseFloat(document.getElementById('materialStock')?.value);
    const unit = document.getElementById('materialUnit')?.value;
    const minStock = parseFloat(document.getElementById('materialMinStock')?.value);
    
    if (!name || isNaN(stock) || !unit || isNaN(minStock)) {
        alert('Mohon lengkapi semua field yang wajib');
        return;
    }
    
    if (stock < 0 || minStock < 0) {
        alert('Stok tidak boleh negatif');
        return;
    }
    
    const materials = JSON.parse(localStorage.getItem('materials') || '[]');
    
    if (id && parseInt(id)) {
        // Edit existing
        const index = materials.findIndex(m => m.id === parseInt(id));
        if (index !== -1) {
            materials[index] = {
                ...materials[index],
                name,
                stock,
                unit,
                minStock
            };
        }
    } else {
        // Add new
        const newMaterial = {
            id: Date.now(),
            name,
            stock,
            unit,
            minStock
        };
        materials.push(newMaterial);
    }
    
    localStorage.setItem('materials', JSON.stringify(materials));
    console.log('[Menu] Material saved');
    
    closeMaterialModal();
    loadMaterialTable();
}

// Make functions available globally
window.showAddMaterialModal = showAddMaterialModal;
window.closeMaterialModal = closeMaterialModal;

function deleteMaterial(materialId) {
    if (!confirm('Yakin ingin menghapus bahan baku ini?')) return;
    
    let materials = JSON.parse(localStorage.getItem('materials') || '[]');
    materials = materials.filter(m => m.id !== materialId);
    localStorage.setItem('materials', JSON.stringify(materials));
    
    console.log('[Menu] Material deleted:', materialId);
    loadMaterialTable();
}

// Setup form submit handler
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('menuForm');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            saveProduct();
        });
    }
    
    const materialForm = document.getElementById('materialForm');
    if (materialForm) {
        materialForm.addEventListener('submit', function(e) {
            e.preventDefault();
            saveMaterial();
        });
    }
});

// Make functions available globally
window.switchMenuTab = switchMenuTab;
window.showAddMenuModal = showAddMenuModal;
window.closeMenuModal = closeMenuModal;
window.previewImage = previewImage;
window.removeImage = removeImage;
window.editMaterial = editMaterial;
window.deleteMaterial = deleteMaterial;
