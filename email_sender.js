async function sendBookingConfirmation(db, userEmail, eventTitle, ticketId, quantity) {
    console.log("--- SIMULATED EMAIL SERVICE ---");
    console.log(`To: ${userEmail}`);
    console.log(`Subject: Booking Confirmation: ${eventTitle}`);
    console.log(`Body:
        Your booking for "${eventTitle}" is confirmed!
        Tickets booked: ${quantity}
        Your unique Ticket ID: ${ticketId}
        Thank you for using our Event Booking System.
    `);
    console.log("-------------------------------");
    try {
        await db.query(`
            CREATE TABLE IF NOT EXISTS EmailLogs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_email VARCHAR(255) NOT NULL,
                event_title VARCHAR(255),
                ticket_id VARCHAR(255),
                quantity INT,
                sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        await db.query(
            `INSERT INTO EmailLogs (user_email, event_title, ticket_id, quantity) VALUES (?, ?, ?, ?)`,
            [userEmail, eventTitle, ticketId, quantity]
        );

        console.log("Email log stored in MySQL EmailLogs table.");
    } catch (err) {
        console.error("Error saving email log:", err.message);
    }

    return true;
}

module.exports = { sendBookingConfirmation };
