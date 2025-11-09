document.addEventListener("DOMContentLoaded", () => {
    const nav = document.querySelector('.b nav');
    const role = localStorage.getItem('user_role');
    const token = localStorage.getItem('token');

    if (!nav) return;

    
    if (role === 'admin') {
        if (!nav.querySelector('.admin-panel-link')) {
            const adminLink = document.createElement('a');
            adminLink.href = 'admin.html';
            adminLink.textContent = 'Admin Panel';
            adminLink.classList.add('admin-panel-link');
            nav.insertBefore(adminLink, nav.lastElementChild);
            
            if (window.location.href.includes('admin.html')) {
                adminLink.classList.add('active-link');
            }
        }
    }

    const loginLink = Array.from(nav.querySelectorAll('a')).find(a =>
        a.textContent.trim().toLowerCase() === 'login' || a.textContent.trim().toLowerCase() === 'logout'
    );

    window.logout = () => {
        localStorage.clear();
        alert('You have been logged out.');
        window.location.href = 'home.html';
    };

    if (loginLink) {
        if (token) {
            loginLink.textContent = 'Logout';
            loginLink.href = '#';
            loginLink.onclick = window.logout;
        } else {
            loginLink.textContent = 'Login';
            loginLink.href = 'login.html';
            loginLink.onclick = null;
        }
    }
});
