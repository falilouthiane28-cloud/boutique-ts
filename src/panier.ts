import type { LignePanier, Produit } from "./types.ts";

export function ajouterAuPanier(
  panier: LignePanier[],
  produit: Produit,
): LignePanier[] {
  if (quantiteDans(panier, produit.id) >= produit.stock) {
    return panier;
  }

  const ligneExistante = panier.find((ligne) => ligne.produit.id === produit.id);
  if (!ligneExistante) {
    return [...panier, { produit, quantite: 1 }];
  }

  return panier.map((ligne) =>
    ligne.produit.id === produit.id
      ? { ...ligne, quantite: ligne.quantite + 1 }
      : ligne,
  );
}

export function retirerDuPanier(
  panier: LignePanier[],
  id: number,
): LignePanier[] {
  return panier.filter((ligne) => ligne.produit.id !== id);
}

export function nombreArticles(panier: LignePanier[]): number {
  return panier.reduce((total, ligne) => total + ligne.quantite, 0);
}

export function totalPanier(panier: LignePanier[]): number {
  return panier.reduce(
    (total, ligne) => total + ligne.produit.prix * ligne.quantite,
    0,
  );
}

export function quantiteDans(
  panier: LignePanier[],
  idProduit: number,
): number {
  const ligne = panier.find((ligne) => ligne.produit.id === idProduit);
  return ligne?.quantite ?? 0;
}
export function changerQuantite(
  panier: LignePanier[],
  idProduit: number,
  ecart: number,
): LignePanier[] {
  return panier
    .map((ligne) => {
      if (ligne.produit.id !== idProduit) {
        return ligne;
      }

      const quantite = Math.min(
        ligne.quantite + ecart,
        ligne.produit.stock,
      );

      return { ...ligne, quantite };
    })
    .filter((ligne) => ligne.quantite > 0);
}