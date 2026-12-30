export function getHealth(_req, res) {
  res.status(200).json({
    status: 'ok',
    service: 'briefready-backend',
    stage: 'Stage 3 - AI Integration',
    timestamp: new Date().toISOString(),
  });
}
