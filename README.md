# Mini-boutique

Une mini-boutique en TypeScript avec un catalogue, une recherche, un filtre par
catégorie et un panier.

## Installation

```bash
npm install
```

## Démarrage

```bash
npm run dev
```

## Build

```bash
npm run build
```

## Partie 2

La boutique permet de :

- rechercher des produits et filtrer par catégorie ;
- trier le catalogue par ordre initial, prix ou nom ;
- ajouter des produits au panier sans dépasser le stock, puis ajuster ou retirer
  les quantités ;
- retrouver le panier après rechargement de la page ;
- consulter le sous-total, la remise, la livraison et le total de la commande.

Code promo de test : `TERANGA10` (10 % de remise sur le sous-total). Il est
accepté en minuscules et avec des espaces autour. La livraison coûte 2 000 F,
est offerte à partir de 30 000 F après remise, et est gratuite quand le panier
est vide.
