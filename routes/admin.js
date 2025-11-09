const express = require('express');
const { authenticateToken, authorizeRole } = require('../auth');
function notifyOrganizer(organizerId, eventTitle, status) {
    console.log("--- ORGANIZER NOTIFICATION SIMULATION ---");
    console.log(`To Organizer ID: ${organizerId}`);
    console.log(`Message: Your event '${eventTitle}' was ${status.toUpperCase()} by the administrator.`);
    console.log("-----------------------------------------");
}

module.exports = (db) => {
    const router = express.Router();
  

    router.use(authenticateToken, authorizeRole('admin'));

    
    router.get('/users', async (req, res) => {
        try {
            const [users] = await db.query('SELECT id, name, email, role FROM Users ORDER BY id ASC');
            res.json(users);
        } catch (err) {
            console.error('Admin Fetch Users Error:', err.message);
            res.status(500).json({ error: 'Failed to fetch users.' });
        }
    });

    
    router.delete('/users/:id', async (req, res) => {
        const userId = req.params.id;
        try {
            const [result] = await db.query('DELETE FROM Users WHERE id = ?', [userId]);
            if (result.affectedRows === 0) return res.status(404).json({ error: 'User not found.' });
            res.json({ message: `User ID ${userId} deleted successfully.` });
        } catch (err) {
            console.error('Admin Delete User Error:', err.message);
            res.status(500).json({ error: 'Failed to delete user.' });
        }
    });

   
    router.get('/events', async (req, res) => {
        try {
            const [events] = await db.query(
                `SELECT * FROM Events WHERE status != 'approved' ORDER BY date DESC`
            );
            res.json(events);
        } catch (err) {
            console.error('Admin Fetch Events Error:', err.message);
            res.status(500).json({ error: 'Failed to fetch events.' });
        }
    });

    
    router.post('/events', async (req, res) => {
        try {
            const { title, description, date, location, seats, price = 0, image_url, organizer_id } = req.body;
            const organizerId = organizer_id || req.user.id;

            if (!title || !date || !seats || seats <= 0) {
                return res.status(400).json({ error: 'Title, date, and valid seats are required.' });
            }

            const [result] = await db.query(
                `INSERT INTO Events (title, description, date, location, seats, price, image_url, organizer_id, status)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'approved')`,
                [title, description, date, location, seats, price, image_url, organizerId]
            );

            res.status(201).json({
                message: `Admin created and approved event: ${title}`,
                eventId: result.insertId
            });
        } catch (err) {
            console.error('Admin Create Event Error:', err.message);
            res.status(500).json({ error: 'Failed to create event.' });
        }
    });

  
    router.put('/events/:id', async (req, res) => {
        const eventId = req.params.id;
        const updates = req.body;

  
        const allowed = ['title', 'description', 'date', 'location', 'seats', 'price', 'status', 'image_url', 'organizer_id'];
        const fields = [];
        const values = [];

        for (const key of Object.keys(updates)) {
            if (allowed.includes(key)) {
                fields.push(`${key} = ?`);
                values.push(updates[key]);
            }
        }

        if (fields.length === 0) {
            return res.status(400).json({ error: 'No valid fields provided for update.' });
        }

        values.push(eventId);

        try {
            const [result] = await db.query(`UPDATE Events SET ${fields.join(', ')} WHERE id = ?`, values);
            if (result.affectedRows === 0) {
                return res.status(404).json({ error: 'Event not found or no changes made.' });
            }

            res.json({ message: `Event ID ${eventId} updated successfully by Admin.` });
        } catch (err) {
            console.error('Admin Update Event Error:', err.message);
            res.status(500).json({ error: 'Failed to update event.' });
        }
    });


    router.delete('/events/:id', async (req, res) => {
        const eventId = req.params.id;
        try {
            
            await db.query('DELETE FROM Bookings WHERE event_id = ?', [eventId]);
            const [result] = await db.query('DELETE FROM Events WHERE id = ?', [eventId]);

            if (result.affectedRows === 0) return res.status(404).json({ error: 'Event not found.' });

            res.json({ message: `Event ID ${eventId} and associated bookings deleted successfully.` });
        } catch (err) {
            console.error('Admin Delete Event Error:', err.message);
            res.status(500).json({ error: 'Failed to delete event.' });
        }
    });

    
    router.put('/events/:id/status', async (req, res) => {
        const eventId = req.params.id;
        const { status } = req.body;
        const validStatuses = ['approved', 'rejected', 'pending'];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({ error: 'Invalid status provided.' });
        }

        try {
            const [rows] = await db.query('SELECT title, organizer_id FROM Events WHERE id = ?', [eventId]);
            if (rows.length === 0) return res.status(404).json({ error: 'Event not found.' });

            await db.query('UPDATE Events SET status = ? WHERE id = ?', [status, eventId]);

            notifyOrganizer(rows[0].organizer_id, rows[0].title, status);
            res.json({ message: `Event status updated to ${status}.` });
        } catch (err) {
            console.error('Admin Update Event Status Error:', err.message);
            res.status(500).json({ error: 'Failed to update event status.' });
        }
    });

    
    router.get('/bookings', async (req, res) => {
        try {
            const [bookings] = await db.query(`
                SELECT 
                    B.id, B.ticket_id, B.booked_quantity,
                    U.name AS user_name, U.email AS user_email,
                    E.title AS event_title, E.date AS event_date
                FROM Bookings B
                JOIN Users U ON B.user_id = U.id
                JOIN Events E ON B.event_id = E.id
                ORDER BY B.id DESC
            `);
            res.json(bookings);
        } catch (err) {
            console.error('Admin Fetch Bookings Error:', err.message);
            res.status(500).json({ error: 'Failed to fetch bookings.' });
        }
    });

    
    router.delete('/bookings/:id', async (req, res) => {
        const bookingId = req.params.id;
        try {
            const [rows] = await db.query('SELECT event_id, booked_quantity FROM Bookings WHERE id = ?', [bookingId]);
            if (rows.length === 0) return res.status(404).json({ error: 'Booking not found.' });

            const { event_id, booked_quantity } = rows[0];

            await db.beginTransaction();
            await db.query('UPDATE Events SET seats = seats + ? WHERE id = ?', [booked_quantity, event_id]);
            await db.query('DELETE FROM Bookings WHERE id = ?', [bookingId]);
            await db.commit();

            res.json({ message: `Booking ID ${bookingId} deleted. Restored ${booked_quantity} seats.` });
        } catch (err) {
            console.error('Admin Delete Booking Error:', err.message);
            try { await db.rollback(); } catch {}
            res.status(500).json({ error: 'Failed to delete booking.' });
        }
    });

    return router;
};
