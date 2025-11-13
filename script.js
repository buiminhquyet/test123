// --- DỮ LIỆU CHUNG VÀ CÁC HÀM TIỆN ÍCH ---

function formatPrice(price) {
    if (typeof price !== 'number') {
        price = parseInt(price) || 0;
    }
    return price.toLocaleString('vi-VN') + ' VNĐ';
}

function handleFileToDataURL(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
        reader.readAsDataURL(file);
    });
}

function parseOption(optionString) {
    const regex = /(.+)\s*\(\+(.*)\)/; 
    const match = optionString.trim().match(regex);
    
    if (match) {
        const priceModifier = parseInt(match[2].replace(/[.,]/g, '')) || 0;
        return {
            name: match[1].trim(),
            priceModifier: priceModifier
        };
    }
    return {
        name: optionString.trim(),
        priceModifier: 0
    };
}


// --- QUẢN LÝ DỮ LIỆU (USERS, PRODUCTS, TRANSACTIONS, DEPOSITS) ---

function getUsers() {
    const usersJson = localStorage.getItem('users');
    if (!usersJson) {
        const initialUsers = [{
            id: 'admin001', username: 'admin', password: '123', balance: 99999999, isAdmin: true
        }];
        localStorage.setItem('users', JSON.stringify(initialUsers));
        return initialUsers;
    }
    return JSON.parse(usersJson);
}
function saveUsers(users) {
    localStorage.setItem('users', JSON.stringify(users));
}

function getProducts() {
    const productsJson = localStorage.getItem('products');
    return productsJson ? JSON.parse(productsJson) : [];
}
function saveProducts(products) {
    localStorage.setItem('products', JSON.stringify(products));
}

function getTransactions() {
    const transactionsJson = localStorage.getItem('transactions');
    return transactionsJson ? JSON.parse(transactionsJson) : [];
}
function saveTransactions(transactions) {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

function getDeposits() {
    const depositsJson = localStorage.getItem('deposits');
    return depositsJson ? JSON.parse(depositsJson) : [];
}
function saveDeposits(deposits) {
    localStorage.setItem('deposits', JSON.stringify(deposits));
}

function getCurrentUser() {
    const username = localStorage.getItem('loggedInUser');
    if (!username) return null;
    const users = getUsers();
    return users.find(u => u.username === username);
}

// --- LOGIC AUTHENTICATION VÀ HEADER ---
function openModal() {
    const modal = document.getElementById('authModal');
    if (modal) modal.style.display = 'flex';
}

function closeModal() {
    const modal = document.getElementById('authModal');
    if (modal) modal.style.display = 'none';
}

function switchForm(formType) {
    const login = document.getElementById('loginFormContainer');
    const register = document.getElementById('registerFormContainer');
    const loginBtn = document.getElementById('switch-to-login');
    const registerBtn = document.getElementById('switch-to-register');

    if (login && register && loginBtn && registerBtn) {
        if (formType === 'login') {
            login.classList.add('active');
            register.classList.remove('active');
            loginBtn.classList.add('active');
            registerBtn.classList.remove('active');
        } else {
            login.classList.remove('active');
            register.classList.add('active');
            loginBtn.classList.remove('active');
            registerBtn.classList.add('active');
        }
    }
}

function handleLogin(event) {
    event.preventDefault();
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;

    const users = getUsers();
    const user = users.find(u => u.username === username && u.password === password);

    if (user) {
        localStorage.setItem('loggedInUser', username);
        alert('Đăng nhập thành công!');
        closeModal();
        
        const path = window.location.pathname;
        if (user.isAdmin && !path.includes('admin.html')) {
             window.location.href = 'admin.html';
        } else if (!user.isAdmin && path.includes('admin.html')) {
             window.location.href = 'index.html';
        } else {
             window.location.reload(); 
        }
    } else {
        alert('Tên đăng nhập hoặc mật khẩu không đúng!');
    }
}

function handleRegister(event) {
    event.preventDefault();
    const username = document.getElementById('registerUsername').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;

    if (password !== confirmPassword) {
        alert('Xác nhận mật khẩu không khớp!');
        return;
    }
    
    let users = getUsers();
    if (users.some(u => u.username === username)) {
        alert('Tên đăng nhập đã tồn tại!');
        return;
    }

    users.push({
        id: 'user' + (users.length + 1).toString().padStart(3, '0'),
        username: username,
        password: password,
        balance: 0,
        isAdmin: false
    });
    saveUsers(users);
    alert('Đăng ký thành công! Vui lòng đăng nhập.');
    switchForm('login');
}

function updateHeaderUI() {
    const user = getCurrentUser();
    const loginPlaceholder = document.querySelector('.login-btn-placeholder');
    const userMenuWrapper = document.querySelector('.user-menu-wrapper');
    const adminLinkDropdown = document.querySelector('.admin-link-dropdown');
    
    if (!loginPlaceholder || !userMenuWrapper) return; 

    if (user) {
        loginPlaceholder.style.display = 'none';
        userMenuWrapper.style.display = 'flex';
        
        const usernameBrief = document.querySelector('.username-brief');
        const balanceBrief = document.querySelector('.balance-brief');
        const userAvatar = document.querySelector('.user-avatar-qu');
        
        if (userAvatar) userAvatar.textContent = user.username.charAt(0).toUpperCase();
        if (usernameBrief) usernameBrief.textContent = user.username;
        if (balanceBrief) balanceBrief.textContent = formatPrice(user.balance);

        if (user.isAdmin) {
            if (adminLinkDropdown) adminLinkDropdown.style.display = 'block';
        } else {
            if (adminLinkDropdown) adminLinkDropdown.style.display = 'none';
        }
    } else {
        loginPlaceholder.style.display = 'block';
        userMenuWrapper.style.display = 'none';
        if (adminLinkDropdown) adminLinkDropdown.style.display = 'none';
    }
}

function toggleUserMenu() {
    const dropdown = document.getElementById('userDropdown');
    if (dropdown) {
        dropdown.classList.toggle('show');
    }
}

function handleLogout() {
    localStorage.removeItem('loggedInUser');
    window.location.href = 'index.html'; 
}

document.addEventListener('click', (event) => {
    // Xử lý nút Logout trong dropdown
    if (event.target.closest('.user-dropdown-content a[href="#logout"]')) {
        event.preventDefault();
        handleLogout();
    }
    // Đóng dropdown khi click ra ngoài
    if (!event.target.closest('.user-menu-wrapper')) {
        const dropdown = document.getElementById('userDropdown');
        if (dropdown && dropdown.classList.contains('show')) {
            dropdown.classList.remove('show');
        }
    }
    
    // Đóng modal khi click ra ngoài (backdrop)
    const modal = document.getElementById('authModal');
    if (modal && event.target === modal) {
        closeModal();
    }
});


// --- LOGIC TRANG CHỦ (INDEX) VÀ MUA HÀNG ---

function createInitialProducts() {
    if (getProducts().length === 0) {
        // Sử dụng hình ảnh placeholder để tránh lỗi ERR_NAME_NOT_RESOLVED
        const placeholderBase = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgZmlsbD0iI0ZGQTUxMyIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTgiIGZpbGw9IiNmZmZmZmYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGRvbWluYW50LWJhc2VsaW5lPSJjZW50cmFsIj5UQUkgS0hPQU4gVklQPC90ZXh0Pjwvc3ZnPg==';

        const initialProducts = [
            { 
                id: 'p001', 
                name: 'Voucher Netflix Premium 1 Tháng', 
                price: 99000, 
                label: 'GIẢM 50%', 
                image: placeholderBase.replace('VlJDSEVS', 'NETFLIX'), 
                isHot: true,
                options: { capacities: [], colors: [] }
            },
            { 
                id: 'p005', 
                name: 'iPhone 17 Pro Max', 
                price: 32000000, 
                label: 'Sản phẩm mới', 
                image: placeholderBase.replace('VlJDSEVS', 'iPHONE').replace('#FFB80C', '#22bf70'), 
                isHot: true,
                options: { 
                    capacities: ['128GB', '256GB(+1500000)', '512GB(+3000000)'],
                    colors: ['Đen', 'Titan Tự Nhiên', 'Xanh']
                } 
            },
            { id: 'p002', name: 'Thẻ Game Zing 500K', price: 475000, label: 'HOT', image: placeholderBase.replace('VlJDSEVS', 'ZING'), isHot: false, options: { capacities: [], colors: [] } },
            { id: 'p003', name: 'Tài Khoản Spotify Premium 1 Năm', price: 350000, label: 'MỚI', image: placeholderBase.replace('VlJDSEVS', 'SPOTIFY'), isHot: true, options: { capacities: [], colors: [] } },
            { id: 'p004', name: 'Gift Card Google Play 200K', price: 195000, label: '', image: placeholderBase.replace('VlJDSEVS', 'GOOGLE'), isHot: false, options: { capacities: [], colors: [] } }
        ];
        localStorage.setItem('products', JSON.stringify(initialProducts));
    }
}

function renderProduct(product) {
    // Sử dụng màu đỏ/đỏ đậm cho label HOT
    const isHotLabel = product.label && product.isHot;
    const labelStyle = isHotLabel ? 'background-color: var(--accent-color);' : (product.label ? 'background-color: var(--primary-color);' : '');
    const labelClass = (product.label && product.label.toLowerCase().includes('sale')) ? 'sale-blink' : '';

    const html = `
        <div class="product-card">
            ${product.label ? `<span class="product-label ${labelClass}" style="${labelStyle}">${product.label}</span>` : ''}
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}">
            </div>
            <h4 class="product-name">${product.name}</h4>
            <p class="product-price">${formatPrice(product.price)}</p>
            <button class="cta-button buy-btn" onclick="handleBuyProduct('${product.id}')">
                <i class="fas fa-shopping-cart"></i> Mua Ngay
            </button>
        </div>
    `;
    return html;
}

function renderHomePageProducts() {
    const topProductsContainer = document.querySelector('.top-products');
    const mainProductsContainer = document.querySelector('.main-products');
    
    // Nếu không tìm thấy ít nhất một trong hai container, dừng hàm
    if (!topProductsContainer && !mainProductsContainer) return; 

    const products = getProducts();
    
    // Lọc sản phẩm, ưu tiên isHot cho top-products (Sản phẩm nổi bật/Giảm sốc)
    const hotProducts = products.filter(p => p.isHot);
    const regularProducts = products.filter(p => !p.isHot);

    // Xử lý container Sản phẩm HOT (nếu tồn tại)
    if (topProductsContainer) {
        topProductsContainer.innerHTML = '';
        if (hotProducts.length > 0) {
            const topGrid = document.createElement('div');
            topGrid.className = 'product-grid';
            hotProducts.forEach(product => {
                topGrid.innerHTML += renderProduct(product);
            });
            topProductsContainer.appendChild(topGrid);
        }
    }

    // Xử lý container Sản phẩm THƯỜNG (nếu tồn tại)
    if (mainProductsContainer) {
        mainProductsContainer.innerHTML = '';
        if (regularProducts.length > 0) {
            const mainGrid = document.createElement('div');
            mainGrid.className = 'product-grid';
            regularProducts.forEach(product => {
                mainGrid.innerHTML += renderProduct(product);
            });
            mainProductsContainer.appendChild(mainGrid);
        }
    }
}


function handleBuyProduct(productId) {
    const user = getCurrentUser();
    if (!user) {
        alert('Vui lòng ĐĂNG NHẬP để mua hàng!');
        openModal();
        return;
    }
    window.location.href = `checkout.html?id=${productId}`;
}

// --- LOGIC TRANG CHECKOUT ---

function getQueryParam(param) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
}

// Hàm đã được sửa để luôn tạo thẻ <select> đúng
function createOptionSelect(id, label, optionsArray) {
    // Nếu mảng rỗng, trả về chuỗi rỗng để không tạo ra thẻ select (hoặc input ẩn)
    if (optionsArray.length === 0) return ''; 
    
    let optionsHtml = optionsArray.map((opt, index) => {
        const parsed = parseOption(opt);
        const priceText = parsed.priceModifier > 0 ? ` (+ ${formatPrice(parsed.priceModifier)})` : '';
        const value = `${parsed.name}|${parsed.priceModifier}`;
        // Thiết lập option đầu tiên là selected
        return `<option value="${value}" ${index === 0 ? 'selected' : ''}>${parsed.name}${priceText}</option>`; 
    }).join('');

    return `
        <div class="checkout-form-group">
            <label for="${id}">${label}:</label>
            <select id="${id}" required onchange="updatePriceDisplay()">
                ${optionsHtml}
            </select>
        </div>
    `;
}

function updatePriceDisplay() {
    const productPriceEl = document.getElementById('checkout-product-price');
    const checkoutForm = document.getElementById('checkout-form');
    if (!productPriceEl || !checkoutForm) return;

    const productId = checkoutForm.dataset.productId;
    const product = getProducts().find(p => p.id === productId);

    if (!product) return;

    const basePrice = product.price;
    const finalPrice = calculateFinalPrice(basePrice);

    productPriceEl.textContent = formatPrice(finalPrice);
}

function calculateFinalPrice(basePrice) {
    let finalPrice = basePrice;
    
    const capacitySelect = document.getElementById('product-capacity');
    // const colorSelect = document.getElementById('product-color'); // Màu sắc không cần tính vì giá trị mặc định là 0

    // Nếu là SELECT (chứ không phải input ẩn), thì đọc giá trị
    if (capacitySelect && capacitySelect.tagName === 'SELECT' && capacitySelect.value) {
        const capacityModifier = parseInt(capacitySelect.value.split('|')[1]) || 0; 
        finalPrice += capacityModifier;
    }
    
    return finalPrice;
}


function loadCheckoutPage() {
    const productId = getQueryParam('id');
    const product = getProducts().find(p => p.id === productId);

    if (!product) {
        alert('Sản phẩm không hợp lệ.');
        window.location.href = 'index.html';
        return;
    }
    
    const productNameEl = document.getElementById('checkout-product-name');
    const productPriceEl = document.getElementById('checkout-product-price');
    const checkoutForm = document.getElementById('checkout-form');
    const optionsContainer = document.getElementById('configurable-options');
    
    if (!productNameEl || !productPriceEl || !checkoutForm || !optionsContainer) return;

    productNameEl.textContent = product.name;
    productPriceEl.textContent = formatPrice(product.price); 
    
    checkoutForm.dataset.productId = productId;
    
    let optionsHtml = '';
    const productOptions = product.options || { capacities: [], colors: [] };
    
    // 1. Dung lượng
    optionsHtml += createOptionSelect(
        'product-capacity', 
        'CHỌN DUNG LƯỢNG (Bắt Buộc, Kèm giá điều chỉnh)', 
        productOptions.capacities
    );

    // 2. Màu sắc
    optionsHtml += createOptionSelect(
        'product-color', 
        'CHỌN MÀU (Bắt Buộc)', 
        productOptions.colors.map(c => `${c}|0`) // Màu sắc mặc định không điều chỉnh giá
    );
    
    if (optionsHtml.trim() === '') {
        // Nếu sản phẩm không có tùy chọn, chèn input ẩn để không bị lỗi null
        optionsContainer.innerHTML = `
            <input type="hidden" id="product-capacity" value="N/A|0">
            <input type="hidden" id="product-color" value="N/A|0">
        `;
    } else {
        optionsContainer.innerHTML = optionsHtml;
    }
    
    // Cập nhật giá ngay khi load trang
    updatePriceDisplay();
    
    checkoutForm.addEventListener('submit', handleCheckoutSubmit);
}


function handleCheckoutSubmit(event) {
    event.preventDefault();
    const user = getCurrentUser();
    
    if (!user) {
        alert('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
        window.location.href = 'index.html';
        return;
    }
    
    const productId = event.target.dataset.productId;
    const product = getProducts().find(p => p.id === productId);
    
    if (!product) {
        alert('Lỗi sản phẩm không tồn tại.');
        return;
    }
    
    const recipientName = document.getElementById('recipientName').value;
    const recipientPhone = document.getElementById('recipientPhone').value;
    const recipientAddress = document.getElementById('recipientAddress').value;
    
    const finalPrice = calculateFinalPrice(product.price);
    
    const capacitySelect = document.getElementById('product-capacity');
    const colorSelect = document.getElementById('product-color');
    
    // Kiểm tra đã chọn Dung lượng/Màu sắc chưa (nếu là select box thực sự)
    if (capacitySelect && capacitySelect.tagName === 'SELECT' && !capacitySelect.value) {
         alert('Vui lòng chọn Dung lượng.');
         return;
    }
    if (colorSelect && colorSelect.tagName === 'SELECT' && !colorSelect.value) {
         alert('Vui lòng chọn Màu sắc.');
         return;
    }
    
    if (user.balance < finalPrice) {
        alert(`Số dư không đủ. Vui lòng nạp thêm tiền. (Giá: ${formatPrice(finalPrice)}, Số dư: ${formatPrice(user.balance)})`);
        return;
    }
    
    // Lấy giá trị chi tiết sản phẩm đã chọn (Sử dụng value, nếu là input ẩn sẽ là N/A|0)
    const capacityValue = capacitySelect ? capacitySelect.value : 'N/A|0';
    const capacityName = capacityValue.split('|')[0];
    
    const colorValue = colorSelect ? colorSelect.value : 'N/A|0';
    const colorName = colorValue.split('|')[0];


    if (!confirm(`Xác nhận đặt đơn hàng ${product.name} (SL: ${capacityName}, Màu: ${colorName}) với giá ${formatPrice(finalPrice)}? Đơn hàng sẽ chuyển sang trạng thái chờ duyệt.`)) {
        return;
    }
    
    const transactions = getTransactions();
    transactions.unshift({
        id: 't' + Date.now(),
        userId: user.id,
        username: user.username,
        productName: product.name,
        price: finalPrice, 
        phone: recipientPhone,
        address: recipientAddress,
        time: new Date().toLocaleString('vi-VN'),
        status: 'Đang chờ duyệt', 
        type: 'Mua hàng',
        productDetails: `Dung lượng: ${capacityName}, Màu: ${colorName}, Tên người nhận: ${recipientName}`,
        productCode: 'Mã-SP-ABC-' + Math.floor(Math.random() * 9999) 
    });
    saveTransactions(transactions);

    alert(`Đơn hàng của bạn đã được ghi nhận (${formatPrice(finalPrice)}). Vui lòng chờ Admin duyệt và trừ tiền từ số dư.`);
    
    window.location.href = 'index.html'; 
}


// --- LOGIC TRANG KHÁC (GIỮ NGUYÊN) ---

function renderHistoryPage() {
    // ... (Giữ nguyên code renderHistoryPage nếu không có lỗi) ...
    const user = getCurrentUser();
    if (!user) {
         const container = document.querySelector('.page-container .container');
         if(container) container.innerHTML = '<h2 class="section-title" style="color: var(--accent-color);">Vui lòng đăng nhập để xem lịch sử!</h2>';
         return; 
    }

    const userTransactions = getTransactions().filter(t => t.userId === user.id);
    const userDeposits = getDeposits().filter(d => d.userId === user.id);

    const transactionsContent = document.getElementById('transactions-content');
    const depositsContent = document.getElementById('deposits-content');

    if (!transactionsContent || !depositsContent) return;

    transactionsContent.innerHTML = `
        <div class="admin-table-container">
            <table class="history-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Thời gian</th>
                        <th>Sản phẩm</th>
                        <th>Giá trị</th>
                        <th>Chi tiết</th>
                        <th>Trạng thái</th>
                    </tr>
                </thead>
                <tbody>
                    ${userTransactions.length > 0 ? userTransactions.map(t => `
                        <tr>
                            <td>${t.id.slice(-4)}</td>
                            <td>${t.time}</td>
                            <td>${t.productName}</td>
                            <td style="color: ${t.status === 'Đã hủy' ? 'var(--failed-color)' : 'var(--text-color)'}; font-weight: bold;">${t.status === 'Thành công' ? '- ' : ''}${formatPrice(t.price)}</td>
                            <td>${t.productDetails || 'N/A'}</td>
                            <td><span class="status-${t.status === 'Thành công' ? 'success' : (t.status === 'Đang chờ duyệt' ? 'pending' : 'failed')}">${t.status}</span></td>
                        </tr>
                    `).join('') : '<tr><td colspan="6" style="text-align: center; color: #aaa;">Chưa có giao dịch mua hàng nào.</td></tr>'}
                </tbody>
            </table>
        </div>
    `;

    depositsContent.innerHTML = `
        <div class="admin-table-container">
            <table class="history-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Thời gian</th>
                        <th>Giá trị</th>
                        <th>Ngân hàng</th>
                        <th>Trạng thái</th>
                    </tr>
                </thead>
                <tbody>
                    ${userDeposits.length > 0 ? userDeposits.map(d => `
                        <tr>
                            <td>${d.id.slice(-4)}</td>
                            <td>${d.time}</td>
                            <td style="color: var(--success-color); font-weight: bold;">+ ${formatPrice(d.amount)}</td>
                            <td>${d.bankName}</td>
                            <td><span class="status-${d.status === 'Đang chờ' ? 'pending' : (d.status === 'Thành công' ? 'success' : 'failed')}">${d.status}</span></td>
                        </tr>
                    `).join('') : '<tr><td colspan="5" style="text-align: center; color: #aaa;">Chưa có giao dịch nạp tiền nào.</td></tr>'}
                </tbody>
            </table>
        </div>
    `;
    
    window.switchHistoryTab = function(tabName) {
        document.getElementById('transactions-content').style.display = tabName === 'transactions' ? 'block' : 'none';
        document.getElementById('deposits-content').style.display = tabName === 'deposits' ? 'block' : 'none';

        document.getElementById('tab-transactions').classList.toggle('active', tabName === 'transactions');
        document.getElementById('tab-deposits').classList.toggle('active', tabName === 'deposits');
    };
    
    switchHistoryTab('transactions');
}

function handleDepositSubmit(event) {
    // ... (Giữ nguyên code handleDepositSubmit nếu không có lỗi) ...
    event.preventDefault();
    const user = getCurrentUser();
    if (!user) {
        alert('Vui lòng ĐĂNG NHẬP để nạp tiền!');
        return;
    }

    const amountInput = document.getElementById('deposit-amount');
    const sender = document.getElementById('deposit-sender-name').value;
    const amount = parseInt(amountInput.value);

    if (isNaN(amount) || amount < 10000) {
        alert('Số tiền nạp tối thiểu là 10.000 VNĐ và phải là số hợp lệ.');
        return;
    }

    if (confirm(`Xác nhận tạo yêu cầu nạp ${formatPrice(amount)}? Vui lòng chuyển khoản đúng nội dung.`)) {
        const deposits = getDeposits();
        deposits.unshift({
            id: 'd' + Date.now(),
            userId: user.id,
            username: user.username,
            amount: amount,
            senderName: sender,
            bankName: 'Vietcombank',
            time: new Date().toLocaleString('vi-VN'),
            status: 'Đang chờ'
        });
        saveDeposits(deposits);

        alert('Yêu cầu nạp tiền đã được gửi. Vui lòng chờ Admin phê duyệt! Bạn có thể xem trong Lịch sử giao dịch.');
        document.getElementById('deposit-form').reset();
    }
}

// --- LOGIC QUẢN LÝ ADMIN ---

function renderAdminProducts() {
    const tbody = document.getElementById('admin-product-table-body');
    if (!tbody) return; 

    const products = getProducts();
    tbody.innerHTML = ''; 

    if (products.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: #aaa;">Chưa có sản phẩm nào được thêm.</td></tr>';
        return;
    }

    products.forEach(product => {
        const capacityCount = (product.options && product.options.capacities) ? product.options.capacities.length : 0;
        const colorCount = (product.options && product.options.colors) ? product.options.colors.length : 0;
        
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${product.id}</td>
            <td>${product.name}</td>
            <td>${formatPrice(product.price)}</td>
            <td>${capacityCount} Dung lượng / ${colorCount} Màu</td>
            <td>
                <button class="action-btn delete-btn" onclick="handleDeleteProduct('${product.id}')" style="background-color: var(--failed-color);"><i class="fas fa-trash"></i> Xóa</button>
            </td>
        `;
    });
}

// Hàm đã sửa lỗi: TypeError: Cannot read properties of null (reading 'value')
async function handleAdminAddProduct(event) {
    event.preventDefault();
    
    // Đã thêm kiểm tra null cho tất cả các trường
    const nameInput = document.getElementById('productName');
    const priceInput = document.getElementById('productPrice');
    const imageInput = document.getElementById('productImage');
    const labelInput = document.getElementById('productLabel');
    const isHotInput = document.getElementById('productIsHot');
    const capacitiesInput = document.getElementById('productCapacities');
    const colorsInput = document.getElementById('productColors');

    if (!nameInput || !priceInput || !imageInput || !labelInput || !isHotInput || !capacitiesInput || !colorsInput) {
        alert('Lỗi: Không tìm thấy tất cả các trường nhập liệu trong form sản phẩm.');
        return;
    }
    
    const name = nameInput.value;
    const price = parseInt(priceInput.value);
    const imageFile = imageInput.files[0];
    const label = labelInput.value.trim();
    const isHot = isHotInput.value === 'true';
    const capacitiesString = capacitiesInput.value.trim();
    const colorsString = colorsInput.value.trim();
    
    if (isNaN(price) || price <= 0) {
        alert('Giá sản phẩm không hợp lệ.');
        return;
    }

    if (!imageFile) {
        alert('Vui lòng chọn một file ảnh.');
        return;
    }
    
    let imageBase64;
    try {
        imageBase64 = await handleFileToDataURL(imageFile); 
    } catch (e) {
        alert('Lỗi đọc file ảnh. Vui lòng thử lại với file khác.');
        return;
    }
    
    const capacitiesArray = capacitiesString ? capacitiesString.split(',').map(s => s.trim()).filter(s => s.length > 0) : [];
    const colorsArray = colorsString ? colorsString.split(',').map(s => s.trim()).filter(s => s.length > 0) : [];

    let products = getProducts();
    const newId = 'p' + (products.length + 1).toString().padStart(3, '0');
    
    products.push({
        id: newId,
        name: name,
        price: price,
        image: imageBase64, 
        label: label,
        isHot: isHot,
        options: {
            capacities: capacitiesArray,
            colors: colorsArray
        }
    });
    
    saveProducts(products);
    alert(`Sản phẩm "${name}" đã được thêm thành công!`);

    document.getElementById('addProductForm').reset();
    renderAdminProducts(); 
    renderHomePageProducts();
}

function handleDeleteProduct(productId) {
    // ... (Giữ nguyên code handleDeleteProduct nếu không có lỗi) ...
    if (!confirm('Xác nhận XÓA sản phẩm này? Thao tác không thể hoàn tác.')) return;

    let products = getProducts();
    const initialLength = products.length;
    
    products = products.filter(p => p.id !== productId);
    
    if (products.length < initialLength) {
        saveProducts(products);
        alert('Đã xóa sản phẩm thành công.');
        renderAdminProducts(); 
        renderHomePageProducts();
    } else {
        alert('Không tìm thấy sản phẩm để xóa.');
    }
}


function renderAdminDeposits() {
    // ... (Giữ nguyên code renderAdminDeposits nếu không có lỗi) ...
    const tbody = document.getElementById('admin-deposit-table-body');
    if (!tbody) return; 

    const deposits = getDeposits().filter(d => d.status === 'Đang chờ');
    tbody.innerHTML = ''; 

    if (deposits.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: #aaa;">Không có yêu cầu nạp tiền nào đang chờ.</td></tr>';
        return;
    }

    deposits.forEach(deposit => {
        const row = tbody.insertRow();
        row.dataset.depositId = deposit.id;
        
        row.innerHTML = `
            <td>${deposit.id.slice(-6)}</td>
            <td>${deposit.time}</td>
            <td>${deposit.username}</td>
            <td>${formatPrice(deposit.amount)}</td>
            <td>${deposit.senderName}</td>
            <td>
                <button class="action-btn edit-btn" onclick="handleApproveDeposit('${deposit.id}')" style="background-color: var(--success-color);"><i class="fas fa-check"></i> Duyệt</button>
                <button class="action-btn delete-btn" onclick="handleRejectDeposit('${deposit.id}')" style="background-color: var(--failed-color);"><i class="fas fa-times"></i> Hủy</button>
            </td>
        `;
    });
}

function handleApproveDeposit(depositId) {
    // ... (Giữ nguyên code handleApproveDeposit nếu không có lỗi) ...
    if (!confirm('Xác nhận DUYỆT yêu cầu nạp tiền này?')) return;

    let deposits = getDeposits();
    let users = getUsers();
    const depositIndex = deposits.findIndex(d => d.id === depositId);

    if (depositIndex !== -1) {
        const deposit = deposits[depositIndex];
        const userIndex = users.findIndex(u => u.id === deposit.userId);

        if (userIndex !== -1) {
            users[userIndex].balance += deposit.amount;
            saveUsers(users);
            
            deposits[depositIndex].status = 'Thành công';
            saveDeposits(deposits);
            
            alert(`Đã DUYỆT thành công. Số dư của ${deposit.username} đã được cộng thêm ${formatPrice(deposit.amount)}.`);
            
            renderAdminDeposits(); 
            updateHeaderUI();
        }
    }
}

function handleRejectDeposit(depositId) {
    // ... (Giữ nguyên code handleRejectDeposit nếu không có lỗi) ...
    if (!confirm('Xác nhận HỦY yêu cầu nạp tiền này?')) return;

    let deposits = getDeposits();
    const depositIndex = deposits.findIndex(d => d.id === depositId);

    if (depositIndex !== -1) {
        deposits[depositIndex].status = 'Đã hủy';
        saveDeposits(deposits);
        alert('Đã HỦY yêu cầu nạp tiền.');
        renderAdminDeposits(); 
    }
}


function renderAdminPendingOrders() {
    // ... (Giữ nguyên code renderAdminPendingOrders nếu không có lỗi) ...
    const tbody = document.getElementById('admin-order-table-body');
    if (!tbody) return; 

    const pendingOrders = getTransactions().filter(t => t.status === 'Đang chờ duyệt');
    tbody.innerHTML = ''; 

    if (pendingOrders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: #aaa;">Không có đơn hàng nào đang chờ duyệt.</td></tr>';
        return;
    }

    pendingOrders.forEach(order => {
        const row = tbody.insertRow();
        row.dataset.orderId = order.id;
        
        row.innerHTML = `
            <td>${order.id.slice(-6)}</td>
            <td>${order.time}</td>
            <td>${order.username}</td>
            <td>${order.productName}</td>
            <td>${formatPrice(order.price)}</td>
            <td>${order.productDetails.split(', ')[0]}</td> 
            <td>
                <button class="action-btn edit-btn" onclick="handleApproveOrder('${order.id}')" style="background-color: var(--success-color);"><i class="fas fa-check"></i> Duyệt</button>
                <button class="action-btn delete-btn" onclick="handleRejectOrder('${order.id}')" style="background-color: var(--failed-color);"><i class="fas fa-times"></i> Hủy</button>
            </td>
        `;
    });
}

function handleApproveOrder(transactionId) {
    // ... (Giữ nguyên code handleApproveOrder nếu không có lỗi) ...
    if (!confirm('Xác nhận DUYỆT đơn hàng này? Tiền sẽ được trừ vào tài khoản khách hàng.')) return;

    let transactions = getTransactions();
    let users = getUsers();
    const transactionIndex = transactions.findIndex(t => t.id === transactionId);

    if (transactionIndex !== -1) {
        const transaction = transactions[transactionIndex];
        const userIndex = users.findIndex(u => u.id === transaction.userId);

        if (userIndex !== -1) {
            const user = users[userIndex];
            
            if (user.balance < transaction.price) {
                 alert(`Lỗi: Số dư của ${user.username} không đủ (${formatPrice(user.balance)}) để thanh toán ${formatPrice(transaction.price)}. Không thể duyệt.`);
                 return;
            }

            user.balance -= transaction.price;
            saveUsers(users);
            
            transactions[transactionIndex].status = 'Thành công';
            saveTransactions(transactions);
            
            alert(`Đã DUYỆT thành công. ${formatPrice(transaction.price)} đã được trừ từ tài khoản ${user.username}.`);
            
            renderAdminPendingOrders(); 
            updateHeaderUI();
        }
    }
}

function handleRejectOrder(transactionId) {
    // ... (Giữ nguyên code handleRejectOrder nếu không có lỗi) ...
    if (!confirm('Xác nhận HỦY đơn hàng này? Tiền sẽ không bị trừ.')) return;

    let transactions = getTransactions();
    const transactionIndex = transactions.findIndex(t => t.id === transactionId);

    if (transactionIndex !== -1) {
        transactions[transactionIndex].status = 'Đã hủy';
        saveTransactions(transactions);
        alert('Đã HỦY đơn hàng thành công.');
        renderAdminPendingOrders(); 
    }
}


function renderAdminUserList() {
    // ... (Giữ nguyên code renderAdminUserList nếu không có lỗi) ...
    const userListContainer = document.getElementById('admin-user-list-body');
    const userSelect = document.getElementById('balance-target-username');
    if (!userListContainer || !userSelect) return;

    const users = getUsers().filter(u => !u.isAdmin); 
    userListContainer.innerHTML = '';
    userSelect.innerHTML = '<option value="" disabled selected>Chọn người dùng</option>';

    users.forEach(user => {
        const row = userListContainer.insertRow();
        row.innerHTML = `
            <td>${user.id}</td>
            <td>${user.username}</td>
            <td style="font-weight: bold; color: ${user.balance > 0 ? 'var(--success-color)' : 'var(--failed-color)'};">${formatPrice(user.balance)}</td>
            <td>${user.isAdmin ? 'Admin' : 'Người dùng'}</td>
        `;

        const option = document.createElement('option');
        option.value = user.username;
        option.textContent = `${user.username} (Hiện có: ${formatPrice(user.balance)})`;
        userSelect.appendChild(option);
    });
}

function handleAdminManageBalance(event) {
    // ... (Giữ nguyên code handleAdminManageBalance nếu không có lỗi) ...
    event.preventDefault();
    const targetUsername = document.getElementById('balance-target-username').value;
    const operation = document.getElementById('balance-operation').value;
    const amountInput = document.getElementById('balance-amount');
    const amount = parseInt(amountInput.value);
    
    if (!targetUsername || isNaN(amount) || amount <= 0) {
        alert('Vui lòng chọn người dùng và nhập số tiền hợp lệ (> 0).');
        return;
    }

    let users = getUsers();
    const userIndex = users.findIndex(u => u.username === targetUsername);

    if (userIndex !== -1) {
        const user = users[userIndex];
        
        if (operation === 'add') {
            user.balance += amount;
            alert(`Đã CỘNG thành công ${formatPrice(amount)} cho tài khoản ${targetUsername}.`);
        } else if (operation === 'subtract') {
            if (user.balance < amount) {
                alert(`Lỗi: Số dư tài khoản ${targetUsername} không đủ (${formatPrice(user.balance)}).`);
                return;
            }
            user.balance -= amount;
            alert(`Đã TRỪ thành công ${formatPrice(amount)} từ tài khoản ${targetUsername}.`);
        } else {
             alert('Thao tác không hợp lệ.');
             return;
        }
        
        saveUsers(users);
        
        document.getElementById('manage-balance-form').reset();
        renderAdminUserList();
        updateHeaderUI(); 
    } else {
        alert('Không tìm thấy người dùng.');
    }
}

function renderAdminAllTransactions() {
    // ... (Giữ nguyên code renderAdminAllTransactions nếu không có lỗi) ...
    const tbody = document.getElementById('admin-all-transactions-body');
    if (!tbody) return; 

    const transactions = getTransactions(); 
    tbody.innerHTML = ''; 

    if (transactions.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: #aaa;">Chưa có giao dịch mua hàng nào.</td></tr>';
        return;
    }

    transactions.forEach(t => {
        const statusClass = t.status === 'Thành công' ? 'success' : (t.status.includes('chờ') ? 'pending' : 'failed');
        
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${t.id.slice(-6)}</td>
            <td>${t.time}</td>
            <td>${t.username}</td>
            <td>${t.productName}</td>
            <td style="color: var(--failed-color); font-weight: bold;">- ${formatPrice(t.price)}</td>
            <td><span class="status-${statusClass}">${t.status}</span></td>
        `;
    });
}


function renderAdminPage() {
    window.switchAdminTab = function(tabName) {
        document.getElementById('product-management').style.display = tabName === 'products' ? 'block' : 'none';
        document.getElementById('deposit-management').style.display = tabName === 'deposits' ? 'block' : 'none';
        document.getElementById('user-management').style.display = tabName === 'users' ? 'block' : 'none'; 
        document.getElementById('transactions-all-management').style.display = tabName === 'all-transactions' ? 'block' : 'none'; 
        document.getElementById('pending-orders-management').style.display = tabName === 'pending-orders' ? 'block' : 'none'; 
        
        // Cập nhật trạng thái active cho các nút tab
        document.getElementById('admin-tab-products').classList.toggle('active', tabName === 'products');
        document.getElementById('admin-tab-deposits').classList.toggle('active', tabName === 'deposits');
        document.getElementById('admin-tab-users').classList.toggle('active', tabName === 'users');
        document.getElementById('admin-tab-all-transactions').classList.toggle('active', tabName === 'all-transactions');
        document.getElementById('admin-tab-pending-orders').classList.toggle('active', tabName === 'pending-orders'); 

        // Gọi hàm render nội dung cho tab được chọn
        if (tabName === 'deposits') {
            renderAdminDeposits();
        } else if (tabName === 'users') { 
            renderAdminUserList();
        } else if (tabName === 'products') {
            renderAdminProducts();
        } else if (tabName === 'all-transactions') { 
            renderAdminAllTransactions();
        } else if (tabName === 'pending-orders') { 
            renderAdminPendingOrders();
        }
    };
    
    // Kích hoạt tab mặc định khi tải trang
    if (document.getElementById('product-management')) {
        switchAdminTab('products'); 
    }
}


// --- KHỞI TẠO VÀ EVENT LISTENERS CHÍNH ---

document.addEventListener('DOMContentLoaded', function() {
    getUsers(); 
    createInitialProducts(); 
    updateHeaderUI();
    
    const loginForm = document.getElementById('loginForm');
    if(loginForm) loginForm.addEventListener('submit', handleLogin);
    const registerForm = document.getElementById('registerForm');
    if(registerForm) registerForm.addEventListener('submit', handleRegister);
    
    const path = window.location.pathname;

    if (path.includes('index.html') || path === '/') {
        // Đã sửa lỗi Uncaught TypeError bằng cách đảm bảo hàm này chỉ chạy khi cần
        renderHomePageProducts(); 
    }
    
    if (path.includes('history.html')) {
        renderHistoryPage();
    }
    
    if (path.includes('napthe.html')) {
        const depositForm = document.getElementById('deposit-form');
        if(depositForm) {
            depositForm.addEventListener('submit', handleDepositSubmit);
        }
    }
    
    if (path.includes('admin.html')) {
        const user = getCurrentUser();
        if (!user || !user.isAdmin) {
             window.location.href = 'index.html'; 
             return;
        }
        renderAdminPage();
        
        const addProductForm = document.getElementById('addProductForm');
        if(addProductForm) addProductForm.addEventListener('submit', handleAdminAddProduct);

        const manageBalanceForm = document.getElementById('manage-balance-form');
        if(manageBalanceForm) manageBalanceForm.addEventListener('submit', handleAdminManageBalance);
    }
    
    if (path.includes('checkout.html')) {
        const user = getCurrentUser();
        if (!user) {
            alert('Vui lòng đăng nhập để thanh toán.');
            window.location.href = 'index.html'; 
            return;
        }
        loadCheckoutPage();
    }
});