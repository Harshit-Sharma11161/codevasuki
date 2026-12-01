export const success = (res, message, data = {}, status = 200) =>
  res.status(status).json({ success: true, message, data });

export const failure = (res, status, message, code = 'REQUEST_FAILED', details) =>
  res.status(status).json({
    success: false,
    message,
    error: { code, ...(details ? { details } : {}) }
  });
