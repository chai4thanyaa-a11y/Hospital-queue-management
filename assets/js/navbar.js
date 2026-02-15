// Navbar Component
// Injects Top Nav (Desktop), Bottom Nav (Mobile), and Footer

const navbarStyles = `
/* Navbar Styles */
.app-navbar {
    position: sticky;
    top: 0;
    z-index: 1000;
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    padding: 10px 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.app-navbar .logo {
    font-size: 1.2rem;
    font-weight: 700;
    color: var(--primary-color);
    text-decoration: none;
    display: flex;
    align-items: center;
    gap: 8px;
}

.app-navbar .nav-links {
    display: flex;
    gap: 20px;
}

.app-navbar .nav-link {
    text-decoration: none;
    color: var(--dark-text);
    font-weight: 500;
    transition: color 0.2s;
    display: flex;
    align-items: center;
    gap: 5px;
}

.app-navbar .nav-link:hover, .app-navbar .nav-link.active {
    color: var(--primary-color);
}

/* Bottom Nav (Mobile) */
.bottom-nav {
    display: none; /* Hidden by default */
    position: fixed;
    bottom: 0;
    left: 0;
    width: 100%;
    background: white;
    box-shadow: 0 -2px 10px rgba(0,0,0,0.1);
    z-index: 1000;
    justify-content: space-around;
    padding: 10px 0;
    padding-bottom: max(10px, env(safe-area-inset-bottom));
}

.bottom-nav-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-decoration: none;
    color: #888;
    font-size: 0.8rem;
    flex: 1;
}

.bottom-nav-item i {
    font-size: 1.4rem;
    margin-bottom: 2px;
}

.bottom-nav-item.active {
    color: var(--primary-color);
}

@media (max-width: 768px) {
    .app-navbar .nav-links {
        display: none; /* Hide Desktop Links */
    }
    
    .bottom-nav {
        display: flex; /* Show Bottom Nav */
    }
    
    body {
        padding-bottom: 70px; /* Space for bottom nav */
    }
}
`;

const footerStyles = `
/* Footer Styles */
.app-footer {
    background: #2c3e50;
    color: #ecf0f1;
    padding: 40px 20px 20px;
    margin-top: 50px;
}

.footer-content {
    max-width: 1200px;
    margin: 0 auto;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 30px;
}

.footer-section h3 {
    color: var(--primary-color);
    margin-bottom: 20px;
    border-bottom: 2px solid #34495e;
    padding-bottom: 10px;
    display: inline-block;
}

.footer-section p {
    margin-bottom: 10px;
    color: #bdc3c7;
    display: flex;
    align-items: center;
    gap: 10px;
}

.footer-bottom {
    text-align: center;
    margin-top: 40px;
    padding-top: 20px;
    border-top: 1px solid #34495e;
    color: #7f8c8d;
    font-size: 0.9rem;
}

@media (max-width: 768px) {
    .app-footer {
        padding-bottom: 90px; /* Space for bottom nav */
    }
}
`;

// Inject Styles
const styleSheet = document.createElement("style");
styleSheet.innerText = navbarStyles + footerStyles;
document.head.appendChild(styleSheet);

// Check Auth
const token = localStorage.getItem('token');
const role = localStorage.getItem('role');

// Determine Links
const links = [
    { name: 'Home', url: 'index.html', icon: 'ri-home-line' },
    { name: 'Patients', url: 'patient.html', icon: 'ri-user-heart-line' },
];

if (token && role) {
    if (role === 'admin') {
        links.push({ name: 'Dashboard', url: 'admin.html', icon: 'ri-dashboard-line' });
    } else if (role === 'doctor') {
        links.push({ name: 'Dashboard', url: 'doctor.html', icon: 'ri-stethoscope-line' });
    }
    links.push({ name: 'Logout', action: 'logout', icon: 'ri-logout-box-r-line' });
} else {
    links.push({ name: 'Staff Login', url: 'login.html', icon: 'ri-shield-user-line' });
}

// Current Page
const currentPage = window.location.pathname.split("/").pop() || 'index.html';

function renderNavbar() {
    // 1. Top Navbar
    const topNav = document.createElement('nav');
    topNav.className = 'app-navbar';
    topNav.innerHTML = `
        <a href="index.html" class="logo">
            <i class="ri-hospital-line"></i> City General Hospital
        </a>
        <div class="nav-links">
            ${links.map(link => `
                <a href="${link.url || '#'}" class="nav-link ${isActive(link.url) ? 'active' : ''}" 
                   ${link.action === 'logout' ? 'onclick="handleLogout()"' : ''}>
                    <i class="${link.icon}"></i> ${link.name}
                </a>
            `).join('')}
            
            <div class="nav-actions" style="display: flex; gap: 15px; align-items: center; margin-left: 20px; border-left: 1px solid #ddd; padding-left: 20px;">
                <div class="icon-btn" style="cursor: pointer; position: relative;">
                    <i class="ri-search-line" style="font-size: 1.2rem;"></i>
                </div>
                <div class="icon-btn" style="cursor: pointer; position: relative;">
                    <i class="ri-notification-3-line" style="font-size: 1.2rem;"></i>
                    <span style="position: absolute; top: -5px; right: -5px; background: red; color: white; border-radius: 50%; width: 8px; height: 8px;"></span>
                </div>
            </div>
        </div>
    `;
    document.body.prepend(topNav);

    // 2. Bottom Navbar
    const bottomNav = document.createElement('nav');
    bottomNav.className = 'bottom-nav';
    bottomNav.innerHTML = links.map(link => `
        <a href="${link.url || '#'}" class="bottom-nav-item ${isActive(link.url) ? 'active' : ''}"
           ${link.action === 'logout' ? 'onclick="handleLogout()"' : ''}>
            <i class="${link.icon}"></i>
            <span>${link.name.replace('Staff ', '')}</span>
        </a>
    `).join('');
    document.body.appendChild(bottomNav);

    // 3. Footer
    const footer = document.createElement('footer');
    footer.className = 'app-footer';
    footer.innerHTML = `
        <div class="footer-content">
            <div class="footer-section">
                <h3>🏥 City General Hospital</h3>
                <p>Providing quality healthcare with advanced technology and compassionate care.</p>
            </div>
            <div class="footer-section">
                <h3>📞 Contact Us</h3>
                <p><i class="ri-map-pin-line"></i> 123 Health Ave, Wellness City</p>
                <p><i class="ri-phone-line"></i> +1 (555) 123-4567</p>
                <p><i class="ri-mail-line"></i> contact@hospitalqueue.com</p>
            </div>
            <div class="footer-section">
                <h3>⏰ Hours</h3>
                <p>Emergency: 24/7</p>
                <p>OPD: 9:00 AM - 5:00 PM</p>
            </div>
        </div>
        <div class="footer-bottom">
            <p>&copy; 2024 Hospital Queue System. All rights reserved.</p>
        </div>
    `;
    document.body.appendChild(footer);
}

function isActive(url) {
    return url && url === currentPage;
}

window.handleLogout = function () {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.clear();
        window.location.href = 'login.html';
    }
}

// Inject RemixIcon if not present
if (!document.querySelector('link[href*="remixicon"]')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://cdn.jsdelivr.net/npm/remixicon@3.5.0/fonts/remixicon.css';
    document.head.appendChild(link);
}

// Initialize
document.addEventListener('DOMContentLoaded', renderNavbar);
if (document.readyState === 'interactive' || document.readyState === 'complete') {
    renderNavbar();
}
