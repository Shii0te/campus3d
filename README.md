# IUT 3D — visite interactive de campus

Une visite de l'IUT en 3D temps réel, directement dans le navigateur, inspirée des jeux vidéo : on explore les lieux à pied ou en voiture et on entre dans certains bâtiments.

> Projet personnel en cours de développement.

![Écran d'accueil de IUT 3D](docs/accueil.png)

## Fonctionnalités

- Déplacement libre à pied (marche, sprint, saut) et conduite d'un véhicule
- Intérieurs de bâtiments accessibles par des points de téléportation
- Jouable au clavier et à la souris, à la manette ou avec des commandes tactiles
- Menu pause, écran de chargement et formulaire de signalement de bug

## Technologies

React · Vite · Three.js · React Three Fiber · drei · Rapier (physique) · Blender (modèles)

## Lancer le projet

Prérequis : Node.js 20.19 ou plus récent.

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:5173.

## Contrôles (clavier et souris)

| Touche | Action |
|---|---|
| `Z` `Q` `S` `D` | Se déplacer / conduire |
| Souris | Regarder autour |
| `Maj` | Sprint |
| `Espace` | Sauter |
| `E` | Monter dans un véhicule |
| `P` / `Échap` | Pause |

## Structure

```
src/
  pages/        accueil et scène de jeu
  components/   joueur, voiture, carte, intérieurs, manette, commandes tactiles
  data/         points de téléportation
public/         modèles 3D (.glb) et images
```
