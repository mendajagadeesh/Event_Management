class User {
    constructor(db) {
        this.db = db;
    }

    /**
     * Create a new user
     * @param {Object} user - User details { name, email, password, role }
     * @returns {Promise<Object>} Insert result
     */
    async create(user) {
        try {
            const [result] = await this.db.query(
                `INSERT INTO Users (name, email, password, role) VALUES (?, ?, ?, ?)`,
                [user.name, user.email, user.password, user.role]
            );
            return result; // contains insertId, affectedRows, etc.
        } catch (err) {
            console.error('MySQL User.create() Error:', err.message);
            throw err;
        }
    }

    /**
     * Find a user by email (used during login)
     * @param {string} email - User's email
     * @returns {Promise<Object|null>} User record or null if not found
     */
    async findByEmail(email) {
        try {
            const [rows] = await this.db.query(
                'SELECT * FROM Users WHERE email = ?',
                [email]
            );
            return rows.length > 0 ? rows[0] : null;
        } catch (err) {
            console.error('MySQL User.findByEmail() Error:', err.message);
            throw err;
        }
    }

    /**
     * Retrieve all users (Admin use)
     * @returns {Promise<Array>} List of all users
     */
    async findAll() {
        try {
            const [rows] = await this.db.query(
                'SELECT id, name, email, role FROM Users ORDER BY id ASC'
            );
            return rows;
        } catch (err) {
            console.error('MySQL User.findAll() Error:', err.message);
            throw err;
        }
    }
}

module.exports = (db) => new User(db);
