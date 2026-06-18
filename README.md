# roulette-back

Node.js + SQLite backend for the beer roulette app.

## Commands

```bash
npm install
npm run dev
```

The API starts on `http://localhost:3000` by default.

## API

- `GET /health`
- `GET /api/products`
- `POST /api/decrement`

Request body:

```json
{
  "items": [
    { "id": 1, "quantity": 1 }
  ]
}
```

Successful responses include the current product table:

```json
{
  "ok": true,
  "products": []
}
```
