# EcoTrack — Carbon Footprint Awareness Platform

A frontend-only carbon footprint awareness platform built with **React 18**, **TypeScript (strict)**, **Vite**, and **Tailwind CSS**.

Track, understand, and reduce your carbon footprint — all running client-side in the browser.

## Getting Started

```bash
npm install
npm run dev
```

## Scripts

| Command          | Description                    |
| ---------------- | ------------------------------ |
| `npm run dev`    | Start Vite dev server          |
| `npm run build`  | Type-check and production build|
| `npm run lint`   | Run ESLint                     |
| `npm run format` | Format code with Prettier      |
| `npm run preview`| Preview production build       |

## Tech Stack

- **Vite** — lightning-fast HMR and bundling
- **React 18** — functional components and hooks
- **TypeScript** — strict mode enabled
- **Tailwind CSS** — utility-first styling
- **React Router v6** — client-side routing
- **ESLint + Prettier** — code quality and formatting

## Project Structure

```
src/
├── components/   # Shared, reusable UI components
├── features/     # Feature-specific components and logic
├── hooks/        # Custom React hooks
├── lib/          # Pure logic utilities (no React)
├── data/         # Static data, constants, seed datasets
├── types/        # Shared TypeScript type definitions
└── pages/        # Top-level route pages
```

## License

MIT
