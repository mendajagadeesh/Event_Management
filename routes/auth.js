const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

module.exports = (db) => {
    const router = express.Router();
    const { authenticateToken } = require('../auth');

  
    const SECRET_KEY = process.env.JWT_SECRET || 'secretkey';

  
    router.post('/register', async (req, res) => {
        try {
            const { name, email, password, role = 'user' } = req.body;

            if (!name || !email || !password) {
                return res.status(400).json({ error: 'Name, email, and password are required.' });
            }

            if (password.length < 6) {
                return res.status(400).json({ error: 'Password must be at least 6 characters.' });
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            await db.query(
                `INSERT INTO Users (name, email, password, role) VALUES (?, ?, ?, ?)`,
                [name, email, hashedPassword, role]
            );

            res.json({ message: 'User registered successfully.' });

        } catch (err) {
            console.error('Registration Error:', err.message);

            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ error: 'Email already registered.' });
            }

            res.status(500).json({ error: 'Database error during registration.' });
        }
    });

    router.post('/login', async (req, res) => {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(400).json({ error: 'Email and password are required.' });
            }

            const [rows] = await db.query(`SELECT * FROM Users WHERE email = ?`, [email]);
            if (rows.length === 0) {
                return res.status(401).json({ error: 'Invalid credentials.' });
            }

            const user = rows[0];
            const isMatch = await bcrypt.compare(password, user.password);

            if (!isMatch) {
                return res.status(401).json({ error: 'Invalid credentials.' });
            }

            const token = jwt.sign(
                { id: user.id, role: user.role },
                SECRET_KEY,
                { expiresIn: '1d' }
            );

            res.json({
                token,
                role: user.role,
                user_id: user.id
            });

        } catch (err) {
            console.error('Login Error:', err.message);
            res.status(500).json({ error: 'Database error during login.' });
        }
    });

    router.post('/guest', async (req, res) => {
        try {

            const { email, password, name } = req.body || {};

            if (email && password) {
              
                const [rows] = await db.query(`SELECT * FROM Users WHERE email = ?`, [email]);
                if (rows.length > 0) {
                    const user = rows[0];
                    const isMatch = await bcrypt.compare(password, user.password);
                    if (!isMatch) {
                        return res.status(401).json({ error: 'Invalid credentials for provided email.' });
                    }

                    const token = jwt.sign({ id: user.id, role: user.role }, SECRET_KEY, { expiresIn: '1d' });
                    return res.json({ token, role: user.role, user_id: user.id });
                }

  
                if (password.length < 6) {
                    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
                }

                const hashedPassword = await bcrypt.hash(password, 10);
                const guestName = name || 'Guest User';

                try {
                    const [result] = await db.query(
                        `INSERT INTO Users (name, email, password, role) VALUES (?, ?, ?, ?)`,
                        [guestName, email, hashedPassword, 'user']
                    );
                    const guestId = result.insertId;
                    const token = jwt.sign({ id: guestId, role: 'user' }, SECRET_KEY, { expiresIn: '1d' });
                    return res.json({ token, role: 'user', user_id: guestId });
                } catch (insertErr) {
                    console.error('Guest Create Error:', insertErr.message);
                    if (insertErr.code === 'ER_DUP_ENTRY') {
                        return res.status(400).json({ error: 'Email already registered.' });
                    }
                    return res.status(500).json({ error: 'Failed to create guest user.' });
                }
            }

            const unique = Date.now() + '_' + Math.floor(Math.random() * 1e6);
            const guestEmail = `guest_${unique}@guest.local`;
            const guestName = 'Guest User';
            const randomPass = Math.random().toString(36).slice(2, 12);
            const hashedPassword = await bcrypt.hash(randomPass, 10);

            const [result] = await db.query(
                `INSERT INTO Users (name, email, password, role) VALUES (?, ?, ?, ?)`,
                [guestName, guestEmail, hashedPassword, 'user']
            );

            const guestId = result.insertId;

            const token = jwt.sign(
                { id: guestId, role: 'user' },
                SECRET_KEY,
                { expiresIn: '1d' }
            );

            res.json({ token, role: 'user', user_id: guestId });
        } catch (err) {
            console.error('Guest Login Error:', err.message);
            res.status(500).json({ error: 'Failed to create guest session.' });
        }
    });

    router.put('/convert', authenticateToken, async (req, res) => {
        try {
            const { name, email, password, role = 'user' } = req.body;

            if (!name || !email || !password) {
                return res.status(400).json({ error: 'Name, email and password are required to convert guest.' });
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            await db.query(
                `UPDATE Users SET name = ?, email = ?, password = ?, role = ? WHERE id = ?`,
                [name, email, hashedPassword, role, req.user.id]
            );

           
            const token = jwt.sign({ id: req.user.id, role }, SECRET_KEY, { expiresIn: '1d' });

            res.json({ token, role, user_id: req.user.id });
        } catch (err) {
            console.error('Guest Convert Error:', err.message);
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ error: 'The provided email is already registered.' });
            }
            res.status(500).json({ error: 'Failed to convert guest account.' });
        }
    });

    return router;
};
