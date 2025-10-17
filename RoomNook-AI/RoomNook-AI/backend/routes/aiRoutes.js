const express = require('express');
const { body, query } = require('express-validator');
const {
  chatWithAI,
  getRecommendations,
  getCompatibilityAnalysis,
  getPerfectMatchScore
} = require('../controllers/aiController');
const { authenticateToken, requireStudent, optionalAuth } = require('../middleware/authMiddleware');

const router = express.Router();

// Validation rules
const chatValidation = [
  body('query').notEmpty().withMessage('Query is required')
];

const recommendationsValidation = [
  query('limit').optional().isInt({ min: 1, max: 20 }).withMessage('Limit must be between 1 and 20')
];

const perfectMatchValidation = [
  query('pgId').isInt().withMessage('Valid PG ID required'),
  query('roommateId').optional().isInt().withMessage('Valid roommate ID required'),
  query('messId').optional().isInt().withMessage('Valid mess ID required')
];

// Public routes
router.post('/assistant', optionalAuth, chatValidation, chatWithAI);

// Protected routes (require student authentication)
router.get('/recommendations', authenticateToken, requireStudent, recommendationsValidation, getRecommendations);
router.get('/compatibility/:roommateId', authenticateToken, requireStudent, getCompatibilityAnalysis);
router.get('/perfect-match-score', authenticateToken, requireStudent, perfectMatchValidation, getPerfectMatchScore);

module.exports = router;
