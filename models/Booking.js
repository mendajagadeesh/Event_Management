class Booking {
    constructor(db) {
        this.db = db;
    }

    /**

     * @param {Object} booking - Booking details
     * @returns {Promise<Object>} Insert result (insertId, affectedRows, etc.)
     */
    async create(booking) {
        try {
            const [result] = await this.db.query(
                `INSERT INTO Bookings (user_id, event_id, ticket_id, booked_quantity)
                 VALUES (?, ?, ?, ?)`,
                [
                    booking.user_id,
                    booking.event_id,
                    booking.ticket_id,
                    booking.booked_quantity || 1
                ]
            );
            return result;
        } catch (err) {
            console.error('MySQL Booking.create() Error:', err.message);
            throw err;
        }
    }

    /**
     * Retrieve all bookings in the system (Admin use)
     * @returns {Promise<Array>} List of all bookings
     */
    async findAll() {
        try {
            const [rows] = await this.db.query('SELECT * FROM Bookings');
            return rows;
        } catch (err) {
            console.error('MySQL Booking.findAll() Error:', err.message);
            throw err;
        }
    }
}

module.exports = (db) => new Booking(db);
