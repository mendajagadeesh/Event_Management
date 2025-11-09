const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = path.join(__dirname, 'public', 'images');
        fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = path.extname(file.originalname);
        cb(null, 'event-' + uniqueSuffix + ext);
    }
});
const upload = multer({ storage });
async function startServer() {
    try {
    
        const db = await mysql.createConnection({
            host: 'localhost',
            user: 'root',             
            password: 'root',          
            database: 'Event_Management',
            multipleStatements: true
        });

        console.log(' Connected to MySQL successfully!');

        
        await initializeDatabase(db);

        
        app.use('/api/auth', require('./routes/auth')(db));
        app.use('/api/events', require('./routes/events')(db, upload));
        app.use('/api/bookings', require('./routes/bookings')(db));
        app.use('/api/admin', require('./routes/admin')(db));

        
        app.get('/', (req, res) => {
            res.sendFile(path.join(__dirname, 'public', 'home.html'));
        });

        const PORT = 4000;
        
        app.listen(PORT, () => console.log(`Server running on port http://localhost:${PORT}`));
    } catch (err) {
        console.error('Database connection failed:', err.message);
        process.exit(1);
    }
}

async function initializeDatabase(db) {
    const schemaSQL = `
        CREATE TABLE IF NOT EXISTS Users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            role VARCHAR(20) DEFAULT 'user'
        );

        CREATE TABLE IF NOT EXISTS Events (
            id INT AUTO_INCREMENT PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            description TEXT,
            date DATE NOT NULL,
            location VARCHAR(255),
            seats INT NOT NULL,
            organizer_id INT,
            status VARCHAR(20) DEFAULT 'pending',
            price DECIMAL(10,2) DEFAULT 0.00,
            image_url VARCHAR(255),
            FOREIGN KEY (organizer_id) REFERENCES Users(id)
        );

        CREATE TABLE IF NOT EXISTS Bookings (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT,
            event_id INT,
            ticket_id VARCHAR(255) UNIQUE NOT NULL,
            booked_quantity INT DEFAULT 1,
            FOREIGN KEY (user_id) REFERENCES Users(id),
            FOREIGN KEY (event_id) REFERENCES Events(id)
        );
    `;

    await db.query(schemaSQL);
    console.log(' Tables verified / created.');
    const ADMIN_EMAIL = 'admin@system.com';
    const ADMIN_PASSWORD = 'password123';

    const [adminRows] = await db.query('SELECT id FROM Users WHERE email = ?', [ADMIN_EMAIL]);
    if (adminRows.length === 0) {
        const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);
        await db.query(
            `INSERT INTO Users (name, email, password, role) VALUES (?, ?, ?, ?)`,
            ['System Admin', ADMIN_EMAIL, hash, 'admin']
        );
        console.log(` Default Admin created: ${ADMIN_EMAIL} (Password: ${ADMIN_PASSWORD})`);
    }

    const BUILT_IN_ORGANIZER_ID = 1;
    const eventsToInsert = [
        { id: 1, title: 'FutureTech AI Summit 2026', desc: 'Premier conference on Generative AI and Robotics.', date: '2026-06-15', location: 'Convention Center Hall A', seats: 800, price: 199.00, image_url: 'images/event_1_tech.png' },
        { id: 2, title: 'Digital Marketing Masterclass', desc: 'Workshop covering SEO, PPC, and social media.', date: '2026-04-20', location: 'Business Tower, Suite 1201', seats: 80, price: 89.99, image_url: 'images/event_2_marketing.png' },
        { id: 3, title: 'Web Dev & Figma Workshop', desc: 'Hands-on training for modern web design workflows.', date: '2026-01-25', location: 'Innovation Hub 2nd Floor', seats: 45, price: 55.00, image_url: 'images/event_3_design.png' }
    ];

    for (const e of eventsToInsert) {
        await db.query(
            `INSERT IGNORE INTO Events 
             (id, title, description, date, location, seats, organizer_id, status, price, image_url)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [e.id, e.title, e.desc, e.date, e.location, e.seats, BUILT_IN_ORGANIZER_ID, 'approved', e.price, e.image_url]
        );
    }
    console.log(' Default events inserted.');
}

startServer();
