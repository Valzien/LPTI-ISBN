# Toko Unpam Press

Web toko buku Unpam Press (pembeli + admin toko). Terpisah dari web ISBN di
`../frontend`, tetapi memakai backend dan akun yang sama.

**Status: ditunda.** API toko mati selama `STORE_ENABLED=false` di backend.

```bash
cp .env.example .env.local
npm install
npm run dev -- -p 3001
```

- `/` diarahkan ke `/toko`, `/admin` ke `/admin/toko`.
- Komponen UI dasar disalin dari `../frontend` dan boleh berkembang sendiri.
- Panduan desain: `../frontend/DESIGN.md`. Kebutuhan toko: `../docs/TOKO.md`.
