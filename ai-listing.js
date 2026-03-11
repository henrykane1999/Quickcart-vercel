// /api/ai-listing.js — Vercel Serverless Function
// Generates product listings using Claude AI

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { product, store } = req.body;
  const apiKey = process.env.CLAUDE_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: 'AI not configured.' });
  }

  if (!product) {
    return res.status(400).json({ error: 'Product name or URL required.' });
  }

  const prompt = `You are a Nigerian e-commerce product data expert. Given this product: "${product}", generate a complete deal listing for the Nigerian market.

Return ONLY valid JSON (no markdown, no preamble) with these exact fields:
{
  "name": "full product name",
  "brand": "brand name",
  "category": "one of: Smartphones/Laptops/Gaming/Electronics/Accessories/Appliances/Fashion",
  "price": estimated_NGN_price_as_number,
  "originalPrice": slightly_higher_NGN_price_as_number,
  "store": "${store || 'Jumia'}",
  "storeUrl": "best relevant Nigerian store URL",
  "tag": "one of: HOT/NEW/SALE/LIMITED or empty string",
  "quantity": 10,
  "description": "2 sentence product description highlighting key features",
  "keySpecs": ["spec1", "spec2", "spec3"]
}
Use current Nigerian market rates (USD to NGN ~1600). Prices must be realistic.`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 600,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();
    const text = data.content?.[0]?.text || '';
    const clean = text.replace(/```json|```/g, '').trim();
    const listing = JSON.parse(clean);
    return res.status(200).json({ listing });
  } catch (err) {
    console.error('AI listing error:', err);
    return res.status(500).json({ error: 'Failed to generate listing.' });
  }
}
