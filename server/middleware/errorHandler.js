export function errorHandler(error, _request, response, _next) {
  const status = error.statusCode || error.status || 500;
  const message =
    status >= 500
      ? 'An unexpected server error occurred'
      : error.message || 'Request failed';

  response.status(status).json({
    success: false,
    message,
  });
}

