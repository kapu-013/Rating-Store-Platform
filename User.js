const { pool } = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
    // Create a new user
    static async create(userData) {
        const { name, email, password, role = 'user', address } = userData;
        
        try {
            // Hash password
            const saltRounds = 10;
            const hashedPassword = await bcrypt.hash(password, saltRounds);
            
            const [result] = await pool.execute(
                'INSERT INTO users (name, email, password, role, address) VALUES (?, ?, ?, ?, ?)',
                [name, email, hashedPassword, role, address]
            );
            
            return { id: result.insertId, name, email, role, address };
        } catch (error) {
            throw error;
        }
    }

    // Find user by email
    static async findByEmail(email) {
        try {
            const [users] = await pool.execute(
                'SELECT * FROM users WHERE email = ?',
                [email]
            );
            return users[0] || null;
        } catch (error) {
            throw error;
        }
    }

    // Find user by ID
    static async findById(id) {
        try {
            const [users] = await pool.execute(
                'SELECT id, name, email, role, address, created_at FROM users WHERE id = ?',
                [id]
            );
            return users[0] || null;
        } catch (error) {
            throw error;
        }
    }

    // Get all users with filtering and sorting
    static async getAll(filters = {}) {
        try {
            let query = 'SELECT id, name, email, role, address, created_at FROM users WHERE 1=1';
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
            if (filters.role) {
                query += ' AND role = ?';
                params.push(filters.role);
            }
            if (filters.address) {
                query += ' AND address LIKE ?';
                params.push(`%${filters.address}%`);
            }

            // Apply sorting
            const validSortFields = ['name', 'email', 'role', 'created_at'];
            const sortBy = validSortFields.includes(filters.sortBy) ? filters.sortBy : 'created_at';
            const sortOrder = filters.sortOrder === 'asc' ? 'ASC' : 'DESC';
            query += ` ORDER BY ${sortBy} ${sortOrder}`;

            // Apply pagination
            const limit = parseInt(filters.limit) || 10;
            const offset = parseInt(filters.offset) || 0;
            query += ' LIMIT ? OFFSET ?';
            params.push(limit, offset);

            const [users] = await pool.execute(query, params);
            
            // Get total count for pagination
            let countQuery = 'SELECT COUNT(*) as total FROM users WHERE 1=1';
            const countParams = [];
            
            if (filters.name) {
                countQuery += ' AND name LIKE ?';
                countParams.push(`%${filters.name}%`);
            }
            if (filters.email) {
                countQuery += ' AND email LIKE ?';
                countParams.push(`%${filters.email}%`);
            }
            if (filters.role) {
                countQuery += ' AND role = ?';
                countParams.push(filters.role);
            }
            if (filters.address) {
                countQuery += ' AND address LIKE ?';
                countParams.push(`%${filters.address}%`);
            }

            const [countResult] = await pool.execute(countQuery, countParams);
            
            return {
                users,
                total: countResult[0].total,
                limit,
                offset
            };
        } catch (error) {
            throw error;
        }
    }

    // Update user password
    static async updatePassword(userId, currentPassword, newPassword) {
        try {
            // Get current user
            const [users] = await pool.execute(
                'SELECT password FROM users WHERE id = ?',
                [userId]
            );

            if (users.length === 0) {
                throw new Error('User not found');
            }

            // Verify current password
            const isValidPassword = await bcrypt.compare(currentPassword, users[0].password);
            if (!isValidPassword) {
                throw new Error('Current password is incorrect');
            }

            // Hash new password
            const saltRounds = 10;
            const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

            // Update password
            await pool.execute(
                'UPDATE users SET password = ? WHERE id = ?',
                [hashedNewPassword, userId]
            );

            return true;
        } catch (error) {
            throw error;
        }
    }

    // Verify password
    static async verifyPassword(plainPassword, hashedPassword) {
        return await bcrypt.compare(plainPassword, hashedPassword);
    }

    // Delete user
    static async delete(id) {
        try {
            const [result] = await pool.execute(
                'DELETE FROM users WHERE id = ?',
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
            const [userStats] = await pool.execute(
                'SELECT COUNT(*) as total_users FROM users'
            );
            
            const [roleStats] = await pool.execute(
                'SELECT role, COUNT(*) as count FROM users GROUP BY role'
            );

            return {
                total_users: userStats[0].total_users,
                role_distribution: roleStats
            };
        } catch (error) {
            throw error;
        }
    }
}

module.exports = User;
