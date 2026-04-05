/**
 * Formats standard success responses for the API.
 */
const sendResponse = (res, statusCode, message, data = null) => {
  const responsePayload = {
    success: true,
    message,
  };

  if (data) {
    responsePayload.data = data;
  }

  return res.status(statusCode).json(responsePayload);
};

module.exports = sendResponse;