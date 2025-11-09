document.addEventListener("DOMContentLoaded", function() {
    const token = localStorage.getItem('token');
    const loginLink = Array.from(document.querySelectorAll('.b nav a'))
        .find(a => a.href.includes('login.html') || a.textContent.includes('Logout') || a.textContent === 'Login');
    
    window.logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user_role');
        localStorage.removeItem('is_guest');
        alert('You have been logged out.');
        window.location.href = 'home.html';
    };

    if (loginLink) {
        const role = localStorage.getItem('user_role');
        const isGuest = localStorage.getItem('is_guest') === 'true';
        if (token) {
            if (isGuest) {
                loginLink.textContent = 'Logout (Guest)';
            } else {
                loginLink.textContent = role ? `Logout (${role})` : 'Logout';
            }
            loginLink.href = '#';
            loginLink.onclick = window.logout;
        } else {
            loginLink.textContent = 'Login';
            loginLink.href = 'login.html';
            loginLink.onclick = null;
        }
    }
});