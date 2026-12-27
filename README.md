# Épaules

Séances de mobilité guidées pour des épaules enroulées, 10 minutes par jour au plus. Charte ROBIN.PIQUET.

## Ce qu'il y a dedans

- `src/exercises.ts` : les 5 exercices (consignes, erreur à éviter, raison, exercice écarté, sources, doses par phase).
- `src/routines.ts` : l'ordre des séances et la limite de 600 s. `tests/protocole.test.ts` échoue si une séance la dépasse, voix comprise.
- `src/sources.ts` : les études PubMed citées dans l'app, avec leur DOI.
- `src/content.ts` : les textes de l'onglet Protocole.
- `src/timer.ts` : le chrono, calculé à partir de l'heure (il rattrape un écran verrouillé).
- `src/store-claude.ts` : stockage de la version ouverte dans Claude.

## Commandes

```bash
npm install
npm run dev            # développement
npm test               # tests
npm run build          # app installable, hors ligne → dist/
npm run build:claude   # version en une page pour un artifact Claude → dist-claude/epaules.html
```

## Données

- App installée : tout reste sur le téléphone (IndexedDB, base `epaules`).
- Version Claude : séances, mesures et réglages dans l'espace privé de la personne, dans la base de l'artifact. Seuls la séance en cours, le brouillon de mesure et l'avertissement d'écran restent sur l'appareil.

Export CSV dans Réglages, dans les deux cas.
