// /api/health.js — health check endpoint
export default function handler(req, res) {
  res.status(200).json({
    status: 'ok',
    service: 'QuickCart Nigeria',
    version: '2.0.0',
    timestamp: new Date().toISOString(),
    ai: process.env.CLAUDE_API_KEY ? 'configured' : 'not configured'
  });
}
