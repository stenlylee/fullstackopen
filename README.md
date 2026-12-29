# Full Stack Open

Exercises for the Full Stack Open course.

## Parts

- `part0/`: fundamentals of web apps
- `part1/`: courseinfo, unicafe, anecdotes
- `part2/`: courseinfo, phonebook, countries
- `part3/phonebook-backend/`: Express + MongoDB phonebook backend (serves the built frontend from `dist/`)
- `part4/bloglist/`: Blog list backend with users, token authentication, and automated tests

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

For the Part 2 phonebook frontend in development mode:

```bash
cd part2/phonebook
npm install
npm run dev
```
