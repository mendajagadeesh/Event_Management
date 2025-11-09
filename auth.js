const jwt = require('jsonwebtoken');

const SECRET_KEY = process.env.JWT_SECRET || 'secretkey';

function authenticateToken(req, res, next) {
    const authHeader = req.header('Authorization');
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) {
            console.error('JWT verification failed:', err.message);
            return res.status(403).json({ error: 'Invalid or expired token.' });
        }
        req.user = user;
        next();
    });
}


function authorizeRole(role) {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ error: 'User authentication required.' });
        }

    
        if (req.user.role !== role && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Forbidden. Insufficient permissions.' });
        }

        next();
    };
}

module.exports = { authenticateToken, authorizeRole };
