document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem('token');
    const urlParams = new URLSearchParams(window.location.search);
    const eventId = urlParams.get('id');

    const API_BASE = 'http://localhost:4000/api'; 

    const standardPass = document.getElementById('standard-pass');
    const vipPass = document.getElementById('vip-pass');
    const totalQuantityDisplay = document.getElementById('total-quantity');
    const subtotalDisplay = document.getElementById('subtotal');
    const proceedBtn = document.getElementById('proceed-btn');

    if (!eventId) {
        document.getElementById('event-name').textContent = '— NO EVENT SELECTED —';
        document.getElementById('booking-confirmation').innerHTML = `
            <h3 style="color: red;">Error: No Event Specified in URL</h3>
            <p>Please return to the <a href="venue.html">Events Page</a> and select an event to book tickets.</p>
        `;
        if (proceedBtn) proceedBtn.disabled = true;
        return; 
    }
    
    let eventPrice = 50; 
    let seatsBefore = null; 

    fetch(`${API_BASE}/events/${eventId}`) 
        .then(res => {
            if (!res.ok) throw new Error('Event data fetch failed');
            return res.json();
        })
        .then(event => {
            if (event) {
                document.getElementById('event-name').textContent = event.title;
                
                const descEl = document.getElementById('event-description');
                if (descEl) descEl.textContent = event.description || 'No description provided for this event.';

                const availEl = document.getElementById('available-seats');
                if (availEl) {
                    availEl.textContent = (event.seats !== undefined && event.seats !== null) ? String(event.seats) : 'N/A';
                    seatsBefore = parseInt(event.seats) || 0;
                }

            
                const dateInput = document.getElementById('event-date');
                if (dateInput && event.date) dateInput.value = event.date;

                
                const locationSelect = document.getElementById('location');
                if (locationSelect && event.location) {
                    for (const opt of locationSelect.options) {
                        if (opt.value.toLowerCase() === String(event.location).toLowerCase() || opt.textContent.toLowerCase() === String(event.location).toLowerCase()) {
                            opt.selected = true; break;
                        }
                    }
                }
                eventPrice = parseFloat(event.price) > 0 ? parseFloat(event.price) : 50; 
                
                document.getElementById('standard-pass-label').textContent = `Standard Pass ($${eventPrice.toFixed(2)}):`;
                document.getElementById('vip-pass-label').textContent = `VIP Pass ($${(eventPrice * 2).toFixed(2)}):`;
                
                updateTotal();
            }
        })
        .catch(err => {
            console.error('Error fetching event details:', err);
            document.getElementById('event-name').textContent = 'Error loading event details.';
            if (proceedBtn) proceedBtn.disabled = true;
        });

    function updateTotal() {
        const standardQty = parseInt(standardPass.value) || 0;
        const vipQty = parseInt(vipPass.value) || 0;
        
        const qty = standardQty + vipQty;
        const total = (standardQty * eventPrice) + (vipQty * (eventPrice * 2)); 
        
        totalQuantityDisplay.textContent = qty;
        subtotalDisplay.textContent = total.toFixed(2);
    }
    standardPass.addEventListener('input', updateTotal);
    vipPass.addEventListener('input', updateTotal);


    if (proceedBtn) {
        proceedBtn.addEventListener('click', () => {
            if (!token) {
                alert('Please log in to book.');
                window.location.href = 'login.html';
                return;
            }

            const requestedSeats = parseInt(totalQuantityDisplay.textContent);

            if (requestedSeats <= 0) {
                alert('Please select at least one ticket.');
                return;
            }
            if (seatsBefore !== null && requestedSeats > seatsBefore) {
                alert(`Not enough seats available. Only ${seatsBefore} remaining.`);
                return;
            }
            fetch(`${API_BASE}/bookings`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ event_id: eventId, quantity: requestedSeats }) 
            })
            .then(res => res.json())
            .then(data => {
                if (data.ticket_id) {
                    
                    let seatHtml = '';
                    if (seatsBefore !== null) {
                        const start = Math.max(1, seatsBefore - data.booked_quantity + 1);
                        const end = seatsBefore;
                        const numbers = [];
                        for (let s = start; s <= end; s++) numbers.push(s);
                        seatHtml = numbers.join(', ');
                    }

                    const confirmationEl = document.getElementById('booking-confirmation');
                    if (confirmationEl) {
                        confirmationEl.innerHTML = `
                            <div style="padding:16px;border-radius:8px;background:linear-gradient(135deg,#e6fffa,#f0fdf4);border:1px solid #d1fae5;box-shadow:var(--shadow-sm);">
                                <h3 style="margin:0 0 8px 0;color:#065f46;">Booking Confirmed!</h3>
                                <p style="margin:0 0 6px 0;">Booked <strong>${data.booked_quantity}</strong> tickets. <strong>Ticket ID:</strong> ${data.ticket_id}.</p>
                                <p style="margin:0 0 6px 0;">Assigned Seat Nos: <strong id="confirmed-seats">${seatHtml || 'Assigned at venue'}</strong></p>
                                <p style="margin:0; color:#065f46;">Redirecting to your Dashboard in 2 seconds...</p>
                            </div>
                        `;
                    }

                    
                    if (typeof seatsBefore === 'number' && !isNaN(seatsBefore)) {
                        const newSeats = Math.max(0, seatsBefore - data.booked_quantity);
                        const availEl = document.getElementById('available-seats');
                        if (availEl) availEl.textContent = String(newSeats);
                    }

                    setTimeout(() => {
                        window.location.replace('dashboard.html'); 
                    }, 2000);
                    
                } else {
                    alert('Booking failed: ' + (data.error || 'Unknown server error.'));
                }
            })
            .catch(err => alert('Network error during booking: ' + err.message));
        });
    }
});