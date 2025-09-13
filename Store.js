const { pool } = require('../config/database');

class Store {
    // Create a new store
    static async create(storeData) {
        const { name, email, address, owner_id } = storeData;
        
        try {
            const [result] = await pool.execute(
                'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
                [name, email, address, owner_id]
            );
            
            return { id: result.insertId, name, email, address, owner_id, rating: 0.0, total_ratings: 0 };
        } catch (error) {
            throw error;
        }
    }

    // Find store by email
    static async findByEmail(email) {
        try {
            const [stores] = await pool.execute(
                'SELECT * FROM stores WHERE email = ?',
                [email]
            );
            return stores[0] || null;
        } catch (error) {
            throw error;
        }
    }

    // Find store by ID
    static async findById(id) {
        try {
            const [stores] = await pool.execute(
                'SELECT * FROM stores WHERE id = ?',
                [id]
            );
            return stores[0] || null;
        } catch (error) {
            throw error;
        }
    }

    // Find store by owner ID
    static async findByOwnerId(ownerId) {
        try {
            const [stores] = await pool.execute(
                'SELECT * FROM stores WHERE owner_id = ?',
                [ownerId]
            );
            return stores[0] || null;
        } catch (error) {
            throw error;
        }
    }

    // Get all stores with filtering and sorting
    static async getAll(filters = {}) {
        try {
            let query = 'SELECT * FROM stores WHERE 1=1';
            const params = [];

            // Apply filters
            if (filters.name) {
                query += ' AND name LIKE ?';
                params.push(`%${filters.name}%`);
            }
            if (filters.email) {
                query += ' AND email LIKE ?';
                params.push(`%${filters.email}%`);
            }
            if (filters.address) {
                query += ' AND address LIKE ?';
                params.push(`%${filters.address}%`);
            }
            if (filters.minRating) {
                query += ' AND rating >= ?';
                params.push(parseFloat(filters.minRating));
            }

            // Apply sorting
            const validSortFields = ['name', 'email', 'address', 'rating', 'total_ratings', 'created_at'];
            const sortBy = validSortFields.includes(filters.sortBy) ? filters.sortBy : 'created_at';
            const sortOrder = filters.sortOrder === 'asc' ? 'ASC' : 'DESC';
            query += ` ORDER BY ${sortBy} ${sortOrder}`;

            // Apply pagination
            const limit = parseInt(filters.limit) || 10;
            const offset = parseInt(filters.offset) || 0;
            query += ' LIMIT ? OFFSET ?';
            params.push(limit, offset);

            const [stores] = await pool.execute(query, params);
            
            // Get total count for pagination
            let countQuery = 'SELECT COUNT(*) as total FROM stores WHERE 1=1';
            const countParams = [];
            
            if (filters.name) {
                countQuery += ' AND name LIKE ?';
                countParams.push(`%${filters.name}%`);
            }
            if (filters.email) {
                countQuery += ' AND email LIKE ?';
                countParams.push(`%${filters.email}%`);
            }
            if (filters.address) {
                countQuery += ' AND address LIKE ?';
                countParams.push(`%${filters.address}%`);
            }
            if (filters.minRating) {
                countQuery += ' AND rating >= ?';
                countParams.push(parseFloat(filters.minRating));
            }

            const [countResult] = await pool.execute(countQuery, countParams);
            
            return {
                stores,
                total: countResult[0].total,
                limit,
                offset
            };
        } catch (error) {
            throw error;
        }
    }

    // Search stores by name or address
    static async search(searchTerm, filters = {}) {
        try {
            let query = 'SELECT * FROM stores WHERE (name LIKE ? OR address LIKE ?)';
            const params = [`%${searchTerm}%`, `%${searchTerm}%`];

            // Apply additional filters
            if (filters.minRating) {
                query += ' AND rating >= ?';
                params.push(parseFloat(filters.minRating));
            }

            // Apply sorting
            const validSortFields = ['name', 'rating', 'total_ratings', 'created_at'];
            const sortBy = validSortFields.includes(filters.sortBy) ? filters.sortBy : 'rating';
            const sortOrder = filters.sortOrder === 'asc' ? 'ASC' : 'DESC';
            query += ` ORDER BY ${sortBy} ${sortOrder}`;

            // Apply pagination
            const limit = parseInt(filters.limit) || 10;
            const offset = parseInt(filters.offset) || 0;
            query += ' LIMIT ? OFFSET ?';
            params.push(limit, offset);

            const [stores] = await pool.execute(query, params);
            
            return stores;
        } catch (error) {
            throw error;
        }
    }

    // Get store ratings and users who rated
    static async getStoreRatings(storeId) {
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

    // Update store
    static async update(id, updateData) {
        try {
            const { name, email, address } = updateData;
            const [result] = await pool.execute(
                'UPDATE stores SET name = ?, email = ?, address = ? WHERE id = ?',
                [name, email, address, id]
            );
            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }

    // Delete store
    static async delete(id) {
        try {
            const [result] = await pool.execute(
                'DELETE FROM stores WHERE id = ?',
                [id]
            );
            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }

    // Get dashboard stats for admin
    static async getDashboardStats() {
        try {
            const [storeStats] = await pool.execute(
                'SELECT COUNT(*) as total_stores FROM stores'
            );
            
            const [avgRating] = await pool.execute(
                'SELECT AVG(rating) as average_rating FROM stores WHERE rating > 0'
            );

            const [topStores] = await pool.execute(
                'SELECT name, rating, total_ratings FROM stores WHERE rating > 0 ORDER BY rating DESC, total_ratings DESC LIMIT 5'
            );

            return {
                total_stores: storeStats[0].total_stores,
                average_rating: parseFloat(avgRating[0].average_rating || 0).toFixed(1),
                top_stores: topStores
            };
        } catch (error) {
            throw error;
        }
    }
}

module.exports = Store;
