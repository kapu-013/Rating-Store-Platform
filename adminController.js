const User = require('../models/User');
const Store = require('../models/Store');
const Rating = require('../models/Rating');

class AdminController {
    // Get dashboard statistics
    static async getDashboard(req, res) {
        try {
            const userStats = await User.getDashboardStats();
            const storeStats = await Store.getDashboardStats();
            const ratingStats = await Rating.getDashboardStats();

            res.json({
                success: true,
                data: {
                    users: userStats,
                    stores: storeStats,
                    ratings: ratingStats
                }
            });
        } catch (error) {
            console.error('Admin dashboard error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    }

    // Get all users with filtering and sorting
    static async getUsers(req, res) {
        try {
            const filters = {
                name: req.query.name,
                email: req.query.email,
                role: req.query.role,
                address: req.query.address,
                sortBy: req.query.sortBy,
                sortOrder: req.query.sortOrder,
                limit: req.query.limit,
                offset: req.query.offset
            };

            const result = await User.getAll(filters);

            res.json({
                success: true,
                data: result
            });
        } catch (error) {
            console.error('Get users error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    }

    // Add new user
    static async addUser(req, res) {
        try {
            const { name, email, password, role, address } = req.body;

            // Check if user already exists
            const existingUser = await User.findByEmail(email);
            if (existingUser) {
                return res.status(400).json({
                    success: false,
                    message: 'User with this email already exists'
                });
            }

            // Create new user
            const user = await User.create({
                name,
                email,
                password,
                role: role || 'user',
                address
            });

            res.status(201).json({
                success: true,
                message: 'User created successfully',
                data: { user }
            });
        } catch (error) {
            console.error('Add user error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    }

    // Delete user
    static async deleteUser(req, res) {
        try {
            const { id } = req.params;

            // Prevent admin from deleting themselves
            if (parseInt(id) === req.user.id) {
                return res.status(400).json({
                    success: false,
                    message: 'Cannot delete your own account'
                });
            }

            const deleted = await User.delete(id);
            if (!deleted) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }

            res.json({
                success: true,
                message: 'User deleted successfully'
            });
        } catch (error) {
            console.error('Delete user error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    }

    // Get all stores with filtering and sorting
    static async getStores(req, res) {
        try {
            const filters = {
                name: req.query.name,
                email: req.query.email,
                address: req.query.address,
                minRating: req.query.minRating,
                sortBy: req.query.sortBy,
                sortOrder: req.query.sortOrder,
                limit: req.query.limit,
                offset: req.query.offset
            };

            const result = await Store.getAll(filters);

            res.json({
                success: true,
                data: result
            });
        } catch (error) {
            console.error('Get stores error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    }

    // Add new store
    static async addStore(req, res) {
        try {
            const { name, email, address, owner_id } = req.body;

            // Check if store already exists
            const existingStore = await Store.findByEmail(email);
            if (existingStore) {
                return res.status(400).json({
                    success: false,
                    message: 'Store with this email already exists'
                });
            }

            // If owner_id is provided, verify the user exists and is a store_owner
            if (owner_id) {
                const owner = await User.findById(owner_id);
                if (!owner) {
                    return res.status(400).json({
                        success: false,
                        message: 'Store owner not found'
                    });
                }
                if (owner.role !== 'store_owner') {
                    return res.status(400).json({
                        success: false,
                        message: 'User must have store_owner role'
                    });
                }

                // Check if owner already has a store
                const existingOwnerStore = await Store.findByOwnerId(owner_id);
                if (existingOwnerStore) {
                    return res.status(400).json({
                        success: false,
                        message: 'Store owner already has a store'
                    });
                }
            }

            // Create new store
            const store = await Store.create({
                name,
                email,
                address,
                owner_id
            });

            res.status(201).json({
                success: true,
                message: 'Store created successfully',
                data: { store }
            });
        } catch (error) {
            console.error('Add store error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    }

    // Delete store
    static async deleteStore(req, res) {
        try {
            const { id } = req.params;

            const deleted = await Store.delete(id);
            if (!deleted) {
                return res.status(404).json({
                    success: false,
                    message: 'Store not found'
                });
            }

            res.json({
                success: true,
                message: 'Store deleted successfully'
            });
        } catch (error) {
            console.error('Delete store error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    }

    // Get all ratings
    static async getRatings(req, res) {
        try {
            const filters = {
                user_id: req.query.user_id,
                store_id: req.query.store_id,
                rating_value: req.query.rating_value,
                sortBy: req.query.sortBy,
                sortOrder: req.query.sortOrder,
                limit: req.query.limit,
                offset: req.query.offset
            };

            const ratings = await Rating.getAll(filters);

            res.json({
                success: true,
                data: { ratings }
            });
        } catch (error) {
            console.error('Get ratings error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    }
}

module.exports = AdminController;
