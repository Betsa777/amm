# Backend & Plutus Integration (stub)
This file explains how to integrate the frontend with a middleware that interacts with Cardano/Plutus.

Recommended stack:
- Node.js + Express middleware
- Lucid (https://github.com/spacebudz/lucid) for transaction building and signing orchestration (+ cardano-wallet or cardano-node)
- CIP-30 wallet adapters (Nami, Eternl) on the frontend to request signatures

Suggested endpoints (examples):
- `POST /api/swap` -> body: {from, to, amount, slippage} -> middleware constructs Tx to call Plutus validator -> returns tx hash
- `POST /api/addLiquidity` -> body: {poolId, amountA, amountB} -> builds and submits tx
- `POST /api/removeLiquidity` -> body: {poolId, share} -> builds tx to redeem LP tokens
- `GET /api/pools` -> returns pool metadata, reserves, TVL, fees (use on-chain queries or indexer)

Security & UX:
- Do not store private keys on the server. Use the user's CIP-30 wallet to sign transactions.
- Use Lucid or cardano-serialization-lib to build raw transactions server-side when necessary, and request signature via CIP-30.
- Provide clear gas/fee estimates and human-readable breakdowns before asking users to sign.

This project includes only frontend mock logic. Replace mock functions (executeSwap, addLiquidity, createPool) with calls to your middleware endpoints.
