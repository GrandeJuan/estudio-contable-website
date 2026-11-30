# Changelog

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/).

## [Unreleased]

### Added

- Gate de verdad (`npm run gate`): encadena `lint`, `build` y `smoke`, y corre igual en la fábrica, en cada commit y en cada PR.
- `npm run lint`: ESLint con configuración flat (reglas recomendadas de JS, `react` y `react-hooks`) sobre `src/`, con `--max-warnings 0`.
- `npm run smoke` (`scripts/smoke.mjs`): lee `dist/` después del build y falla si a alguna página prerenderizada (la home y cada `/servicio/{id}` de `contenido.js`) le falta el HTML, tiene `<title>` o `description` vacíos o repetidos, un `canonical` incorrecto, un número de `<h1>` distinto de uno o JSON-LD inválido; también falla si `dist/sitemap.xml` no lista exactamente esas rutas.
- Pre-commit con `husky` + `lint-staged`: corre ESLint sobre los `.js`/`.jsx` en stage (no corre el build). El script `prepare` instala husky con `npm ci`.
- CI en `.github/workflows/gate.yml`: `npm ci` y `npm run gate` con Node 24 en cada `pull_request` y en cada `push` a `main`.

### Changed

- Dependencias al día: React 19, Vite 8, `@vitejs/plugin-react` 6, `@vercel/analytics` 2, `@vercel/speed-insights` 2, `vite-react-ssg` 0.9.3 y las menores/parches. `npm audit --omit=dev` ya no marca vulnerabilidades altas ni críticas, y el build ya no muestra el aviso de React sobre `fetchPriority`.
- El mail del estudio ya no se publica en texto plano: `contenido.js` lo guarda en partes (`estudio.emailPartes`) y `EmailLink` (con `src/lib/email.js`) arma el `mailto:` al hacer click y completa el texto visible recién en el navegador. Aplica en Contacto, Footer, Servicios, detalle de servicio, Equipo y el modal de consulta; asunto y cuerpo no cambian.
- `npm run smoke` también falla si la dirección del estudio aparece en cualquier archivo de texto de `dist/`.
- Quedan 3 vulnerabilidades moderadas en `react-router` 6: el arreglo está solo en react-router 7, que `vite-react-ssg` no soporta (peer `react-router-dom ^6`). Tampoco se suben `eslint`/`@eslint/js` a 10, porque `eslint-plugin-react` 7.37.5 no los soporta.
- Los componentes declaran `propTypes` (nueva dependencia `prop-types`, que exige la regla `react/prop-types`) y se quitó un import sin uso, para que el lint pase sin apagar reglas.
- `CLAUDE.md` pide correr `npm run gate` antes de commitear, en lugar de `npm run build`.

### Removed

- El campo `email` del JSON-LD de la home (`src/seo.js`); teléfono, WhatsApp y dirección postal quedan como estaban.
