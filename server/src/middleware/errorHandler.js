export function notFoundHandler(req, res) {
  res.status(404).json({ message: 'المسار غير موجود' });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({
    message: err.expose ? err.message : 'حدث خطأ غير متوقع في الخادم',
  });
}
