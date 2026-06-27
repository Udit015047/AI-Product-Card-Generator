/**
 * Validates payload schema for AI concept generation request.
 */
export function validateGenerateRequest(req, res, next) {
  const { idea } = req.body;

  if (idea === undefined) {
    return res.status(400).json({
      success: false,
      message: 'Invalid request payload. The "idea" field is required.'
    });
  }

  if (typeof idea !== 'string') {
    return res.status(400).json({
      success: false,
      message: 'Invalid request payload. The "idea" field must be a text string.'
    });
  }

  const trimmed = idea.trim();

  if (trimmed.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Startup idea description cannot be empty.'
    });
  }

  if (trimmed.length < 5) {
    return res.status(400).json({
      success: false,
      message: 'Startup idea is too brief. Please describe your concept using at least 5 characters.'
    });
  }

  if (trimmed.length > 300) {
    return res.status(400).json({
      success: false,
      message: 'Startup idea description exceeds the maximum length of 300 characters.'
    });
  }

  // Update req.body with trimmed value
  req.body.idea = trimmed;
  next();
}
