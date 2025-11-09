document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('user_role'); 
    const API_BASE = 'http://localhost:4000/api'; 

    if (!token) {
        alert('Please log in first.');
        window.location.href = 'login.html';
        return;
    }

    const headers = { 'Authorization': `Bearer ${token}` };

    const addEventArea = document.querySelector('.new-event');
    if (role === 'user') {
        if (addEventArea) {
            addEventArea.innerHTML = '<h3>Access Denied</h3><p>Standard users cannot create events. Please register as an Organizer.</p>';
        }
    }

    
    const imageInput = document.getElementById('image');
    const previewImg = document.getElementById('preview-img');
    const imagePreviewDiv = document.getElementById('image-preview');

    if (imageInput) {
        imageInput.addEventListener('change', function(event) {
            const file = event.target.files[0];
            if (file) {
                previewImg.src = URL.createObjectURL(file);
                imagePreviewDiv.style.display = 'block';
            } else {
                imagePreviewDiv.style.display = 'none';
            }
        });
    }

    
    fetch(`${API_BASE}/events/my-events`, { 
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    })
    .then(res => {
        if (!res.ok) {
            if (res.status === 403) {
                throw new Error('You must be an organizer to manage events here.');
            }
            throw new Error('Failed to fetch events');
        }
        return res.json();
    })
    .then(data => {
        if (!Array.isArray(data)) {
            throw new Error('Invalid response format');
        }

        const row = document.getElementById('events-row');
        if (!row) return;

        row.innerHTML = '';
        if (data.length === 0) {
            row.innerHTML = '<td colspan="3">No events created by you yet.</td>';
            return;
        }

        events.forEach(event => {
            const td = document.createElement('td');
            const statusColor = event.status === 'approved' ? 'green' : (event.status === 'rejected' ? 'red' : 'orange');
            const priceDisplay = event.price !== undefined ? `$${parseFloat(event.price).toFixed(2)}` : 'N/A';
            const imageSource = event.image_url || 'images/default.png'; 

            td.innerHTML = `
                <div class="event-card">
                    <img src="${imageSource}" alt="${event.title} poster"> 
                    <div style="padding: 0 15px;">
                        <br>
                        **${event.title}** <span style="color:${statusColor}">(${event.status.toUpperCase()})</span>
                        <br>
                        Seats: ${event.seats} | Price: ${priceDisplay}
                    </div>
                </div>
            `;
            row.appendChild(td);
        });
    })
    .catch(err => console.error('Error fetching events:', err));


    const bookingsContainer = document.getElementById("recent-bookings");
    
    if (bookingsContainer) {
        
        fetch(`${API_BASE}/bookings/my-bookings`, { headers })
        .then(res => {
            if (res.status === 401 || res.status === 403) throw new Error('Session expired. Please log in again.');
            return res.json();
        })
        .then(bookings => {
            bookingsContainer.innerHTML = '';

            if (bookings.length === 0) {
                 bookingsContainer.innerHTML = '<p>You have no recent bookings.</p>';
                 return;
            }

            bookings.forEach(booking => {
                const div = document.createElement("div");
                div.classList.add("booking-details");
                
                const bookingImageSource = booking.event_image_url || 'images/default_event.png';
                
                div.innerHTML = `
                    <img src="${bookingImageSource}" alt="${booking.event_title} poster">
                    <p class="recent_books">
                        Event: <b>${booking.event_title}</b><br>
                        Date: <b>${booking.event_date}</b><br>
                        Ticket ID: <b>${booking.ticket_id}</b><br>
                        Tickets: <b>${booking.booked_quantity}</b> | Status: <b>Confirmed</b><br><br>
                    </p>
                `;
                bookingsContainer.appendChild(div);
            });
        })
        .catch(err => {
            console.error('Error fetching bookings:', err);
            bookingsContainer.innerHTML = `<p style="color: red;">Could not load bookings: ${err.message}</p>`;
        });
    }

    const addBtn = document.getElementById("add-event-btn");
    const form = document.getElementById("event-form");
    
    if (addBtn && form) {
        addBtn.addEventListener("click", () => {
            form.style.display = form.style.display === 'none' || form.style.display === '' ? 'block' : 'none';
        });

        form.addEventListener("submit", (e) => {
            e.preventDefault();
            
            const seatsValue = document.getElementById('seats').value;
            const locationValue = document.getElementById('location').value;
            const imageFile = document.getElementById('image').files[0]; 
            
            if (parseInt(seatsValue) <= 0) {
                 alert('Seats must be a positive number.');
                 return;
            }
            if (locationValue.trim() === "") {
                 alert('Location is required.');
                 return;
            }
            if (!imageFile) {
                alert('An event image is required.');
                return;
            }

            
            const formData = new FormData(form); 
            
            fetch(`${API_BASE}/events`, { 
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }, 
                body: formData 
            })
            .then(res => {
                if (!res.ok) {
                    return res.json().then(errorData => { throw new Error(errorData.error || `HTTP Error: ${res.status}`); });
                }
                return res.json();
            })
            .then(data => {
                alert(data.message); 
                location.reload();
            })
            .catch(err => {
                alert('Event creation failed: ' + err.message);
            });
        });
    }
});