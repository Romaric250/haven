# Wellness Haven Frontend

Frontend application built with Next.js, TypeScript, and Tailwind CSS.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env.local` file based on `.env.local.example`:
```bash
cp .env.local.example .env.local
```

3. Update the `NEXT_PUBLIC_API_URL` in `.env.local` with your backend API URL.

## Development

Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Project Structure

- `/src/app` - Next.js App Router pages and layouts
- `/src/app/page.tsx` - Home page
- `/src/app/layout.tsx` - Root layout
- `/src/app/globals.css` - Global styles with Tailwind directives
- `tailwind.config.ts` - Tailwind CSS configuration
- `postcss.config.js` - PostCSS configuration

## Styling

This project uses Tailwind CSS for styling. The utility-first approach allows for rapid UI development with consistent design patterns.
