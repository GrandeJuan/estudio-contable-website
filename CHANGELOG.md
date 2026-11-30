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

- Los componentes declaran `propTypes` (nueva dependencia `prop-types`, que exige la regla `react/prop-types`) y se quitó un import sin uso, para que el lint pase sin apagar reglas.
- `CLAUDE.md` pide correr `npm run gate` antes de commitear, en lugar de `npm run build`.
