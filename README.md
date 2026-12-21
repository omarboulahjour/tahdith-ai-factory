# Tahdith AI Factory

**Digitalisez sans peur.** Maquette interactive du projet innovation (semestre 5).

Démo en ligne : https://omarboulahjour.github.io/tahdith-ai-factory/

Tahdith aide les organisations marocaines à moderniser leurs services pendant que des agents IA surveillent leur code, proposent des correctifs et les font valider par un ingénieur.

> Front-end uniquement. Aucun serveur, aucun modèle d’IA et aucun outil d’analyse ne tourne derrière la maquette : les étapes sont simulées, l’organisation et les données sont fictives.

## Scénario pour le jury (3 minutes)

1. Ouvrir **Démo en direct**, garder « Injection SQL », puis **Écrire le code vulnérable** et **Commiter**.
2. Les agents détectent la faille : le score du portail passe de 92 à 60.
3. La pull request arrive avec l’explication, le diff et les tests. Descendre jusqu’à **Essayer l’attaque** pour comparer avant et après.
4. **Valider et déployer** : le score remonte à 92. Ouvrir le **tableau de bord** pour voir la tuile réparée.

Variante : **Refuser** le correctif avec un motif. L’agent prépare une nouvelle proposition.

Le bouton **Accélérer ×3** raccourcit les étapes. **Réinitialiser la démo**, en bas du menu, remet tout au départ entre deux passages.

## Écrans

| Écran | Contenu |
| --- | --- |
| Présentation | Constat, solution, comparatif, clients, offre, risques, feuille de route |
| Tableau de bord | Score par application, mosaïque des modules, correctifs à valider, activité |
| Démo en direct | Quatre failles à introduire : injection SQL, secret exposé, dépendance, XSS |
| Failles | Liste filtrable, fiche détaillée, validation ou refus d’un correctif |
| Transformer | Dématérialisation (formulaire arabe et français, signature, back-office), migration, portail mobile, capteurs et prévisions |
| Conformité | Loi 09-08, loi 05-20, directives DGSSI, rapport imprimable |
| Agents et socle | Architecture, agents, technologies envisagées |

## Lancer en local

```bash
npm install
npm run dev
```

`npm run build` vérifie les types et produit le site dans `dist/`. Chaque push sur `main` le publie sur GitHub Pages.

## Organisation du code

```
src/
  donnees/      contenus fictifs : scénarios, applications, conformité, démarches
  magasin/      état partagé (Zustand) et moteur de simulation
  composants/   zellige, éditeur, diff, graphique, pull request, navigation
  pages/        un fichier par écran, le volet Transformer dans transformer/
  styles/       couleurs, typographie et mise en page
```

React, TypeScript, Vite. Les polices sont servies avec le site, sans appel à un service externe.
