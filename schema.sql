CREATE DATABASE IF NOT EXISTS Event_Management;
USE Event_Management;
SET FOREIGN_KEY_CHECKS=0;

DROP TABLE IF EXISTS users;
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('user', 'organizer', 'admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (id, name, email, password, role) VALUES
(1, 'System Admin', 'admin@system.com', '$2a$10$ERAG1RqALlLjgxJDOKEaEODDluVCII2pG3FEZmx/sKXBv5qA4Q/te', 'admin'),
(2, 'jagadeesh', 'organizer@gmail.com', '$2a$10$2DEc34LDSDgU/H6pB.td.OqdODiaEsgOIqdSWXdqR7F/igIebklGu', 'organizer'),
(3, 'user', 'user@gmail.com', '$2a$10$PzAHgb0hxXWPevk75C3KOeBsVUrqqWgw/waOGnRva3Ii4bCcvAJQ6', 'user');


DROP TABLE IF EXISTS events;
CREATE TABLE events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    date DATE NOT NULL,
    location VARCHAR(255),
    seats INT NOT NULL,
    organizer_id INT,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    price DECIMAL(10,2) DEFAULT 0.00,
    image_url VARCHAR(255),
    FOREIGN KEY (organizer_id) REFERENCES users(id)
);

INSERT INTO events (id, title, description, date, location, seats, organizer_id, status, price, image_url) VALUES
(1, 'Global Climate Innovation Expo', 'Showcasing the latest clean tech, sustainable energy startups, and eco-architecture breakthroughs.', '2026-10-12', 'International Expo Center', 1200, 1, 'approved', 180.00, 'images/event_1_climate.png'),
(2, 'AI for Healthcare Summit', 'Conference exploring machine learning applications in diagnostics, surgery, and patient data analytics.', '2026-09-15', 'MedTech Convention Hall', 650, 1, 'approved', 200.00, 'images/event_2_healthai.png'),
(3, 'Cultural Carnival 2026', 'A three-day celebration of world cultures through music, dance, and traditional foods.', '2026-12-03', 'City Cultural Grounds', 3000, 1, 'approved', 30.00, 'images/event_3_culture.png'),
(4, 'Space & Astronomy Expo', 'Interactive planetarium shows, telescope demos, and NASA scientists sharing latest space discoveries.', '2027-01-18', 'Cosmos Science Museum', 500, 1, 'approved', 90.00, 'images/event_4_spaceexpo.png'),
(5, 'Startup Founders Meetup', 'Networking event for entrepreneurs, investors, and product managers to share insights and build partnerships.', '2026-08-08', 'Innovation Hub Lounge', 120, 1, 'approved', 25.00, 'images/event_5_startup.png'),
(6, 'Street Food Fiesta', 'Taste street food from across the country with live cooking shows and competitions.', '2026-11-09', 'Downtown Food Court Plaza', 800, 1, 'approved', 20.00, 'images/event_6_food.png'),
(7, 'UX/UI Design Bootcamp', 'Hands-on design sprints covering user research, wireframing, and usability testing.', '2026-07-25', 'Designers Arena', 60, 1, 'approved', 95.00, 'images/event_7_uxui.png'),
(8, 'Music Beats Festival', 'A summer night concert featuring EDM, pop, and indie artists from around the world.', '2026-06-14', 'Skyline Stadium', 5000, 1, 'approved', 65.00, 'images/event_8_music.png'),
(9, 'Entrepreneurship for Students', 'Free entry seminar inspiring youth to start businesses with real-world case studies.', '2026-05-10', 'University Innovation Hall', 350, 1, 'approved', 0.00, 'images/event_9_students.png'),
(10, 'National Book Fair 2026', 'Discover new authors, attend writing workshops, and explore thousands of book stalls.', '2026-09-02', 'City Expo Pavilion', 1000, 1, 'approved', 10.00, 'images/event_10_books.png'),
(11, 'Mind & Body Wellness Expo', 'Yoga, fitness, and nutrition sessions guided by certified trainers and doctors.', '2026-10-05', 'Harmony Wellness Center', 400, 1, 'approved', 40.00, 'images/event_11_wellness.png'),
(12, 'VR & Metaverse Conference', 'Industry leaders discuss the next evolution of virtual worlds, gaming, and digital identity.', '2027-02-21', 'FutureTech Campus', 700, 1, 'approved', 220.00, 'images/event_12_metaverse.png'),
(13, 'Photography Exhibition: City Lights', 'A stunning display of night photography capturing the essence of urban life.', '2026-11-18', 'Downtown Art Gallery', 150, 1, 'approved', 12.00, 'images/event_13_photography.png'),
(14, 'Robotics & Drone Championship', 'Teams compete in drone racing and autonomous robot challenges.', '2026-12-20', 'Tech Arena Hall B', 250, 1, 'approved', 50.00, 'images/event_14_robotics.png'),
(15, 'Sustainable Fashion Fair', 'Runway shows and stalls by eco-conscious designers promoting zero-waste clothing.', '2026-08-28', 'Urban Fashion Plaza', 500, 1, 'approved', 70.00, 'images/event_15_fashion.png'),
(16, 'Cinematic Universe Premiere Night', 'Exclusive red carpet event showcasing indie film premieres and Q&A with directors.', '2027-03-10', 'Grand Cinema Theater', 300, 1, 'pending', 120.00, 'images/event_16_cinema.png');


DROP TABLE IF EXISTS bookings;
CREATE TABLE bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    event_id INT,
    ticket_id VARCHAR(255) UNIQUE NOT NULL,
    booked_quantity INT DEFAULT 1,
    booked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (event_id) REFERENCES events(id)
);

INSERT INTO bookings (id, user_id, event_id, ticket_id, booked_quantity) VALUES
(4, 3, 6, 'TICKET-MHHYMIPK', 2);

<<<<<<< HEAD
SET FOREIGN_KEY_CHECKS=1;
=======
SET FOREIGN_KEY_CHECKS=1;
>>>>>>> 2b252f2a809ffe621a0c4d9c93e7f05a362f6cc9
