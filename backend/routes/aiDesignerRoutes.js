const express = require('express');
const router = express.Router();
const { generateImage } = require('../controllers/aiDesignerController');

// POST /api/ai-designer
// Body: { prompt: string, style?: string, imageSize?: '1024x1024'|'2048x2048', imageUrl?: string }
router.post('/', generateImage);

// Simple health check to verify the route is registered
router.get('/test', (req, res) => res.json({ ok: true, route: '/api/ai-designer' }));

module.exports = router;
