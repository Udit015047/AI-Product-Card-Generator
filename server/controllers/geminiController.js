import * as geminiService from '../services/geminiService.js';
import { env } from '../config/env.js';

/**
 * Endpoint: POST /api/generate
 * Takes startup description, calls the AI service layer, and returns conceptual assets.
 */
export async function generate(req, res, next) {
  try {
    const { idea } = req.body;
    const concept = await geminiService.generateStartupConcept(idea);

    res.status(200).json({
      success: true,
      data: concept
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Endpoint: GET /api/status
 * Informs the client whether the server is active and has a configured API Key.
 */
export function getStatus(req, res) {
  const isConfigured = !!env.geminiApiKey && 
                       env.geminiApiKey !== 'AIzaSyYourKeyHere' && 
                       (env.geminiApiKey.toLowerCase().startsWith('aiza') || env.geminiApiKey.toLowerCase().startsWith('aq.'));
  
  res.status(200).json({
    success: true,
    status: 'online',
    configured: isConfigured
  });
}

/**
 * Endpoint: POST /api/test-connection
 * Triggers a secure test call to verify if the server's GEMINI_API_KEY is active and valid.
 */
export async function testConnection(req, res) {
  const isConfigured = !!env.geminiApiKey && 
                       env.geminiApiKey !== 'AIzaSyYourKeyHere' && 
                       (env.geminiApiKey.toLowerCase().startsWith('aiza') || env.geminiApiKey.toLowerCase().startsWith('aq.'));
  
  if (!isConfigured) {
    return res.status(400).json({
      success: false,
      message: 'GEMINI_API_KEY is not defined or is active placeholder in the server\'s .env file.'
    });
  }

  try {
    // Make a lightweight test request
    await geminiService.generateStartupConcept('Test Connection ping');
    res.status(200).json({
      success: true,
      message: 'Connection successful. Server is active and API key has been verified.'
    });
  } catch (err) {
    res.status(520).json({
      success: false,
      message: `Google API rejected the test ping: ${err.message}`
    });
  }
}
