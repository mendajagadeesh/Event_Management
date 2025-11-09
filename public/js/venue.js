const getSafeImageUrl = path => {
    if (!path || path.trim() === '') return 'images/default.png';
    if (path.startsWith('images/')) return path;
    return `images/${path}`;
};

const debounce = (func, wait) => {
    let timeout;
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func(...args), wait);
    };
};

const filterEventsByQuery = (events, query) => {
    const searchTerms = query.toLowerCase().split(' ').filter(term => term.length > 0);
    if (searchTerms.length === 0) return events;
    return events.filter(event => {
        const searchString = `${event.title} ${event.description} ${event.location}`.toLowerCase();
        return searchTerms.every(term => searchString.includes(term));
    });
};

document.addEventListener("DOMContentLoaded", function () {
    let events = [];
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('user_role');
    const headers = token ? { 'Authorization': `Bearer ${token}` } : {};

    const searchInput = document.getElementById('inp');
    const searchButton = document.getElementById('search-btn');

    const performSearch = debounce(() => {
        if (!events.length) return;
        const searchQuery = searchInput.value.trim();
        const filteredEvents = searchQuery ? filterEventsByQuery(events, searchQuery) : events;
        populateEvents(filteredEvents);
    }, 300);

    
    searchButton.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            performSearch();
        }
    });

    const url = 'http://localhost:4000/api/events?t=' + Date.now();

    fetch(url, { headers })
        .then(res => res.json())
        .then(data => {
            events = data;
            populateEvents(events);
        })
        .catch(err => console.error('Error fetching events:', err));

    function populateEvents(eventList) {
        const list = document.getElementById('events-list'); 
        if (!list) return;

        list.innerHTML = '';
        if (eventList.length === 0) {
            list.innerHTML = '<p>No events match the current filter.</p>';
            return;
        }
        
        eventList.forEach(event => {
            const card = document.createElement('div');
            card.className = 'event-card';
            
            const priceDisplay = event.price !== undefined ? `$${parseFloat(event.price).toFixed(2)}` : 'FREE';
            
           
            const imageSource = getSafeImageUrl(event.image_url);

            let adminControls = '';
            if (userRole === 'admin') {
                const statusColor = event.status === 'approved' ? 'green' : (event.status === 'rejected' ? 'red' : 'orange');
                adminControls = `
                    <div style="margin-top: 10px; padding: 10px; border-top: 1px solid #e0e0e0; font-size: 0.9em; text-align: center;">
                        <p>Status: <span style="font-weight: bold; color: ${statusColor};">${event.status.toUpperCase()}</span></p><br>
                        <button onclick="adminEditEvent(${event.id})" 
                                style="background-color: #ffc107; color: black; border: none; padding: 5px 10px; margin-right: 5px; border-radius:8px;">
                            Admin Edit
                        </button>
                        <button onclick="adminDeleteEvent(${event.id}, '${event.title.replace(/'/g, "\\'")}')" 
                                style="background-color: #dc3545; color: white; border: none; padding: 5px 10px; border-radius:8px;">
                            Admin Delete
                        </button>
                    </div>
                `;
            }

            card.innerHTML = `
                <img src="${imageSource}" alt="${event.title} poster">
                <div class="events-detail">
                    <h2>${event.title}</h2>
                    <h3>${event.description}</h3>
                    <p>Date: ${event.date} <br> Seats: ${event.seats} <br> Price: ${priceDisplay}</p>
                    ${adminControls} 
                </div>
                <a href="booking.html?id=${event.id}">Book Now</a>
            `;
            list.appendChild(card);
        });
    }
    
   

    window.adminEditEvent = (id) => {
        const token = localStorage.getItem('token');
        const newTitle = prompt("Enter new Event Title:");
        if (!newTitle) return; 

        const newPriceInput = prompt(`Enter new Ticket Price (e.g., 49.99 for Event ID ${id}):`);
        const newPrice = parseFloat(newPriceInput);

        if (newPriceInput === null || newPriceInput.trim() === '') return; 
        if (isNaN(newPrice) || newPrice < 0) {
            alert("Invalid price entered. Update cancelled.");
            return;
        }

        if (!confirm(`Confirm update for Event ID ${id}:\nTitle: "${newTitle}"\nPrice: $${newPrice.toFixed(2)}`)) {
            return; 
        }

        fetch(`http://localhost:4000/api/admin/events/${id}`, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json', 
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify({ title: newTitle, price: newPrice, status: 'approved' })
        })
        .then(res => res.json())
        .then(data => {
            if (data.error) {
                alert('Update failed: ' + data.error);
            } else {
                alert('Event updated successfully: ' + data.message);
                location.reload(); 
            }
        })
        .catch(err => alert('Network error during update: ' + err.message));
    };

    window.adminDeleteEvent = (id, title) => {
        const token = localStorage.getItem('token');
        if (!confirm(`ADMIN WARNING: Delete event "${title}" (ID: ${id}) permanently? This action affects all data.`)) return;

        fetch(`http://localhost:4000/api/admin/events/${id}`, { 
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        })
        .then(res => res.json())
        .then(data => {
            if (data.error) {
                alert('Deletion failed: ' + data.error);
            } else {
                alert(`Event "${title}" deleted successfully. Refreshing list.`);
                location.reload(); 
            }
        })
        .catch(err => alert('Network error during deletion: ' + err.message));
    };



    const filterButtons = document.querySelectorAll('.event-filter button');
    filterButtons.forEach(button => {
        button.addEventListener("click", function () {
            const category = button.getAttribute("data-category");
            let filtered = events.slice();
            const todayISO = new Date().toISOString().split('T')[0];

            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const cat = (category || '').toLowerCase();

            const today = new Date();
            const tomorrow = new Date(today);
            tomorrow.setDate(today.getDate() + 1);
            const tomorrowISO = tomorrow.toISOString().split('T')[0];

            if (cat === "all") {
              
            } else if (cat === "free") {
                filtered = filtered.filter(e => (e.price === null || e.price === undefined) || Number(e.price) <= 0);
            } else if (cat === "low") {
               
                filtered.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
            } else if (cat === "high") {
                
                filtered.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
            } else if (cat === "discounted") {
            
                filtered = filtered.filter(e => {
                    const desc = (e.description || '').toLowerCase();
                    if (desc.includes('discount') || desc.includes('sale') || desc.includes('offer')) return true;
                    const p = Number(e.price);
                    return !isNaN(p) && p > 0 && p < 20;
                });
            } else {
               
                const lowerCategory = cat.replace(/s$/,'');
                filtered = filtered.filter(e => {
                    const title = (e.title || '').toLowerCase();
                    const desc = (e.description || '').toLowerCase();
                    return title.includes(cat) || desc.includes(cat) || title.includes(lowerCategory) || desc.includes(lowerCategory);
                });
                
                if (filtered.length === 0 && cat) {
                    filtered = events.filter(e => {
                        const title = (e.title || '').toLowerCase();
                        const desc = (e.description || '').toLowerCase();
                        return title.includes(cat) || desc.includes(cat);
                    });
                }
            }

            populateEvents(filtered);
        });
    });
});