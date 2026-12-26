import type { LignePanier, Produit, Tri } from "./types.ts";

export function trierProduits(produits: Produit[], tri: Tri): Produit[] {
  switch (tri) {
    case "aucun":
      return produits;
    case "prix-croissant":
      return produits.toSorted((a, b) => a.prix - b.prix);
    case "prix-decroissant":
      return produits.toSorted((a, b) => b.prix - a.prix);
    case "nom":
      return produits.toSorted((a, b) => a.nom.localeCompare(b.nom, "fr"));
    default: {
      const triNonGere: never = tri;
      throw new Error(`Tri non pris en charge : ${triNonGere}`);
    }
  }
}

export function estTri(valeur: string): valeur is Tri {
  return (
    valeur === "aucun" ||
    valeur === "prix-croissant" ||
    valeur === "prix-decroissant" ||
    valeur === "nom"
  );
}

const formateur = new Intl.NumberFormat("fr-SN", {
  style: "currency",
  currency: "XOF",
});

export function formatPrix(montant: number): string {
  return formateur.format(montant);
}

export function panierVersTexte(panier: LignePanier[]): string {
  return JSON.stringify(
    panier.map(({ produit, quantite }) => ({
      id: produit.id,
      quantite,
    })),
  );
}

function estObjet(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function texteVersPanier(
  texte: string | null,
  catalogue: Produit[],
): LignePanier[] {
  if (texte === null) {
    return [];
  }

  let donnees: unknown;
  try {
    donnees = JSON.parse(texte);
  } catch (erreur) {
    console.warn("Données du panier illisibles; panier vidé.", erreur);
    return [];
  }

  if (!Array.isArray(donnees)) {
    console.warn("Données du panier invalides; tableau attendu.");
    return [];
  }

  const lignes: unknown[] = donnees;
  const panier: LignePanier[] = [];

  for (const valeur of lignes) {
    if (!estObjet(valeur)) {
      console.warn("Ligne du panier invalide ignorée.");
      continue;
    }

    const id = valeur.id;
    const quantite = valeur.quantite;
    if (
      typeof id !== "number" ||
      !Number.isInteger(id) ||
      typeof quantite !== "number" ||
      !Number.isInteger(quantite) ||
      quantite <= 0
    ) {
      console.warn("Ligne du panier invalide ignorée.");
      continue;
    }

    const produit = catalogue.find((produit) => produit.id === id);
    if (!produit || produit.stock <= 0) {
      console.warn("Produit absent ou épuisé ignoré dans le panier.");
      continue;
    }

    const quantiteLimitee = Math.min(quantite, produit.stock);
    const ligneExistante = panier.find((ligne) => ligne.produit.id === id);
    if (ligneExistante) {
      ligneExistante.quantite = Math.min(
        ligneExistante.quantite + quantiteLimitee,
        produit.stock,
      );
    } else {
      panier.push({ produit, quantite: quantiteLimitee });
    }
  }

  return panier;
}
