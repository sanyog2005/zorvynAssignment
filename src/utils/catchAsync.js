/**
 * Wraps async functions to handle promise rejections.
 * Eliminates the need for repetitive try/catch blocks in controllers.
 */
const catchAsync = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = catchAsync;