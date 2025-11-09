const express = require('express');
const { authenticateToken } = require('../auth');
const { sendBookingConfirmation } = require('../email_sender');

module.exports = (db) => {
    const router = express.Router();

   
    router.post('/', authenticateToken, async (req, res) => {
        try {
            const { event_id } = req.body;
            let { quantity = 1 } = req.body;

            quantity = parseInt(quantity);
            if (isNaN(quantity) || quantity <= 0) {
                return res.status(400).json({ error: 'Invalid ticket quantity requested.' });
            }

           
            const [rows] = await db.query(
                `
                SELECT 
                    E.seats, E.title AS event_title, U.email AS user_email
                FROM Events E
                JOIN Users U ON U.id = ?
                WHERE E.id = ? AND E.status = 'approved'
                `,
                [req.user.id, event_id]
            );

            if (rows.length === 0) {
                return res.status(404).json({ error: 'Event not found or not approved.' });
            }

            const eventData = rows[0];
            if (eventData.seats < quantity) {
                return res.status(400).json({ error: `Not enough seats available. Only ${eventData.seats} seats remain.` });
            }

            const ticket_id = 'TICKET-' + Date.now().toString(36).toUpperCase();

            
            await db.beginTransaction();

            await db.query(
                `INSERT INTO Bookings (user_id, event_id, ticket_id, booked_quantity)
                 VALUES (?, ?, ?, ?)`,
                [req.user.id, event_id, ticket_id, quantity]
            );

            await db.query(`UPDATE Events SET seats = seats - ? WHERE id = ?`, [quantity, event_id]);

            await db.commit();

           
            await sendBookingConfirmation(db, eventData.user_email, eventData.event_title, ticket_id, quantity);

            console.log(` Booking confirmed for ${eventData.user_email}, Ticket: ${ticket_id}`);

            res.json({
                ticket_id,
                booked_quantity: quantity,
                message: 'Booking confirmed.'
            });

        } catch (err) {
            console.error('Booking Error:', err.message);

            try {
                await db.rollback();
            } catch (rollbackErr) {
                console.error('Transaction rollback failed:', rollbackErr.message);
            }

            res.status(500).json({ error: 'Failed to process booking.' });
        }
    });


    router.get('/my-bookings', authenticateToken, async (req, res) => {
        try {
            const [bookings] = await db.query(
                `
                SELECT 
                    B.id,
                    B.ticket_id,
                    B.booked_quantity,
                    E.title AS event_title,
                    E.date AS event_date,
                    E.image_url AS event_image_url
                FROM Bookings B
                JOIN Events E ON B.event_id = E.id
                WHERE B.user_id = ?
                ORDER BY B.id DESC
                LIMIT 5
                `,
                [req.user.id]
            );

            res.json(bookings);
        } catch (err) {
            console.error('Fetch My-Bookings Error:', err.message);
            res.status(500).json({ error: 'Failed to fetch bookings.' });
        }
    });

    return router;
};
