# Full Stack Open

Exercises for the Full Stack Open course.

## Parts

- `part0/`: fundamentals of web apps
- `part1/`: courseinfo, unicafe, anecdotes
- `part2/`: courseinfo, phonebook, countries
- `part3/phonebook-backend/`: Express + MongoDB phonebook backend (serves the built frontend from `dist/`)
- `part4/bloglist/`: Blog list backend with users, token authentication, and automated tests
- `part5/bloglist-frontend/`: React frontend for the blog list application (login, routing, styled-components, Vitest tests)
- `part5/e2e-tests/`: Playwright end-to-end tests for the blog list application

## Online application

- Phonebook: https://fullstackopen-phonebook-m0r0.onrender.com

The Part 3 backend is deployed on Render and uses MongoDB Atlas. The production frontend build is included in `part3/phonebook-backend/dist/`.

## Local development

```bash
cd part3/phonebook-backend
npm install
npm run dev
```

The backend needs `MONGODB_URI` in a local `.env` file (see `.env.example`).

Part 4 tests:

```bash
cd part4/bloglist
npm install
npm test
```

Part 5 frontend unit tests:

```bash
cd part5/bloglist-frontend
npm install
npm test
```

Part 5 end-to-end tests (requires the Part 4 backend in test mode and the frontend dev server):

```bash
cd part4/bloglist && npm run start:test
cd part5/bloglist-frontend && npm run dev
cd part5/e2e-tests && npm install && npm test
```

For the Part 2 phonebook frontend in development mode:

```bash
cd part2/phonebook
npm install
npm run dev
```
