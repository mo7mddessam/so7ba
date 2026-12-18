const isBadId = (err) =>
  err.original?.code === '22P02' || err.parent?.code === '22P02';

export function errorHandler(err, req, res, next) {
  if (isBadId(err)) {
    return res.status(400).json({ message: 'Invalid id' });
  }

  if (err.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request body too large' });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON' });
  }

  const status = err.status || 500;
  if (status === 500) console.error(err);

  res.status(status).json({
    message: status === 500 ? 'Internal server error' : err.message,
  });
}
