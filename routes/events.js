const express = require('express');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const { authenticateToken, authorizeRole } = require('../auth');

module.exports = (db, upload) => {
    const router = express.Router();

   
    router.get('/', async (req, res) => {
        const search = req.query.search ? `%${req.query.search}%` : null;
        let query = 'SELECT * FROM Events WHERE status = "approved"';
        const params = [];

      
        if (search) {
            query += ' AND (title LIKE ? OR description LIKE ? OR location LIKE ?)';
            params.push(search, search, search);
        }

        query += ' ORDER BY date ASC';
        const token = req.header('Authorization')?.split(' ')[1];

       
        if (token) {
            try {
                const SECRET_KEY = process.env.JWT_SECRET || 'secretkey';
                const user = jwt.verify(token, SECRET_KEY);
                if (user.role === 'admin') {
                    query = search
                        ? 'SELECT * FROM Events WHERE (title LIKE ? OR description LIKE ? OR location LIKE ?) ORDER BY date ASC'
                        : 'SELECT * FROM Events ORDER BY date ASC';
                }
            } catch (err) {
                
            }
        }

        try {
            const [events] = await db.query(query, params);
            res.json(events);
        } catch (err) {
            console.error('Error fetching events:', err.message);
            res.status(500).json({ error: 'Database error while fetching events.' });
        }
    });

   
    

    
    router.get('/:id', async (req, res) => {
        const eventId = req.params.id;
        try {
            const [rows] = await db.query('SELECT * FROM Events WHERE id = ? AND status = "approved"', [eventId]);
            if (rows.length === 0) {
                return res.status(404).json({ error: 'Event not found or not yet approved.' });
            }
            res.json(rows[0]);
        } catch (err) {
            console.error('Error fetching event by ID:', err.message);
            res.status(500).json({ error: 'Database error while fetching event details.' });
        }
    });

   
    router.post(
        '/',
        authenticateToken,
        authorizeRole('organizer'),
        upload.single('image'),
        async (req, res) => {
            const { title, description, date, location, seats, price = 0 } = req.body;
            const image_url = req.file ? `images/${req.file.filename}` : null;
            const eventStatus = 'pending';

           
            if (!title || !date || !location || !seats || seats <= 0 || !image_url) {
                if (req.file) {
                    fs.unlink(req.file.path, err => {
                        if (err) console.error('Failed to delete orphaned file:', err);
                    });
                }
                return res.status(400).json({ error: 'Title, date, location, valid seats, and an image are required.' });
            }

            try {
                await db.query(
                    `INSERT INTO Events (title, description, date, location, seats, organizer_id, status, price, image_url)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [title, description, date, location, parseInt(seats), req.user.id, eventStatus, parseFloat(price), image_url]
                );

                res.json({
                    message: 'Event created successfully and has been sent for Admin approval.',
                    image_url: image_url
                });
            } catch (err) {
                console.error('Event Creation DB Error:', err.message);
                res.status(500).json({ error: 'Error saving event to the database.' });
            }
        }
    );

    
    router.get('/my-events', authenticateToken, authorizeRole('organizer'), async (req, res) => {
        try {
            const [events] = await db.query('SELECT * FROM Events WHERE organizer_id = ? ORDER BY date ASC', [req.user.id]);
            res.json(events);
        } catch (err) {
            console.error('Error fetching organizer events:', err.message);
            res.status(500).json({ error: 'Error retrieving your events from the database.' });
        }
    });

    return router;
};
