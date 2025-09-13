const { pool } = require('../config/database');

class Rating {
    // Create or update a rating
    static async createOrUpdate(ratingData) {
        const { user_id, store_id, rating_value, comment } = ratingData;
        
        try {
            // Check if rating already exists
            const [existing] = await pool.execute(
                'SELECT id FROM ratings WHERE user_id = ? AND store_id = ?',
                [user_id, store_id]
            );

            if (existing.length > 0) {
                // Update existing rating
                const [result] = await pool.execute(
                    'UPDATE ratings SET rating_value = ?, comment = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ? AND store_id = ?',
                    [rating_value, comment, user_id, store_id]
                );
                return { id: existing[0].id, user_id, store_id, rating_value, comment, updated: true };
            } else {
                // Create new rating
                const [result] = await pool.execute(
                    'INSERT INTO ratings (user_id, store_id, rating_value, comment) VALUES (?, ?, ?, ?)',
                    [user_id, store_id, rating_value, comment]
                );
                return { id: result.insertId, user_id, store_id, rating_value, comment, updated: false };
            }
        } catch (error) {
            throw error;
        }
    }

    // Find rating by user and store
    static async findByUserAndStore(userId, storeId) {
        try {
            const [ratings] = await pool.execute(
                'SELECT * FROM ratings WHERE user_id = ? AND store_id = ?',
                [userId, storeId]
            );
            return ratings[0] || null;
        } catch (error) {
            throw error;
        }
    }

    // Get all ratings by user
    static async getByUser(userId) {
        try {
            const [ratings] = await pool.execute(`
                SELECT r.*, s.name as store_name, s.address as store_address 
                FROM ratings r 
                JOIN stores s ON r.store_id = s.id 
                WHERE r.user_id = ? 
                ORDER BY r.created_at DESC
            `, [userId]);
            
            return ratings;
        } catch (error) {
            throw error;
        }
    }

    // Get all ratings for a store
    static async getByStore(storeId) {
        try {
            const [ratings] = await pool.execute(`
                SELECT r.*, u.name as user_name, u.email as user_email 
                FROM ratings r 
                JOIN users u ON r.user_id = u.id 
                WHERE r.store_id = ? 
                ORDER BY r.created_at DESC
            `, [storeId]);
            
            return ratings;
        } catch (error) {
            throw error;
        }
    }

    // Get rating statistics for a store
    static async getStoreStats(storeId) {
        try {
            const [stats] = await pool.execute(`
                SELECT 
                    COUNT(*) as total_ratings,
                    AVG(rating_value) as average_rating,
                    SUM(CASE WHEN rating_value = 5 THEN 1 ELSE 0 END) as five_star,
                    SUM(CASE WHEN rating_value = 4 THEN 1 ELSE 0 END) as four_star,
                    SUM(CASE WHEN rating_value = 3 THEN 1 ELSE 0 END) as three_star,
                    SUM(CASE WHEN rating_value = 2 THEN 1 ELSE 0 END) as two_star,
                    SUM(CASE WHEN rating_value = 1 THEN 1 ELSE 0 END) as one_star
                FROM ratings 
                WHERE store_id = ?
            `, [storeId]);
            
            return stats[0];
        } catch (error) {
            throw error;
        }
    }

    // Delete rating
    static async delete(userId, storeId) {
        try {
            const [result] = await pool.execute(
                'DELETE FROM ratings WHERE user_id = ? AND store_id = ?',
                [userId, storeId]
            );
            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }

    // Get all ratings with pagination and filtering
    static async getAll(filters = {}) {
        try {
            let query = `
                SELECT r.*, u.name as user_name, u.email as user_email, 
                       s.name as store_name, s.address as store_address
                FROM ratings r 
                JOIN users u ON r.user_id = u.id 
                JOIN stores s ON r.store_id = s.id 
                WHERE 1=1
            `;
            const params = [];

            // Apply filters
            if (filters.user_id) {
                query += ' AND r.user_id = ?';
                params.push(filters.user_id);
            }
            if (filters.store_id) {
                query += ' AND r.store_id = ?';
                params.push(filters.store_id);
            }
            if (filters.rating_value) {
                query += ' AND r.rating_value = ?';
                params.push(filters.rating_value);
            }

            // Apply sorting
            const validSortFields = ['rating_value', 'created_at', 'updated_at'];
            const sortBy = validSortFields.includes(filters.sortBy) ? `r.${filters.sortBy}` : 'r.created_at';
            const sortOrder = filters.sortOrder === 'asc' ? 'ASC' : 'DESC';
            query += ` ORDER BY ${sortBy} ${sortOrder}`;

            // Apply pagination
            const limit = parseInt(filters.limit) || 10;
            const offset = parseInt(filters.offset) || 0;
            query += ' LIMIT ? OFFSET ?';
            params.push(limit, offset);

            const [ratings] = await pool.execute(query, params);
            
            return ratings;
        } catch (error) {
            throw error;
        }
    }

    // Get dashboard stats for admin
    static async getDashboardStats() {
        try {
            const [ratingStats] = await pool.execute(
                'SELECT COUNT(*) as total_ratings FROM ratings'
            );
            
            const [avgRating] = await pool.execute(
                'SELECT AVG(rating_value) as average_rating FROM ratings'
            );

            const [ratingDistribution] = await pool.execute(`
                SELECT rating_value, COUNT(*) as count 
                FROM ratings 
                GROUP BY rating_value 
                ORDER BY rating_value DESC
            `);

            return {
                total_ratings: ratingStats[0].total_ratings,
                average_rating: parseFloat(avgRating[0].average_rating || 0).toFixed(1),
                rating_distribution: ratingDistribution
            };
        } catch (error) {
            throw error;
        }
    }
}

module.exports = Rating;
