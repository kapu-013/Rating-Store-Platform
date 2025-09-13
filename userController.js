const Store = require('../models/Store');
const Rating = require('../models/Rating');

class UserController {
    // Get all stores with search and filtering
    static async getStores(req, res) {
        try {
            const { search, minRating, sortBy, sortOrder, limit, offset } = req.query;

            let result;
            if (search) {
                // Search stores by name or address
                result = await Store.search(search, {
                    minRating,
                    sortBy,
                    sortOrder,
                    limit,
                    offset
                });
            } else {
                // Get all stores with filtering
                const filters = {
                    minRating,
                    sortBy,
                    sortOrder,
                    limit,
                    offset
                };
                const storeResult = await Store.getAll(filters);
                result = storeResult.stores;
            }

            res.json({
                success: true,
                data: { stores: result }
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

    // Get store details with ratings
    static async getStoreDetails(req, res) {
        try {
            const { id } = req.params;

            const store = await Store.findById(id);
            if (!store) {
                return res.status(404).json({
                    success: false,
                    message: 'Store not found'
                });
            }

            const ratings = await Rating.getByStore(id);
            const stats = await Rating.getStoreStats(id);

            res.json({
                success: true,
                data: {
                    store,
                    ratings,
                    stats
                }
            });
        } catch (error) {
            console.error('Get store details error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    }

    // Submit or update rating for a store
    static async submitRating(req, res) {
        try {
            const { store_id, rating_value, comment } = req.body;
            const user_id = req.user.id;

            // Check if store exists
            const store = await Store.findById(store_id);
            if (!store) {
                return res.status(404).json({
                    success: false,
                    message: 'Store not found'
                });
            }

            // Create or update rating
            const rating = await Rating.createOrUpdate({
                user_id,
                store_id,
                rating_value,
                comment
            });

            res.json({
                success: true,
                message: rating.updated ? 'Rating updated successfully' : 'Rating submitted successfully',
                data: { rating }
            });
        } catch (error) {
            console.error('Submit rating error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    }

    // Get user's ratings
    static async getUserRatings(req, res) {
        try {
            const user_id = req.user.id;
            const ratings = await Rating.getByUser(user_id);

            res.json({
                success: true,
                data: { ratings }
            });
        } catch (error) {
            console.error('Get user ratings error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    }

    // Get user's rating for a specific store
    static async getUserStoreRating(req, res) {
        try {
            const { store_id } = req.params;
            const user_id = req.user.id;

            const rating = await Rating.findByUserAndStore(user_id, store_id);

            res.json({
                success: true,
                data: { rating }
            });
        } catch (error) {
            console.error('Get user store rating error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    }

    // Delete user's rating for a store
    static async deleteRating(req, res) {
        try {
            const { store_id } = req.params;
            const user_id = req.user.id;

            const deleted = await Rating.delete(user_id, store_id);
            if (!deleted) {
                return res.status(404).json({
                    success: false,
                    message: 'Rating not found'
                });
            }

            res.json({
                success: true,
                message: 'Rating deleted successfully'
            });
        } catch (error) {
            console.error('Delete rating error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    }
}

module.exports = UserController;
