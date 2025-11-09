class Event {
    constructor(db) {
        this.db = db; 
    }

    /**
     * Create a new event
     * @param {Object} event - Event details
     * @returns {Promise<Object>} MySQL result with insertId
     */
    async create(event) {
        try {
            const [result] = await this.db.query(
                `INSERT INTO Events 
                 (title, description, date, location, seats, organizer_id, status, price, image_url)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    event.title,
                    event.description,
                    event.date,
                    event.location,
                    event.seats,
                    event.organizer_id,
                    event.status,
                    event.price,
                    event.image_url
                ]
            );
            return result;
        } catch (err) {
            console.error('MySQL Event.create() Error:', err.message);
            throw err;
        }
    }

    /**
     * Fetch all approved events
     * @returns {Promise<Array>} List of approved events
     */
    async findAll() {
        try {
            const [rows] = await this.db.query(
                'SELECT * FROM Events WHERE status = "approved" ORDER BY date ASC'
            );
            return rows;
        } catch (err) {
            console.error('MySQL Event.findAll() Error:', err.message);
            throw err;
        }
    }

    /**
     * Fetch all events by a specific organizer
     * @param {number} organizer_id
     * @returns {Promise<Array>} List of events
     */
    async findByOrganizer(organizer_id) {
        try {
            const [rows] = await this.db.query(
                'SELECT * FROM Events WHERE organizer_id = ? ORDER BY date DESC',
                [organizer_id]
            );
            return rows;
        } catch (err) {
            console.error('MySQL Event.findByOrganizer() Error:', err.message);
            throw err;
        }
    }

    /**
     * Update event status (admin approval/rejection)
     * @param {number} id - Event ID
     * @param {string} status - New status
     * @returns {Promise<Object>} Update result
     */
    async updateStatus(id, status) {
        try {
            const [result] = await this.db.query(
                'UPDATE Events SET status = ? WHERE id = ?',
                [status, id]
            );
            return result;
        } catch (err) {
            console.error('MySQL Event.updateStatus() Error:', err.message);
            throw err;
        }
    }
}

module.exports = (db) => new Event(db);
