# BookCatalog

A responsive book catalog built with HTML, CSS, and TypeScript. The application loads books from the Open Library Search API and supports debounced search, category filtering, loading/error/empty states, retry, adding custom books, browser storage, a responsive navigation menu, and light/dark themes.

## Requirements

- Node.js 20 or newer
- npm

## Installation

```bash
npm install
```

Create your local environment file by copying `.env.example` to `.env.local`:

```bash
copy .env.example .env.local
```

Open Library Search API does not require an API key. The environment variable stores the API base URL, so no secret key is needed.

## Run the development server

```bash
npm run dev
```

Open the local URL printed by Vite in your terminal.

## Type checking

```bash
npm run type-check
```

## Production build

```bash
npm run build
```

The production files are generated in the `dist` directory.

## Preview the production build

```bash
npm run preview
```

## API integration

- `js/api.ts` contains the asynchronous Open Library request and converts API records into the application's `Book` model.
- `js/types.ts` defines interfaces for the Open Library response and book records.
- Search requests are sent to the API after a 400 ms debounce.
- The interface displays loading, error with retry, and empty-result states.
- The API base URL is configured through `VITE_OPEN_LIBRARY_API_URL`.
- `.env.local` is ignored by Git. `.env.example` is safe to commit.

API documentation: https://openlibrary.org/dev/docs/api/search

## TypeScript configuration

The project uses TypeScript with `strict: true`. API data and application data are described by interfaces. Storage helpers use generics and validate parsed data before returning it. The project does not use the `any` type.

## Project structure

```text
BookCatalog/
├── img/
├── js/
│   ├── api.ts
│   ├── data.ts
│   ├── filters.ts
│   ├── form.ts
│   ├── menu.ts
│   ├── render.ts
│   ├── storage.ts
│   ├── theme.ts
│   ├── types.ts
│   └── validation.ts
├── .env.example
├── index.html
├── package.json
├── script.ts
├── style.css
├── tsconfig.json
└── vite.config.ts
```
