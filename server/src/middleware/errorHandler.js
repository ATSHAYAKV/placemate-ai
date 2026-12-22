import { ApiError } from '../utils/ApiError.js';

export function notFound(req, res) {
  throw new ApiError(404, `Route not found: ${req.method} ${req.path}`);
}

// Every error ends up here and leaves in the same shape: { error: { message, fields? } }
// Express recognises error handlers by their four parameters, so `next` must stay.
// eslint-disable-next-line no-unused-vars
export function errorHandler(error, req, res, next) {
  if (error instanceof ApiError) {
    return res.status(error.status).json({ error: { message: error.message, fields: error.fields } });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { message: 'The request body is not valid JSON.' } });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: { message: 'The request is too large.' } });
  }

  // Unexpected: log the details for the developer, but do not send them to the user.
  console.error(`[error] ${req.method} ${req.path}`, error);
  res.status(500).json({ error: { message: 'Something went wrong on our side. Please try again.' } });
}
