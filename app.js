// ===== AUTH STATE (localStorage) =====
let currentUser = JSON.parse(localStorage.getItem("barberUser") || "null");

// Pending section to navigate after login
let pendingSection = null;

// ===== DATA =====
const hairstyles = [
    { id: 1, name: "Textured Crop", category: "trending", price: 35, duration: "30 min", desc: "Potongan moden dengan tekstur di bahagian atas dan fade di sisi.", img: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=400&h=300&fit=crop", recommendedFor: ["oval", "heart", "diamond"] },
    { id: 2, name: "Classic Pompadour", category: "classic", price: 45, duration: "40 min", desc: "Gaya klasik dengan volume di atas, rapi dan elegan.", img: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=400&h=300&fit=crop", recommendedFor: ["oval", "round", "square"] },
    { id: 3, name: "Modern Undercut", category: "modern", price: 40, duration: "35 min", desc: "Panjang di atas, pendek di sisi. Gaya kontemporari yang versatil.", img: "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=400&h=300&fit=crop", recommendedFor: ["square", "diamond", "oval"] },
    { id: 4, name: "Buzz Cut", category: "classic", price: 20, duration: "15 min", desc: "Potongan pendek seragam. Mudah dijaga dan sentiasa kemas.", img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=300&fit=crop", recommendedFor: ["oval", "square", "diamond"] },
    { id: 5, name: "Slick Back", category: "classic", price: 40, duration: "35 min", desc: "Rambut disikat ke belakang dengan kemas. Penampilan gentleman.", img: "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=400&h=300&fit=crop", recommendedFor: ["oval", "square", "heart"] },
    { id: 6, name: "Two Block Cut", category: "trending", price: 45, duration: "40 min", desc: "Gaya Korea popular dengan curtain bangs dan sisi pendek.", img: "https://images.unsplash.com/photo-1504257432389-52343af06ae3?w=400&h=300&fit=crop", recommendedFor: ["diamond", "heart", "oval"] },
    { id: 7, name: "Skin Fade", category: "modern", price: 38, duration: "35 min", desc: "Fade licin dari kulit ke panjang, gabungan moden dan bersih.", img: "https://images.unsplash.com/photo-1493106819501-66d381c466f3?w=400&h=300&fit=crop", recommendedFor: ["square", "oval", "round"] },
    { id: 8, name: "Curtain Hair", category: "trending", price: 35, duration: "30 min", desc: "Rambut berbelah tengah yang santai dan trendy. Sesuai semua bentuk muka.", img: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=300&fit=crop", recommendedFor: ["oval", "heart", "diamond"] },
    { id: 9, name: "Mohawk Fade", category: "modern", price: 50, duration: "45 min", desc: "Mohawk moden dengan fade di sisi. Berani dan berkarakter.", img: "https://images.unsplash.com/photo-1531891437562-4301cf35b7e4?w=400&h=300&fit=crop", recommendedFor: ["square", "diamond"] }
];

const barbers = [
    { id: 1, name: "Amir", specialty: "Fade Specialist", rating: 4.9, initial: "A" },
    { id: 2, name: "Razak", specialty: "Classic Cuts", rating: 4.8, initial: "R" },
    { id: 3, name: "Danish", specialty: "Modern Styles", rating: 4.7, initial: "D" },
    { id: 4, name: "Hafiz", specialty: "Beard Trim", rating: 4.8, initial: "H" },
    { id: 5, name: "Zul", specialty: "Korean Style", rating: 4.9, initial: "Z" },
    { id: 6, name: "Faiz", specialty: "All Rounder", rating: 4.6, initial: "F" }
];

const addons = [
    { id: 1, name: "Cuci Rambut (Hair Wash)", price: 8 },
    { id: 2, name: "Trim Janggut (Beard Trim)", price: 12 },
    { id: 3, name: "Urutan Kepala (Head Massage)", price: 15 },
    { id: 4, name: "Styling Wax / Pomade", price: 5 },
    { id: 5, name: "Hot Towel Treatment", price: 10 }
];

// ===== STATE =====
let state = {
    selectedStyle: null,
    selectedBarber: null,
    selectedAddons: [],
    customerName: "",
    customerPhone: "",
    bookingDate: "",
    bookingTime: "",
    paymentMethod: "card"
};

// ===== PROTECTED SECTIONS =====
const protectedSections = ["booking", "payment"];

// ===== INIT =====
document.addEventListener("DOMContentLoaded", () => {
    renderHairstyles();
    renderBarbers();
    renderAddons();
    initParticles();
    initScrollAnimations();
    initCounters();
    setMinDate();
    updateAuthUI();

    window.addEventListener("scroll", () => {
        const navbar = document.getElementById("navbar");
        if (navbar) navbar.classList.toggle("scrolled", window.scrollY > 50);
    });

    document.addEventListener("click", (e) => {
        const dropdown = document.getElementById("userDropdown");
        const menuBtn = document.querySelector(".user-menu-btn");
        if (dropdown && !menuBtn?.contains(e.target) && !dropdown.contains(e.target)) {
            dropdown.classList.remove("open");
        }
    });

    // Close modal on ESC key
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeAuthModal();
    });
});

// ===== NAVIGATION =====
function showSection(sectionId) {
    // Check if section requires login
    if (protectedSections.includes(sectionId) && !currentUser) {
        pendingSection = sectionId;
        openAuthModal('login');
        showToast("Sila log masuk untuk membuat tempahan", "error");
        return;
    }

    document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
    const target = document.getElementById(sectionId);
    if (target) {
        target.classList.add("active");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.toggle("active", link.dataset.section === sectionId);
    });

    closeMobileMenu();
    closeUserDropdown();
    setTimeout(() => initScrollAnimations(), 100);

    if (sectionId === "payment") updateOrderSummary();
}

function toggleMobileMenu() {
    const links = document.getElementById("navLinks");
    const toggle = document.getElementById("navToggle");
    links.classList.toggle("open");
    toggle.classList.toggle("open");
}

function closeMobileMenu() {
    const links = document.getElementById("navLinks");
    const toggle = document.getElementById("navToggle");
    if (links) links.classList.remove("open");
    if (toggle) toggle.classList.remove("open");
}

// ===== AUTH MODAL =====
function openAuthModal(tab = 'login') {
    const overlay = document.getElementById("authModalOverlay");
    overlay.classList.add("active");
    document.body.style.overflow = "hidden";
    switchAuthTab(tab);
}

function closeAuthModal() {
    const overlay = document.getElementById("authModalOverlay");
    overlay.classList.remove("active");
    document.body.style.overflow = "";
    // Clear pending section if user closes without logging in
    // (only clear if still not logged in)
    if (!currentUser) pendingSection = null;
}

function handleOverlayClick(e) {
    if (e.target === document.getElementById("authModalOverlay")) {
        closeAuthModal();
    }
}

function switchAuthTab(tab) {
    const loginWrapper = document.getElementById("loginFormWrapper");
    const registerWrapper = document.getElementById("registerFormWrapper");
    const loginTab = document.getElementById("loginTab");
    const registerTab = document.getElementById("registerTab");
    const indicator = document.getElementById("authTabIndicator");

    if (tab === 'login') {
        loginWrapper.style.display = "block";
        registerWrapper.style.display = "none";
        loginTab.classList.add("active");
        registerTab.classList.remove("active");
        if (indicator) indicator.style.transform = "translateX(0)";
    } else {
        loginWrapper.style.display = "none";
        registerWrapper.style.display = "block";
        loginTab.classList.remove("active");
        registerTab.classList.add("active");
        if (indicator) indicator.style.transform = "translateX(100%)";
    }
}

// ===== AUTH: REGISTER =====
function handleRegister(e) {
    e.preventDefault();

    const name = document.getElementById("registerName").value.trim();
    const phone = document.getElementById("registerPhone").value.trim();
    const btn = document.getElementById("registerBtn");

    // Validate phone
    if (!validatePhone(phone)) {
        showToast("Format nombor telefon tidak sah. Contoh: 012-3456789", "error");
        return false;
    }

    // Check if phone already registered
    const users = JSON.parse(localStorage.getItem("barberUsers") || "[]");
    const exists = users.find(u => normalizePhone(u.phone) === normalizePhone(phone));

    if (exists) {
        showToast("Nombor telefon ini sudah berdaftar. Sila log masuk.", "error");
        switchAuthTab('login');
        return false;
    }

    // Loading state
    btn.disabled = true;
    btn.querySelector("span").textContent = "Mendaftar...";

    // Save new user
    const newUser = {
        id: Date.now().toString(),
        name: name,
        phone: phone,
        registeredAt: new Date().toISOString()
    };

    users.push(newUser);
    localStorage.setItem("barberUsers", JSON.stringify(users));

    // Set session
    currentUser = newUser;
    localStorage.setItem("barberUser", JSON.stringify(currentUser));

    // Update UI
    updateAuthUI();
    closeAuthModal();
    showToast(`Selamat datang, ${currentUser.name}! Akaun berjaya didaftarkan 🎉`, "success");

    // Navigate to pending section or hero
    setTimeout(() => {
        if (pendingSection) {
            const dest = pendingSection;
            pendingSection = null;
            showSection(dest);
        }
    }, 500);

    btn.disabled = false;
    btn.querySelector("span").textContent = "Daftar Sekarang";
    return false;
}

// ===== AUTH: LOGIN =====
function handleLogin(e) {
    e.preventDefault();

    const phone = document.getElementById("loginPhone").value.trim();
    const btn = document.getElementById("loginBtn");

    if (!validatePhone(phone)) {
        showToast("Format nombor telefon tidak sah. Contoh: 012-3456789", "error");
        return false;
    }

    btn.disabled = true;
    btn.querySelector("span").textContent = "Menyemak...";

    // Find user in localStorage
    const users = JSON.parse(localStorage.getItem("barberUsers") || "[]");
    const user = users.find(u => normalizePhone(u.phone) === normalizePhone(phone));

    setTimeout(() => {
        if (!user) {
            showToast("Nombor telefon tidak dijumpai. Sila daftar dahulu.", "error");
            btn.disabled = false;
            btn.querySelector("span").textContent = "Log Masuk";
            return;
        }

        // Set session
        currentUser = user;
        localStorage.setItem("barberUser", JSON.stringify(currentUser));

        updateAuthUI();
        closeAuthModal();
        showToast(`Selamat datang kembali, ${currentUser.name}! 👋`, "success");

        // Navigate to pending section
        setTimeout(() => {
            if (pendingSection) {
                const dest = pendingSection;
                pendingSection = null;
                showSection(dest);
            }
        }, 500);

        btn.disabled = false;
        btn.querySelector("span").textContent = "Log Masuk";
    }, 600); // Small delay for better UX

    return false;
}

// ===== AUTH: LOGOUT =====
function handleLogout() {
    currentUser = null;
    localStorage.removeItem("barberUser");
    updateAuthUI();
    closeUserDropdown();
    showToast("Berjaya log keluar. Jumpa lagi!", "success");

    // If currently on protected section, redirect to hero
    const activeSection = document.querySelector(".section.active");
    if (activeSection && protectedSections.includes(activeSection.id)) {
        showSection("hero");
    }
}

// ===== UPDATE AUTH UI =====
function updateAuthUI() {
    const loginBtn = document.getElementById("navLoginBtn");
    const userMenu = document.getElementById("userMenu");

    if (currentUser) {
        // Hide login btn, show user menu
        if (loginBtn) loginBtn.style.display = "none";
        if (userMenu) {
            userMenu.style.display = "block";
            const initial = currentUser.name.charAt(0).toUpperCase();
            document.getElementById("userAvatar").textContent = initial;
            document.getElementById("userName").textContent = currentUser.name;
            document.getElementById("dropdownAvatar").textContent = initial;
            document.getElementById("dropdownName").textContent = currentUser.name;
            document.getElementById("dropdownPhone").textContent = currentUser.phone;
        }
        // Auto-fill booking form
        const nameInput = document.getElementById("customerName");
        const phoneInput = document.getElementById("customerPhone");
        if (nameInput && !nameInput.value) nameInput.value = currentUser.name;
        if (phoneInput && !phoneInput.value) phoneInput.value = currentUser.phone;
    } else {
        if (loginBtn) loginBtn.style.display = "inline-flex";
        if (userMenu) userMenu.style.display = "none";
    }
}

// ===== USER DROPDOWN =====
function toggleUserDropdown() {
    const dropdown = document.getElementById("userDropdown");
    dropdown.classList.toggle("open");
}

function closeUserDropdown() {
    const dropdown = document.getElementById("userDropdown");
    if (dropdown) dropdown.classList.remove("open");
}

// ===== HELPERS =====
function validatePhone(phone) {
    // Accept: 01x-xxxxxxx, 01xxxxxxxx, +601xxxxxxxx
    const cleaned = phone.replace(/[\s\-]/g, "");
    return /^(\+?60)?0[0-9]{8,10}$/.test(cleaned);
}

function normalizePhone(phone) {
    return phone.replace(/[\s\-\+]/g, "").toLowerCase();
}

// ===== RENDER HAIRSTYLES =====
function renderHairstyles(filter = "all") {
    const grid = document.getElementById("stylesGrid");
    if (!grid) return;

    const filtered = filter === "all" ? hairstyles : hairstyles.filter(s => s.category === filter);

    grid.innerHTML = filtered.map((style, idx) => `
        <div class="style-card animate-on-scroll ${state.selectedStyle?.id === style.id ? 'selected' : ''}" 
             onclick="selectStyle(${style.id})" 
             style="transition-delay: ${idx * 0.08}s">
            <div class="style-card-img-wrapper">
                <img src="${style.img}" alt="${style.name}" class="style-card-img" loading="lazy"
                     onerror="this.style.background='linear-gradient(135deg,#1a1a2e,#0f3460)';this.removeAttribute('src')">
            </div>
            <div class="style-card-body">
                <div class="style-card-category">${getCategoryLabel(style.category)}</div>
                <h3 class="style-card-name">${style.name}</h3>
                <p class="style-card-desc">${style.desc}</p>
                <div class="style-card-footer">
                    <span class="style-card-price">RM ${style.price}</span>
                    <span class="style-card-duration">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                        ${style.duration}
                    </span>
                </div>
                <button class="style-card-btn">${state.selectedStyle?.id === style.id ? 'Dipilih ✓' : 'Pilih'}</button>
            </div>
        </div>
    `).join("");

    setTimeout(() => initScrollAnimations(), 50);
}

function getCategoryLabel(cat) {
    const labels = { trending: "TRENDING", classic: "KLASIK", modern: "MODEN" };
    return labels[cat] || cat.toUpperCase();
}

function filterStyles(filter) {
    document.querySelectorAll(".filter-btn").forEach(btn => {
        const text = btn.textContent.toLowerCase();
        const isActive = (filter === "all" && text.includes("semua")) ||
            (filter === "trending" && text.includes("trending")) ||
            (filter === "classic" && text.includes("klasik")) ||
            (filter === "modern" && text.includes("moden"));
        btn.classList.toggle("active", isActive);
    });
    renderHairstyles(filter);
}

function selectStyle(styleId) {
    const style = hairstyles.find(s => s.id === styleId);
    if (!style) return;

    state.selectedStyle = state.selectedStyle?.id === styleId ? null : style;

    const currentFilter = document.querySelector(".filter-btn.active")?.textContent.toLowerCase();
    let filter = "all";
    if (currentFilter?.includes("trending")) filter = "trending";
    else if (currentFilter?.includes("klasik")) filter = "classic";
    else if (currentFilter?.includes("moden")) filter = "modern";
    renderHairstyles(filter);

    updateBookingSummary();
    validateBookingForm();

    if (state.selectedStyle) showToast(`${style.name} dipilih!`, "success");
}

// ===== BOOKING =====
function updateBookingSummary() {
    const card = document.getElementById("selectedStyleCard");
    const placeholder = card.querySelector(".summary-placeholder");
    const selected = card.querySelector(".summary-selected");

    if (state.selectedStyle) {
        placeholder.style.display = "none";
        selected.style.display = "block";
        document.getElementById("summaryImg").src = state.selectedStyle.img;
        document.getElementById("summaryImg").alt = state.selectedStyle.name;
        document.getElementById("summaryName").textContent = state.selectedStyle.name;
        document.getElementById("summaryPrice").textContent = `RM ${state.selectedStyle.price}`;
    } else {
        placeholder.style.display = "block";
        selected.style.display = "none";
    }
}

function renderBarbers() {
    const grid = document.getElementById("barberGrid");
    if (!grid) return;
    grid.innerHTML = barbers.map(barber => `
        <div class="barber-card ${state.selectedBarber?.id === barber.id ? 'selected' : ''}" 
             onclick="selectBarber(${barber.id})">
            <div class="barber-avatar">${barber.initial}</div>
            <div class="barber-name">${barber.name}</div>
            <div class="barber-specialty">${barber.specialty}</div>
            <div class="barber-rating">★ ${barber.rating}</div>
        </div>
    `).join("");
}

function selectBarber(barberId) {
    const barber = barbers.find(b => b.id === barberId);
    state.selectedBarber = state.selectedBarber?.id === barberId ? null : barber;
    renderBarbers();
    validateBookingForm();
}

function renderAddons() {
    const list = document.getElementById("addonsList");
    if (!list) return;
    list.innerHTML = addons.map(addon => `
        <div class="addon-item ${state.selectedAddons.includes(addon.id) ? 'selected' : ''}" 
             onclick="toggleAddon(${addon.id})">
            <div class="addon-left">
                <div class="addon-check"></div>
                <span class="addon-name">${addon.name}</span>
            </div>
            <span class="addon-price">+ RM ${addon.price}</span>
        </div>
    `).join("");
}

function toggleAddon(addonId) {
    const idx = state.selectedAddons.indexOf(addonId);
    if (idx > -1) state.selectedAddons.splice(idx, 1);
    else state.selectedAddons.push(addonId);
    renderAddons();
}

function setMinDate() {
    const dateInput = document.getElementById("bookingDate");
    if (dateInput) dateInput.min = new Date().toISOString().split("T")[0];
}

function validateBookingForm() {
    const btn = document.getElementById("bookingSubmitBtn");
    const name = document.getElementById("customerName")?.value.trim();
    const phone = document.getElementById("customerPhone")?.value.trim();
    const date = document.getElementById("bookingDate")?.value;
    const time = document.getElementById("bookingTime")?.value;
    const isValid = state.selectedStyle && state.selectedBarber && name && phone && date && time;
    if (btn) btn.disabled = !isValid;
}

document.addEventListener("input", (e) => {
    if (["customerName", "customerPhone", "bookingDate", "bookingTime"].includes(e.target.id)) validateBookingForm();
});
document.addEventListener("change", (e) => {
    if (["bookingDate", "bookingTime"].includes(e.target.id)) validateBookingForm();
});

function handleBooking(e) {
    e.preventDefault();

    state.customerName = document.getElementById("customerName").value.trim();
    state.customerPhone = document.getElementById("customerPhone").value.trim();
    state.bookingDate = document.getElementById("bookingDate").value;
    state.bookingTime = document.getElementById("bookingTime").value;

    if (!state.selectedStyle) { showToast("Sila pilih gaya rambut terlebih dahulu", "error"); return false; }
    if (!state.selectedBarber) { showToast("Sila pilih barber", "error"); return false; }

    showToast("Maklumat tempahan disimpan!", "success");
    showSection("payment");
    return false;
}

// ===== PAYMENT =====
function updateOrderSummary() {
    const itemsContainer = document.getElementById("orderItems");
    const items = [];

    if (state.selectedStyle) {
        items.push(`
            <div class="order-item">
                <img src="${state.selectedStyle.img}" alt="${state.selectedStyle.name}" class="order-item-img"
                     onerror="this.style.background='var(--bg-secondary)'">
                <div class="order-item-info">
                    <div class="order-item-name">${state.selectedStyle.name}</div>
                    <div class="order-item-detail">Barber: ${state.selectedBarber?.name || '—'} · ${formatDate(state.bookingDate)} · ${formatTime(state.bookingTime)}</div>
                </div>
                <span class="order-item-price">RM ${state.selectedStyle.price.toFixed(2)}</span>
            </div>
        `);
    }

    state.selectedAddons.forEach(addonId => {
        const addon = addons.find(a => a.id === addonId);
        if (addon) {
            items.push(`
                <div class="order-item">
                    <div class="order-item-img" style="background:var(--bg-secondary);display:flex;align-items:center;justify-content:center;border-radius:var(--radius);font-size:20px;">+</div>
                    <div class="order-item-info">
                        <div class="order-item-name">${addon.name}</div>
                        <div class="order-item-detail">Perkhidmatan tambahan</div>
                    </div>
                    <span class="order-item-price">RM ${addon.price.toFixed(2)}</span>
                </div>
            `);
        }
    });

    itemsContainer.innerHTML = items.length === 0
        ? '<div class="order-empty"><p>Tiada tempahan dibuat lagi</p></div>'
        : items.join("");

    const subtotal = calculateSubtotal();
    const tax = subtotal * 0.06;
    const total = subtotal + tax;

    document.getElementById("subtotalAmount").textContent = `RM ${subtotal.toFixed(2)}`;
    document.getElementById("taxAmount").textContent = `RM ${tax.toFixed(2)}`;
    document.getElementById("totalAmount").textContent = `RM ${total.toFixed(2)}`;

    const t = `RM ${total.toFixed(2)}`;
    ["payBtnAmount", "ewalletPayAmount", "qrPayAmount"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = t;
    });
}

function calculateSubtotal() {
    let total = state.selectedStyle ? state.selectedStyle.price : 0;
    state.selectedAddons.forEach(id => {
        const addon = addons.find(a => a.id === id);
        if (addon) total += addon.price;
    });
    return total;
}

function selectPaymentMethod(method) {
    state.paymentMethod = method;
    document.querySelectorAll(".payment-method").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.method === method);
    });
    document.getElementById("cardForm").style.display = method === "card" ? "block" : "none";
    document.getElementById("ewalletForm").style.display = method === "ewallet" ? "block" : "none";
    document.getElementById("qrForm").style.display = method === "qr" ? "block" : "none";
}

function selectEwallet(wallet) {
    document.querySelectorAll(".ewallet-btn").forEach(btn => btn.classList.remove("selected"));
    event.currentTarget.classList.add("selected");
}

function formatCardNumber(input) {
    let value = input.value.replace(/\D/g, "").replace(/(.{4})/g, "$1 ").trim();
    input.value = value;
    const preview = document.getElementById("cardNumberPreview");
    if (preview) preview.textContent = value || "•••• •••• •••• ••••";
}

function formatExpiry(input) {
    let value = input.value.replace(/\D/g, "");
    if (value.length >= 2) value = value.substring(0, 2) + "/" + value.substring(2);
    input.value = value;
    const preview = document.getElementById("cardExpiryPreview");
    if (preview) preview.textContent = value || "MM/YY";
}

function updateCardPreview() {
    const holder = document.getElementById("cardHolder");
    const preview = document.getElementById("cardHolderPreview");
    if (holder && preview) preview.textContent = holder.value.toUpperCase() || "NAMA ANDA";
}

function handlePayment(e) {
    if (e) e.preventDefault();
    if (!state.selectedStyle) { showToast("Sila buat tempahan terlebih dahulu", "error"); return false; }

    const overlay = document.getElementById("loadingOverlay");
    overlay.classList.add("show");

    setTimeout(() => {
        overlay.classList.remove("show");
        generateReceipt();
        showSection("confirmation");
        showToast("Pembayaran berjaya!", "success");
    }, 2500);

    return false;
}

function generateReceipt() {
    const receiptId = "BC-" + String(Math.floor(Math.random() * 999999)).padStart(6, "0");
    document.getElementById("receiptId").textContent = "#" + receiptId;

    const subtotal = calculateSubtotal();
    const tax = subtotal * 0.06;
    const total = subtotal + tax;

    let rows = `
        <div class="receipt-row"><span class="receipt-row-label">Pelanggan</span><span class="receipt-row-value">${state.customerName || '—'}</span></div>
        <div class="receipt-row"><span class="receipt-row-label">No. Telefon</span><span class="receipt-row-value">${state.customerPhone || '—'}</span></div>
        <div class="receipt-row"><span class="receipt-row-label">Tarikh & Masa</span><span class="receipt-row-value">${formatDate(state.bookingDate)} · ${formatTime(state.bookingTime)}</span></div>
        <div class="receipt-row"><span class="receipt-row-label">Barber</span><span class="receipt-row-value">${state.selectedBarber?.name || '—'}</span></div>
        <div style="height:1px;background:var(--border);margin:12px 0;"></div>
        <div class="receipt-row"><span class="receipt-row-label">${state.selectedStyle?.name || '—'}</span><span class="receipt-row-value">RM ${state.selectedStyle?.price.toFixed(2) || '0.00'}</span></div>
    `;

    state.selectedAddons.forEach(id => {
        const addon = addons.find(a => a.id === id);
        if (addon) rows += `<div class="receipt-row"><span class="receipt-row-label">${addon.name}</span><span class="receipt-row-value">RM ${addon.price.toFixed(2)}</span></div>`;
    });

    rows += `
        <div style="height:1px;background:var(--border);margin:12px 0;"></div>
        <div class="receipt-row"><span class="receipt-row-label">Subtotal</span><span class="receipt-row-value">RM ${subtotal.toFixed(2)}</span></div>
        <div class="receipt-row"><span class="receipt-row-label">Cukai (6%)</span><span class="receipt-row-value">RM ${tax.toFixed(2)}</span></div>
        <div class="receipt-row total"><span class="receipt-row-label">Jumlah</span><span class="receipt-row-value">RM ${total.toFixed(2)}</span></div>
    `;

    document.getElementById("receiptBody").innerHTML = rows;
}

// ===== RESET =====
function resetAll() {
    state = {
        selectedStyle: null,
        selectedBarber: null,
        selectedAddons: [],
        customerName: "",
        customerPhone: "",
        bookingDate: "",
        bookingTime: "",
        paymentMethod: "card"
    };

    const bookingForm = document.getElementById("bookingForm");
    if (bookingForm) bookingForm.reset();
    const cardForm = document.getElementById("cardForm");
    if (cardForm) cardForm.reset();

    document.getElementById("cardNumberPreview").textContent = "•••• •••• •••• ••••";
    document.getElementById("cardHolderPreview").textContent = "NAMA ANDA";
    document.getElementById("cardExpiryPreview").textContent = "MM/YY";

    updateBookingSummary();
    renderBarbers();
    renderAddons();
    renderHairstyles();
    validateBookingForm();
    selectPaymentMethod("card");

    // Re-fill user data if still logged in
    if (currentUser) {
        const nameInput = document.getElementById("customerName");
        const phoneInput = document.getElementById("customerPhone");
        if (nameInput) nameInput.value = currentUser.name;
        if (phoneInput) phoneInput.value = currentUser.phone;
    }

    showSection("hero");
}

// ===== TOAST =====
function showToast(message, type = "success") {
    const toast = document.getElementById("toast");
    toast.className = `toast ${type}`;
    toast.querySelector(".toast-message").textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 3500);
}

// ===== PARTICLES =====
function initParticles() {
    const container = document.getElementById("heroParticles");
    if (!container) return;
    for (let i = 0; i < 30; i++) {
        const particle = document.createElement("div");
        particle.className = "particle";
        particle.style.left = Math.random() * 100 + "%";
        particle.style.top = 50 + Math.random() * 50 + "%";
        particle.style.animationDelay = Math.random() * 6 + "s";
        particle.style.animationDuration = 4 + Math.random() * 4 + "s";
        container.appendChild(particle);
    }
}

// ===== SCROLL ANIMATIONS =====
function initScrollAnimations() {
    const elements = document.querySelectorAll(".animate-on-scroll");
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add("visible"); });
    }, { threshold: 0.1 });
    elements.forEach(el => observer.observe(el));
}

// ===== COUNTER ANIMATION =====
function initCounters() {
    const counters = document.querySelectorAll(".stat-number[data-count]");
    counters.forEach(counter => {
        const target = parseInt(counter.dataset.count);
        const step = target / (2000 / 16);
        let current = 0;
        const timer = setInterval(() => {
            current += step;
            if (current >= target) { current = target; clearInterval(timer); }
            counter.textContent = Math.floor(current).toLocaleString();
        }, 16);
    });
}

// ===== HELPERS =====
function formatDate(dateStr) {
    if (!dateStr) return "—";
    const date = new Date(dateStr + "T00:00:00");
    return date.toLocaleDateString("ms-MY", { day: "numeric", month: "long", year: "numeric" });
}

function formatTime(timeStr) {
    if (!timeStr) return "—";
    const [h, m] = timeStr.split(":");
    const hour = parseInt(h);
    return `${hour % 12 || 12}:${m} ${hour >= 12 ? 'PM' : 'AM'}`;
}

// ===== BARBER PROFILE CARD =====
function toggleBarberProfile() {
    const card = document.getElementById("barberProfileCard");
    const trigger = document.getElementById("barberProfileTrigger");
    const isOpen = card.classList.contains("open");

    if (isOpen) {
        closeBarberProfile();
    } else {
        card.classList.add("open");
        trigger.classList.add("active");
        // Close when clicking outside
        setTimeout(() => {
            document.addEventListener("click", outsideBarberClick);
        }, 10);
    }
}

function closeBarberProfile() {
    const card = document.getElementById("barberProfileCard");
    const trigger = document.getElementById("barberProfileTrigger");
    card.classList.remove("open");
    trigger.classList.remove("active");
    document.removeEventListener("click", outsideBarberClick);
}

function outsideBarberClick(e) {
    const wrapper = document.getElementById("barberProfileWrapper");
    if (wrapper && !wrapper.contains(e.target)) {
        closeBarberProfile();
    }
}

// ===== AI FACE SCAN LOGIC =====
let faceMesh;
let camera;
let isScanning = false;
let detectedShape = null;

// Initialize MediaPipe Face Mesh
async function initFaceMesh() {
    if (faceMesh) return;

    try {
        faceMesh = new FaceMesh({
            locateFile: (file) => {
                return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
            }
        });

        faceMesh.setOptions({
            maxNumFaces: 1,
            refineLandmarks: true,
            minDetectionConfidence: 0.5,
            minTrackingConfidence: 0.5
        });

        faceMesh.onResults(onFaceResults);
    } catch (e) {
        console.error("Error initializing FaceMesh:", e);
        showToast("Gagal memuatkan sistem AI. Sila cuba lagi.", "error");
    }
}

async function startCamera() {
    const videoElement = document.getElementById("scanVideo");
    const canvasElement = document.getElementById("scanCanvas");
    const loader = document.getElementById("scanLoader");
    const startBtn = document.getElementById("startScanBtn");
    const stopBtn = document.getElementById("stopScanBtn");
    const results = document.getElementById("scanResults");
    const guideBox = document.querySelector(".scan-guide-box");

    if (results) results.style.display = "none";

    try {
        await initFaceMesh();

        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            throw new Error("Browser API not supported");
        }

        loader.classList.add("active");

        camera = new Camera(videoElement, {
            onFrame: async () => {
                if (isScanning) await faceMesh.send({ image: videoElement });
            },
            width: 480,
            height: 360
        });

        await camera.start();
        isScanning = true;

        loader.classList.remove("active");
        startBtn.style.display = "none";
        stopBtn.style.display = "inline-flex";
        guideBox.classList.add("active");

        document.getElementById("scanInstruction").textContent = "Posisikan muka anda di tengah...";

    } catch (e) {
        console.error("Camera error:", e);
        loader.classList.remove("active");
        showToast("Gagal mengakses kamera. Sila benarkan akses.", "error");
    }
}

function stopCamera() {
    if (camera) {
        camera.stop();
        camera = null;
    }
    isScanning = false;

    document.getElementById("startScanBtn").style.display = "inline-flex";
    document.getElementById("stopScanBtn").style.display = "none";
    document.querySelector(".scan-guide-box").classList.remove("active");

    const canvas = document.getElementById("scanCanvas");
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function onFaceResults(results) {
    if (!results.multiFaceLandmarks || results.multiFaceLandmarks.length === 0) {
        document.getElementById("scanInstruction").textContent = "Muka tidak dikesan...";
        return;
    }

    document.getElementById("scanInstruction").textContent = "Mengimbas...";

    const landmarks = results.multiFaceLandmarks[0];
    const canvas = document.getElementById("scanCanvas");
    const ctx = canvas.getContext("2d");

    canvas.width = document.getElementById("scanVideo").videoWidth;
    canvas.height = document.getElementById("scanVideo").videoHeight;

    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw soft outline
    if (typeof FACEMESH_FACE_OVAL !== 'undefined') {
        drawConnectors(ctx, landmarks, FACEMESH_FACE_OVAL, { color: '#d4a853', lineWidth: 1 });
    } else if (typeof FACEMESH_OVAL !== 'undefined') {
        drawConnectors(ctx, landmarks, FACEMESH_OVAL, { color: '#d4a853', lineWidth: 1 });
    }
    ctx.restore();

    // Analyze shape
    analyzeFaceShape(landmarks, canvas.width, canvas.height);
}

let stableFrames = 0;
let lastShape = null;

function analyzeFaceShape(landmarks, width, height) {
    // Key landmarks indices
    const foreheadTop = landmarks[10];
    const chinBottom = landmarks[152];
    const cheekLeft = landmarks[234];
    const cheekRight = landmarks[454];
    const jawLeft = landmarks[58];
    const jawRight = landmarks[288]; // Adjusted index
    const templeLeft = landmarks[21];
    const templeRight = landmarks[251]; // Adjusted index

    // Distances
    const faceLength = Math.abs(chinBottom.y - foreheadTop.y);
    const cheekWidth = Math.abs(cheekRight.x - cheekLeft.x);
    const jawWidth = Math.abs(jawRight.x - jawLeft.x);
    const foreheadWidth = Math.abs(templeRight.x - templeLeft.x);

    // Ratios
    const lengthToWidth = faceLength / cheekWidth;
    const jawToCheek = jawWidth / cheekWidth;
    const foreheadToCheek = foreheadWidth / cheekWidth;

    let shape = "oval";
    let desc = "";

    // Logic for shape detection
    if (lengthToWidth > 1.5) {
        shape = "oblong";
        desc = "Muka anda panjang dengan lebar yang seimbang.";
    } else if (lengthToWidth < 1.15) {
        // Short face
        if (jawToCheek > 0.05) { // Adjusted threshold
            // Check angularity? Not easy with just landmarks, assume square if wide jaw
            if (jawWidth > foreheadWidth * 0.9) {
                shape = "square";
                desc = "Rahang anda lebar dan kuat, ciri maskulin.";
            } else {
                shape = "round";
                desc = "Muka anda mempunyai sisi yang lembut dan lebar sekata.";
            }
        }
    } else {
        // Medium length
        if (cheekWidth > foreheadWidth && cheekWidth > jawWidth * 1.3) {
            shape = "diamond";
            desc = "Tulang pipi anda adalah bahagian terlebar muka anda.";
        } else if (foreheadWidth > jawWidth * 1.3) {
            shape = "heart";
            desc = "Dahi anda lebih lebar dari rahang dengan dagu yang runcing.";
        } else {
            shape = "oval";
            desc = "Muka anda mempunyai proporsi yang seimbang.";
        }
    }

    // Stability check
    if (shape === lastShape) {
        stableFrames++;
    } else {
        stableFrames = 0;
        lastShape = shape;
    }

    // Confirm result after 30 stable frames (~1 sec)
    if (stableFrames > 30) {
        stopCamera();
        showScanResults(shape, desc);
        stableFrames = 0;
    }
}

function showScanResults(shape, desc) {
    const results = document.getElementById("scanResults");

    // Translation map
    const shapeNames = {
        oval: "OVAL (Lonjong)",
        round: "ROUND (Bulat)",
        square: "SQUARE (Petak)",
        diamond: "DIAMOND (Berlian)",
        heart: "HEART (Hati)",
        oblong: "OBLONG (Panjang)"
    };

    document.getElementById("resultShapeName").textContent = shapeNames[shape] || shape.toUpperCase();
    document.getElementById("resultShapeDesc").textContent = desc;

    // Filter recommendations
    const recommendations = hairstyles.filter(h =>
        h.recommendedFor && (h.recommendedFor.includes(shape) || h.recommendedFor.includes("oval")) // Oval fits most
    ).slice(0, 3); // Take top 3

    const recommendationsContainer = document.getElementById("resultRecommendations");
    recommendationsContainer.innerHTML = recommendations.map(style => `
        <div class="style-card" onclick="selectStyle(${style.id}); showSection('booking')">
            <div class="style-card-img-wrapper" style="height:160px">
                <img src="${style.img}" class="style-card-img">
            </div>
            <div class="style-card-body" style="padding:16px;">
                <h3 class="style-card-name" style="font-size:16px;">${style.name}</h3>
                <button class="style-card-btn" style="width:100%">Pilih</button>
            </div>
        </div>
    `).join("");

    results.style.display = "block";
    results.scrollIntoView({ behavior: "smooth" });
}

function resetScan() {
    document.getElementById("scanResults").style.display = "none";
    startCamera();
}
