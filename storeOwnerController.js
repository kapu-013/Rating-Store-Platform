const Store = require('../models/Store');
const Rating = require('../models/Rating');

class StoreOwnerController {
    // Get store owner's store details
    static async getMyStore(req, res) {
        try {
            const owner_id = req.user.id;

            const store = await Store.findByOwnerId(owner_id);
            if (!store) {
                return res.status(404).json({
                    success: false,
                    message: 'No store found for this owner'
                });
            }

            res.json({
                success: true,
                data: { store }
            });
        } catch (error) {
            console.error('Get my store error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    }

    // Get store ratings and statistics
    static async getStoreRatings(req, res) {
        try {
            const owner_id = req.user.id;

            const store = await Store.findByOwnerId(owner_id);
            if (!store) {
                return res.status(404).json({
                    success: false,
                    message: 'No store found for this owner'
                });
            }

            const ratings = await Rating.getByStore(store.id);
            const stats = await Rating.getStoreStats(store.id);

            res.json({
                success: true,
                data: {
                    store,
                    ratings,
                    stats
                }
            });
        } catch (error) {
            console.error('Get store ratings error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    }

    // Get store dashboard statistics
    static async getDashboard(req, res) {
        try {
            const owner_id = req.user.id;

            const store = await Store.findByOwnerId(owner_id);
            if (!store) {
                return res.status(404).json({
                    success: false,
                    message: 'No store found for this owner'
                });
            }

            const ratings = await Rating.getByStore(store.id);
            const stats = await Rating.getStoreStats(store.id);

            // Calculate additional metrics
            const recentRatings = ratings.slice(0, 5); // Last 5 ratings
            const monthlyRatings = ratings.filter(rating => {
                const ratingDate = new Date(rating.created_at);
                const oneMonthAgo = new Date();
                oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
                return ratingDate >= oneMonthAgo;
            });

            res.json({
                success: true,
                data: {
                    store,
                    stats,
                    recent_ratings: recentRatings,
                    monthly_ratings_count: monthlyRatings.length,
                    total_users_rated: ratings.length
                }
            });
        } catch (error) {
            console.error('Store owner dashboard error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    }

    // Update store information
    static async updateStore(req, res) {
        try {
            const owner_id = req.user.id;
            const { name, email, address } = req.body;

            const store = await Store.findByOwnerId(owner_id);
            if (!store) {
                return res.status(404).json({
                    success: false,
                    message: 'No store found for this owner'
                });
            }

            // Check if email is already taken by another store
            if (email !== store.email) {
                const existingStore = await Store.findByEmail(email);
                if (existingStore && existingStore.id !== store.id) {
                    return res.status(400).json({
                        success: false,
                        message: 'Email is already taken by another store'
                    });
                }
            }

            const updated = await Store.update(store.id, { name, email, address });
            if (!updated) {
                return res.status(400).json({
                    success: false,
                    message: 'Failed to update store'
                });
            }

            // Get updated store data
            const updatedStore = await Store.findById(store.id);

            res.json({
                success: true,
                message: 'Store updated successfully',
                data: { store: updatedStore }
            });
        } catch (error) {
            console.error('Update store error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    }
}

module.exports = StoreOwnerController;
