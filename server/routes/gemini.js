import { Router } from 'express';
import { generate, getStatus, testConnection } from '../controllers/geminiController.js';
import { validateGenerateRequest } from '../middleware/validateRequest.js';

const router = Router();

// Retrieve server configuration status
router.get('/status', getStatus);

// Generate AI startup concept card
router.post('/generate', validateGenerateRequest, generate);

// Validate environment variables and live endpoint
router.post('/test-connection', testConnection);

export default router;
