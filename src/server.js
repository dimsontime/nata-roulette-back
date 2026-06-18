import cors from 'cors';
import express from 'express';
import { decrementProducts, listProducts } from './db.js';

const app = express();
const port = Number(process.env.PORT ?? 3000);
const corsOrigin = process.env.CORS_ORIGIN ?? '*';

app.use(cors({ origin: corsOrigin }));
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/products', (_req, res) => {
  res.json({ products: listProducts() });
});

app.post('/api/decrement', (req, res, next) => {
  try {
    const items = Array.isArray(req.body?.items) ? req.body.items : null;

    if (!items?.length) {
      return res.status(400).json({ ok: false, message: 'Передайте items: [{ id, quantity }]' });
    }

    const products = decrementProducts(items);
    res.json({ ok: true, products });
  } catch (error) {
    next(error);
  }
});

app.use((error, _req, res, _next) => {
  const status = error.status ?? 500;
  res.status(status).json({
    ok: false,
    message: error.message ?? 'Internal Server Error'
  });
});

app.listen(port, () => {
  console.log(`Roulette backend listening on http://localhost:${port}`);
});
