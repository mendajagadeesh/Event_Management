let slideIndex = 0;
let slideshowEvents = [];


const getSafeImageUrl = (path) => {
    if (!path || String(path).trim() === '') return 'images/logo.png';
    const str = String(path).trim();
    if (/^https?:\/\//i.test(str)) return str;
    if (str.startsWith('/')) return str.slice(1);
    if (str.startsWith('images/')) return str;
    return `images/${str}`;
};


async function updateSlideshow() {
    try {
        const response = await fetch('http://localhost:4000/api/events');
        const data = await response.json();
        const events = Array.isArray(data.events) ? data.events : data;
        
        if (events.length > 0) {
        
            slideshowEvents = events.slice(0, 4);
            
            
            const slideshowContainer = document.querySelector('.slideshow-container');
            if (slideshowContainer) {
            
                slideshowContainer.innerHTML = '';
                
                
                slideshowEvents.forEach((event, index) => {
                    const slide = document.createElement('div');
                    slide.className = 'mySlides fade';
                    
                    slide.style.display = index === 0 ? 'block' : 'none';
                    if (index === 0) slide.classList.add('active');
                    
                    slide.innerHTML = `
                        <div class="numbertext">${index + 1} / ${slideshowEvents.length}</div>
                        <img src="${getSafeImageUrl(event.image_url)}" alt="${event.title}">
                        <div class="text">${event.title}</div>
                    `;
                    slideshowContainer.appendChild(slide);
                });
                
                
                slideshowContainer.innerHTML += `
                    <button class="prev" aria-label="Previous slide" onclick="plusSlides(-1)">&#10094;</button>
                    <button class="next" aria-label="Next slide" onclick="plusSlides(1)">&#10095;</button>
                `;
                
                
                showSlides(1);
            }
        }
    } catch (error) {
        console.error('Error fetching events for slideshow:', error);
    }
};



function showSlides(n) {
    const slides = document.getElementsByClassName("mySlides");
    if (!slides.length) return;
    
    if (n > slides.length) { slideIndex = 1; }
    if (n < 1) { slideIndex = slides.length; }
    
    
    for (let i = 0; i < slides.length; i++) {
        slides[i].style.display = "none";
        slides[i].classList.remove("active");
    }
    

    slides[slideIndex - 1].style.display = "block";
    slides[slideIndex - 1].classList.add("active");
}


function plusSlides(n) {
    showSlides(slideIndex += n);
}


let slideTimer;
function autoAdvanceSlides() {
    plusSlides(1);
    clearTimeout(slideTimer);
    slideTimer = setTimeout(autoAdvanceSlides, 3000);
}

document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('user_role');
    const headers = {};
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    
    updateSlideshow().then(() => {
      
        setTimeout(autoAdvanceSlides, 3000);
    });

    const list = document.getElementById('events-list');
    if (!list) return;

    
    async function fetchEvents(search, filters = {}) {
        try {
            list.innerHTML = '<p>Loading events...</p>';
            let url = 'http://localhost:4000/api/events';
            const params = [];
            if (search && String(search).trim() !== '') {
                params.push('search=' + encodeURIComponent(String(search).trim()));
            }

            if (filters.date_from) params.push('date_from=' + encodeURIComponent(filters.date_from));
            if (filters.date_to) params.push('date_to=' + encodeURIComponent(filters.date_to));
            if (filters.min_price !== undefined && filters.min_price !== null && filters.min_price !== '') params.push('min_price=' + encodeURIComponent(filters.min_price));
            if (filters.max_price !== undefined && filters.max_price !== null && filters.max_price !== '') params.push('max_price=' + encodeURIComponent(filters.max_price));
            if (filters.location) params.push('location=' + encodeURIComponent(filters.location));
            if (filters.min_seats !== undefined && filters.min_seats !== null && filters.min_seats !== '') params.push('min_seats=' + encodeURIComponent(filters.min_seats));
            if (filters.sort) params.push('sort=' + encodeURIComponent(filters.sort));
            if (filters.page) params.push('page=' + encodeURIComponent(filters.page));
            if (filters.per_page) params.push('per_page=' + encodeURIComponent(filters.per_page));

           
            params.push('t=' + Date.now());
            if (params.length) url += '?' + params.join('&');

            const res = await fetch(url, { headers });
            const payload = await res.json();
            const events = Array.isArray(payload.events) ? payload.events : payload;

            list.innerHTML = '';
            if (!Array.isArray(events) || events.length === 0) {
                list.innerHTML = '<h2>No events found. Try a different search or clear the query.</h2>';
                return;
            }

            events.forEach(event => {
                const card = document.createElement('div');
                card.className = 'event-card';

                const locationDisplay = event.location || 'TBA';
                const priceDisplay = event.price !== undefined && event.price !== null ? `$${parseFloat(event.price).toFixed(2)}` : 'FREE';
                const imageSource = getSafeImageUrl(event.image_url);

                let adminControls = '';
                if (userRole === 'admin') {
                    const statusColor = event.status === 'approved' ? 'green' : (event.status === 'rejected' ? 'red' : 'orange');
                    const safeTitle = String(event.title || '').replace(/'/g, "\\'").replace(/\n/g, ' ');
                    adminControls = `
                        <div style="margin-top: 10px; padding: 10px; border-top: 1px solid #e0e0e0; font-size: 0.9em; text-align: center;">
                            <p>Status: <span style="font-weight: bold; color: ${statusColor};">${String(event.status || '').toUpperCase()}</span></p><br>
                            <button onclick="adminEditEvent(${event.id})" 
                                    style="background-color: #ffc107; color: black; border: none; padding: 5px 10px; margin-right: 5px; border-radius:8px;">
                                Admin Edit
                            </button>
                            <button onclick="adminDeleteEvent(${event.id}, '${safeTitle}')" 
                                    style="background-color: #dc3545; color: white; border: none; padding: 5px 10px; border-radius:8px;">
                                Admin Delete
                            </button>
                        </div>
                    `;
                }

                card.innerHTML = `
                    <img src="${imageSource}" alt="${(event.title || 'event')} poster">
                    <div>
                        <h3>${event.title || 'Untitled Event'}</h3>
                        <p><strong>Date:</strong> ${event.date || 'TBA'}</p>
                        <p><strong>Location:</strong> ${locationDisplay}</p>
                        <p><strong>Price:</strong> ${priceDisplay}</p>
                        <p>Seats Remaining: ${event.seats !== undefined ? event.seats : 'N/A'}</p>
                        ${adminControls}
                    </div>
                    <a href="booking.html?id=${event.id}">Book Now</a>
                `;
                list.appendChild(card);
            });
        } catch (err) {
            console.error('Error fetching events:', err);
            list.innerHTML = '<p>Error loading events. Try again later.</p>';
        }
    }

   
    fetchEvents();

   
    const searchInput = document.getElementById('inp');
    const searchBtn = document.getElementById('searchBtn');

    const searchBtnEl = searchBtn;
    const dateFromEl = document.getElementById('date_from');
    const dateToEl = document.getElementById('date_to');
    const minPriceEl = document.getElementById('min_price');
    const maxPriceEl = document.getElementById('max_price');
    const locationEl = document.getElementById('filter_location');
    const minSeatsEl = document.getElementById('min_seats');
    const sortEl = document.getElementById('sort_select');
    const applyBtn = document.getElementById('applyFiltersBtn');
    const clearBtn = document.getElementById('clearFiltersBtn');

    function readFilters() {
        return {
            date_from: dateFromEl?.value || undefined,
            date_to: dateToEl?.value || undefined,
            min_price: minPriceEl?.value || undefined,
            max_price: maxPriceEl?.value || undefined,
            location: locationEl?.value || undefined,
            min_seats: minSeatsEl?.value || undefined,
            sort: sortEl?.value || undefined,
            page: 1,
            per_page: 50
        };
    }

    if (searchBtnEl && searchInput) {
        searchBtnEl.addEventListener('click', () => {
            fetchEvents(searchInput.value, readFilters());
        });

        
        searchInput.addEventListener('keyup', (e) => {
            if (e.key === 'Enter') {
                fetchEvents(searchInput.value, readFilters());
            }
          
            if (e.key === 'Escape') {
                searchInput.value = '';
                
                fetchEvents('', readFilters());
            }
        });
    }

    if (applyBtn) {
        applyBtn.addEventListener('click', () => {
            fetchEvents(searchInput?.value || '', readFilters());
        });
    }

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            if (dateFromEl) dateFromEl.value = '';
            if (dateToEl) dateToEl.value = '';
            if (minPriceEl) minPriceEl.value = '';
            if (maxPriceEl) maxPriceEl.value = '';
            if (locationEl) locationEl.value = '';
            if (minSeatsEl) minSeatsEl.value = '';
            if (sortEl) sortEl.value = 'date_asc';
            fetchEvents(searchInput?.value || '', readFilters());
        });
    }

    

    window.adminEditEvent = (id) => {
        const token = localStorage.getItem('token');
        const newTitle = prompt("Enter new Event Title:");
        if (!newTitle) return; 

        const newPriceInput = prompt(`Enter new Ticket Price (e.g., 49.99 for Event ID ${id}):`);
        if (newPriceInput === null || newPriceInput.trim() === '') return; 
        const newPrice = parseFloat(newPriceInput);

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
                alert('Event updated successfully: ' + (data.message || 'OK'));
                location.reload(); 
            }
        })
        .catch(err => alert('Network error during update: ' + (err.message || err)));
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
        .catch(err => alert('Network error during deletion: ' + (err.message || err)));
    };

    
});