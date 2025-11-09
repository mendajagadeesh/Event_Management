document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("registerForm");
    const fullname = document.getElementById("fullname");
    const email = document.getElementById("email");
    const password = document.getElementById("password");
    const confirmPassword = document.getElementById("confirm-password");
    const role = document.getElementById("role");
    
    const messageBox = document.createElement("div");
    messageBox.style.marginTop = '15px';
    form.appendChild(messageBox);

    form.addEventListener("submit", function (e) {
        e.preventDefault(); 
        messageBox.style.color = "red";
        messageBox.textContent = "";
        
        
        if (fullname.value.trim() === "" || email.value.trim() === "" ||
            password.value.trim() === "" || confirmPassword.value.trim() === "" || role.value === "") {
            messageBox.textContent = " All required fields are missing.";
            return;
        }
        if (password.value !== confirmPassword.value) {
            messageBox.textContent = " Passwords do not match.";
            return;
        }
        if (password.value.length < 6) {
             messageBox.textContent = " Password must be at least 6 characters.";
             return;
        }
       

        
        const token = localStorage.getItem('token');
        const isGuest = localStorage.getItem('is_guest') === 'true';

        if (token && isGuest) {
            // Convert guest account into a registered account
            fetch('http://localhost:4000/api/auth/convert', {
                method: 'PUT',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + token
                },
                body: JSON.stringify({
                    name: fullname.value.trim(),
                    email: email.value.trim(),
                    password: password.value,
                    role: role.value
                })
            })
            .then(res => res.json())
            .then(data => {
                if (data.token) {
                    // update stored session and clear guest flag
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('user_role', data.role);
                    localStorage.removeItem('is_guest');

                    messageBox.style.color = "green";
                    messageBox.textContent = " Account converted successfully! Redirecting...";
                    setTimeout(() => {
                        window.location.href = 'home.html';
                    }, 1200);
                } else {
                    messageBox.textContent = "⚠ " + (data.error || "Conversion failed.");
                }
            })
            .catch(() => {
                messageBox.textContent = " Network Error: Could not connect to the server.";
            });
        } else {
            // Normal registration flow
            fetch('http://localhost:4000/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: fullname.value.trim(),
                    email: email.value.trim(),
                    password: password.value,
                    role: role.value
                })
            })
            .then(res => res.json())
            .then(data => {
                if (data.message) {
                    messageBox.style.color = "green";
                    messageBox.textContent = " Registration Successful! Redirecting to login...";
                    form.reset();
                    
                    setTimeout(() => {
                        window.location.href = 'login.html'; 
                    }, 1500);
                } else {
                    messageBox.textContent = "⚠ " + (data.error || "Registration failed due to unknown server issue.");
                }
            })
            .catch(() => {
                messageBox.textContent = " Network Error: Could not connect to the server.";
            });
        }
    });
});