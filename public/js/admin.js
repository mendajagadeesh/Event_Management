document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('user_role');

    if (!token || userRole !== 'admin') {
        alert('Admin access required.');
        window.location.href = 'login.html';
        return;
    }

    const headers = { 'Authorization': `Bearer ${token}` };

    const fetchData = (url, listId, title, formatter) => {
        fetch(url, { headers })
        .then(res => {
            if (res.status === 403 || res.status === 401) throw new Error('Access Denied. Invalid token or insufficient role.');
            return res.json();
        })
        .then(data => {
            const list = document.getElementById(listId);
            list.innerHTML = `<h3>${title}</h3>`;
            
            if (Array.isArray(data) && data.length > 0) {
                data.forEach(item => {
                    list.innerHTML += formatter(item);
                });
            } else {
                 list.innerHTML += '<p>No records found in the system.</p>';
            }
        })
        .catch(err => {
             document.getElementById(listId).innerHTML = `<h3>${title}</h3><p style="color: red;">Error fetching data: ${err.message}</p>`;
        });
    };
    

    const formatUser = (user) => 
        `<p id="manages-user">ID: ${user.id}, Name: ${user.name}, Email: ${user.email}, Role: <b>${user.role.toUpperCase()}</b>
         <button onclick="deleteItem(${user.id}, 'user')" style="background-color: #dc3545; color: white; border: none; padding: 5px 10px; margin-left: 10px;border-radius:5px;">Delete User</button>
         </p>`;
    
    const formatEvent = (event) => {
        const priceDisplay = event.price !== undefined ? `$${parseFloat(event.price).toFixed(2)}` : 'N/A';
        const statusClass = event.status === 'approved' ? 'green' : (event.status === 'rejected' ? 'red' : 'orange');
        
        return `
            <p id="manages-event">
                Event Title:<b>${event.title} </b><br>
                ID: <b>${event.id}</b><br>
                Seats:<b> ${event.seats}</b><br>
                Price: <b>${priceDisplay}</b>
                <br>
                Status: <span style="font-weight: bold; color: ${statusClass};">${event.status.toUpperCase()}</span>&nbsp&nbsp
                <button onclick="updateStatus(${event.id}, 'approved')"style="background-color: #35dc6aff; color: white; border: none; padding: 5px 10px; margin-left: 10px; border-radius:5px;">Approve</button>&nbsp&nbsp
                <button onclick="updateStatus(${event.id}, 'rejected')"style="background-color: #246bc1ff; color: white; border: none; padding: 5px 10px; margin-left: 10px; border-radius:5px;">Reject</button>&nbsp&nbsp
                
                <button onclick="deleteItem(${event.id}, 'event')" style="background-color: #dc3545; color: white; border: none; padding: 5px 10px; margin-left: 10px; border-radius:5px;">Delete Event</button>
                <button onclick="editEvent(${event.id})" style="background-color: #ffc107; color: black; border: none; padding: 5px 10px; margin-left: 10px; border-radius:5px;">Edit Details</button>

            </p>
        `;
    };
    
    
    const formatBooking = (booking) => 
        `<p id="manages-booking">Booking ID: ${booking.id}, Ticket: ${booking.ticket_id}, Event ID: ${booking.event_id}, Qty: ${booking.booked_quantity}
        <button onclick="deleteItem(${booking.id}, 'booking')" style="background-color: #dc3545; color: white; border: none; padding: 5px 10px; margin-left: 10px;border-radius:5px;">Delete Booking</button>
        </p>`;

    fetchData('http://localhost:4000/api/admin/users', 'users-list', 'Manage Users', formatUser);
    fetchData('http://localhost:4000/api/admin/events', 'events-list', 'Manage Events (Pending/Rejected)', formatEvent);
    fetchData('http://localhost:4000/api/admin/bookings', 'bookings-list', 'View All Bookings', formatBooking);


    window.deleteItem = (id, type) => {
        const typeDisplay = type.charAt(0).toUpperCase() + type.slice(1);
        const confirmMsg = `Are you sure you want to permanently delete this ${type} (ID: ${id})?`;
        if (!confirm(confirmMsg)) return;

        
        const endpointPath = type === 'booking' ? 'bookings' : `${type}s`; 

        fetch(`http://localhost:4000/api/admin/${endpointPath}/${id}`, { 
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        })
        .then(async res => {
            if (!res.ok) {
                
                const text = await res.text();
                try {
                   
                    const jsonError = JSON.parse(text);
                    throw new Error(jsonError.error || jsonError.message || `Server Error: ${res.status}`);
                } catch {
                    
                    throw new Error(`Server returned HTML response. Check URL and authorization.`);
                }
            }
            return res.json(); 
        })
        .then(data => {
            if (data.error) {
                alert(`${typeDisplay} Deletion failed: ${data.error}`);
            } else {
                alert(`${typeDisplay} deleted successfully. ${data.message || ''}`);
                location.reload(); 
            }
        })
        .catch(err => alert(`Network error during ${type} deletion: ${err.message}`));
    };
    
    window.updateStatus = (id, status) => {
        if (!confirm(`Are you sure you want to change event ${id} status to ${status}?`)) return;

        fetch(`http://localhost:4000/api/admin/events/${id}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ status })
        })
        .then(res => res.json())
        .then(data => {
            if (data.error) {
                alert('Error updating status: ' + data.error);
            } else {
                location.reload(); 
            }
        })
        .catch(err => alert('Network error or server unreachable.'));
    };

    window.editEvent = (id) => {
        alert(`Admin: Preparing to edit all details for Event ID ${id}.\n(This would call the PUT /api/admin/events/${id} endpoint.)`);
    };
});