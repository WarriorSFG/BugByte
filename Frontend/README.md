# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

 * AgricultureDashboard.jsx
 * - React functional component (default export)
 * - Tailwind classes used for styling (no Tailwind import required here)
 
 * Usage (Create React App / Vite / Next.js):
 * 1) Put this file under `src/components/AgricultureDashboard.jsx` or a page file.
 * 2) Import and render it from App.jsx, pages/index.jsx, or a Next.js route.
 * 3) Make sure Tailwind is configured in your project to see styling.
 * 4) Have your Node backend running at http://localhost:3000 with the /get-token and /predict endpoints.
 
 * Fix for "useState is not a function or its return value is not iterable":
 * - Ensure your file imports useState: `import React, { useState } from 'react'` (done here).
 * - Ensure React v16.8+ is installed (hooks introduced in 16.8).
 