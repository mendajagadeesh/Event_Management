document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("loginForm");
    const roleInput = document.getElementById("loginRole"); 
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const messageBox = document.createElement("div");
    messageBox.style.marginTop = '15px';
    form.appendChild(messageBox);

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        messageBox.style.color = "red";
        messageBox.textContent = "";

        const email = emailInput.value.trim();
        const password = passwordInput.value.trim();
        const selectedRole = roleInput.value;

        if (!selectedRole) {
            messageBox.textContent = "⚠ Please select a login role.";
            return;
        }
        if (email === "" || password === "") {
            messageBox.textContent = "⚠ Please fill out all fields.";
            return;
        }

       
        fetch('http://localhost:4000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        })
        .then(res => res.json())
        .then(data => {
            if (data.token) {
               
                if (data.role !== selectedRole) {
                    messageBox.textContent = " Access Denied. Your account role does not match the role selected (" + selectedRole.toUpperCase() + ").";
                    return;
                }
                

                localStorage.setItem('token', data.token);
                localStorage.setItem('user_role', data.role);
                // Clear guest flag on normal login
                localStorage.removeItem('is_guest');
                messageBox.style.color = "green";
                messageBox.textContent = " Login Successful! Redirecting to " + data.role.toUpperCase() + " page...";
                

                    const isHome = location.pathname.endsWith('home.html') || location.pathname === '/' || location.pathname === '';
                    if (isHome) {
                        renderLoggedInBadge(data.role);
                        return; 
                    }

                   
                    setTimeout(() => {
                        if (data.role === 'admin') {
                            window.location.href = 'admin.html';
                        } else if (data.role === 'organizer') {
                            window.location.href = 'dashboard.html';
                        } else {
                            window.location.href = 'home.html';
                        }
                    }, 800);
            } else {
                
                messageBox.textContent = "⚠ " + (data.error || "Login failed. Invalid credentials.");
            }
        })
        .catch(() => {
           
            messageBox.textContent = "❌ Network Error: Could not connect to the server.";
        });
    });

    // Guest login flow: request a temporary user/token from server and behave like a normal login
    const guestBtn = document.getElementById('guestBtn');
    if (guestBtn) {
        guestBtn.addEventListener('click', function (e) {
            e.preventDefault();
            messageBox.style.color = 'black';
            const email = emailInput.value.trim();
            const password = passwordInput.value.trim();

            if (!email || !password) {
                messageBox.style.color = 'red';
                messageBox.textContent = '⚠ Enter an email and password to use as guest credentials.';
                return;
            }

            messageBox.textContent = 'Creating/Signing in guest with provided credentials...';

            fetch('http://localhost:4000/api/auth/guest', { 
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            })
                .then(res => res.json())
                .then(data => {
                    if (data.token) {
                        localStorage.setItem('token', data.token);
                        // Server issues guest as role 'user' so guest can use user features
                        localStorage.setItem('user_role', data.role || 'user');
                        // mark this session as guest so UI can show Guest where appropriate
                        localStorage.setItem('is_guest', 'true');
                        messageBox.style.color = 'green';
                        messageBox.textContent = ' Guest session started. Redirecting...';

                        const isHome = location.pathname.endsWith('home.html') || location.pathname === '/' || location.pathname === '';
                        if (isHome) {
                            renderLoggedInBadge(data.role || 'user');
                            return;
                        }

                        setTimeout(() => {
                            window.location.href = 'home.html';
                        }, 600);
                    } else {
                        messageBox.style.color = 'red';
                        messageBox.textContent = 'Could not start guest session.';
                    }
                })
                .catch(() => {
                    messageBox.style.color = 'red';
                    messageBox.textContent = 'Network error while creating guest session.';
                });
        });
    }

   
    function renderLoggedInBadge(role) {
        const form = document.getElementById('loginForm');
        if (!form) return;

        const container = document.createElement('div');
        container.style.display = 'flex';
        container.style.alignItems = 'center';
        container.style.gap = '8px';

    const badge = document.createElement('span');
    const isGuest = localStorage.getItem('is_guest') === 'true';
    badge.textContent = `Logged in as: ${isGuest ? 'Guest' : role}`;
        badge.style.fontWeight = '600';
        badge.style.color = '#0b5ed7';

        const logoutBtn = document.createElement('button');
        logoutBtn.textContent = 'Logout';
        logoutBtn.style.padding = '6px 8px';
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('token');
            localStorage.removeItem('user_role');
            localStorage.removeItem('is_guest');
          
            location.reload();
        });

        container.appendChild(badge);
        container.appendChild(logoutBtn);

        form.parentNode.replaceChild(container, form);
    }
});
