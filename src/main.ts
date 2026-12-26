import "./style.css";
import { catalogue } from "./catalogue.ts";
import {
  ajouterAuPanier,
  nombreArticles,
  quantiteDans,
  retirerDuPanier,
  CODE_PROMO,
  changerQuantite,
  codeValide,
  resumeCommande,
  TAUX_REMISE,
} from "./panier";
import type { LignePanier, Produit, Tri } from "./types.ts";
import {
  estTri,
  formatPrix,
  panierVersTexte,
  texteVersPanier,
  trierProduits,
} from "./outils.ts";

const CLE_PANIER = "boutique-panier";

function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);
  if (!element) {
    throw new Error(`Élément ${selecteur} introuvable : vérifiez index.html`);
  }
  return element;
}

const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");
const listePanier = trouver<HTMLUListElement>("#lignes-panier");
const zoneTotal = trouver<HTMLElement>("#total");
const zoneSousTotal = trouver<HTMLElement>("#sous-total");
const zoneRemise = trouver<HTMLElement>("#remise");
const zoneLivraison = trouver<HTMLElement>("#livraison");
const compteur = trouver<HTMLSpanElement>("#compteur");
const champRecherche = trouver<HTMLInputElement>("#recherche");
const filtreCategorie =
  trouver<HTMLSelectElement>("#filtre-categorie");
const selectTri = trouver<HTMLSelectElement>("#tri");
const messagePanier = trouver<HTMLParagraphElement>("#message-panier-vide");
const boutonViderPanier = trouver<HTMLButtonElement>("#vider-panier");  
const formulaireCodePromo =
  trouver<HTMLFormElement>("#form-code-promo");
const champCodePromo = trouver<HTMLInputElement>("#code-promo");
const messageCodePromo = trouver<HTMLParagraphElement>("#message-code-promo");

let panier: LignePanier[] = texteVersPanier(
  localStorage.getItem(CLE_PANIER),
  catalogue,
);
let tri: Tri = "aucun";
let codePromo = "";

function produitsAffiches(): Produit[] {
  const recherche = champRecherche.value.trim().toLowerCase();
  const categorie = filtreCategorie.value;

  const produitsFiltres = catalogue.filter((produit) => {
    const categorieCorrespond =
      categorie === "toutes" || produit.categorie === categorie;
    const nomCorrespond =
      recherche === "" ||
      produit.nom.toLowerCase().includes(recherche);
    return categorieCorrespond && nomCorrespond;
  });

  return trierProduits(produitsFiltres, tri);
}

function afficherPanier(): void {
  localStorage.setItem(CLE_PANIER, panierVersTexte(panier));
  listePanier.replaceChildren(...panier.map(creerLignePanier));
  compteur.textContent = String(nombreArticles(panier));
  const panierEstVide = panier.length === 0;
  messagePanier.hidden = !panierEstVide;
  boutonViderPanier.disabled = panierEstVide;
  afficherResume();

  if (panier.length === 0) {
    const message = document.createElement("li");
    message.className = "panier-vide";
    message.textContent = "Votre panier est vide";
    listePanier.replaceChildren(message);
  }
}

function afficherResume(): void {
  const resume = resumeCommande(panier, codePromo);
  zoneSousTotal.textContent = formatPrix(resume.sousTotal);
  zoneRemise.textContent = formatPrix(resume.remise);
  zoneLivraison.textContent =
    resume.livraison === 0 ? "Offerte" : formatPrix(resume.livraison);
  zoneTotal.textContent = formatPrix(resume.total);
}


function creerLignePanier(ligne: LignePanier): HTMLLIElement {
  const element = document.createElement("li");

  const boutonMoins = document.createElement("button");
  boutonMoins.type = "button";
  boutonMoins.textContent = "-";
  boutonMoins.setAttribute(
    "aria-label",
    `Diminuer la quantité de ${ligne.produit.nom}`,
  );
  boutonMoins.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id, -1);
    afficherPanier();
    afficherCatalogue();
  });

  const quantite = document.createElement("span");
  quantite.textContent = String(ligne.quantite);

  const boutonPlus = document.createElement("button");
  boutonPlus.type = "button";
  boutonPlus.textContent = "+";
  boutonPlus.disabled = ligne.quantite >= ligne.produit.stock;
  boutonPlus.setAttribute(
    "aria-label",
    `Augmenter la quantité de ${ligne.produit.nom}`,
  );
  boutonPlus.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id, 1);
    afficherPanier();
    afficherCatalogue();
  });

  const nom = document.createElement("span");
  nom.textContent = ligne.produit.nom;

  const prixLigne = document.createElement("span");
  prixLigne.textContent = formatPrix(
    ligne.produit.prix * ligne.quantite,
  );

  const boutonRetirer = document.createElement("button");
  boutonRetirer.type = "button";
  boutonRetirer.textContent = "Retirer";
  boutonRetirer.addEventListener("click", () => {
    panier = retirerDuPanier(panier, ligne.produit.id);
    afficherPanier();
    afficherCatalogue();
  });

  element.append(
    boutonMoins,
    quantite,
    boutonPlus,
    nom,
    prixLigne,
    boutonRetirer,
  );
  return element;
}


function creerCarte(produit: Produit): HTMLElement {
  const article = document.createElement("article");
  article.className = "carte";
  const reste = produit.stock - quantiteDans(panier, produit.id);

  const titre = document.createElement("h3");
  titre.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);

  const bouton = document.createElement("button");
  bouton.type = "button";
  const ligneStock = document.createElement("p");
  ligneStock.className = "stock";

  if (produit.stock === 0) {
    ligneStock.textContent = "Rupture de stock";
    bouton.textContent = "Épuisé";
    bouton.disabled = true;
  } else if (reste === 0) {
    ligneStock.textContent = "Tout le stock est dans votre panier";
    bouton.textContent = "Stock atteint";
    bouton.disabled = true;
  } else {
    ligneStock.textContent =
      reste <= 3
        ? `Plus que ${reste} disponible(s)`
        : `En stock : ${reste}`;

    bouton.textContent = "Ajouter au panier";
    bouton.addEventListener("click", () => {
      panier = ajouterAuPanier(panier, produit);
      afficherPanier();
      afficherCatalogue();
    });
  }

  article.append(titre, prix, ligneStock, bouton);
  return article;
}

function afficherCatalogue(): void {
  const produits = produitsAffiches();
  if (produits.length === 0) {
    const message = document.createElement("p");
    message.className = "aucun-resultat";
    message.setAttribute("role", "status");
    message.textContent = "Aucun produit ne correspond à votre recherche.";
    zoneCatalogue.replaceChildren(message);
    return;
  }

  zoneCatalogue.replaceChildren(...produits.map(creerCarte));
}

champRecherche.addEventListener("input", afficherCatalogue);
filtreCategorie.addEventListener("change", afficherCatalogue);
selectTri.addEventListener("change", () => {
  const choix = selectTri.value;
  if (!estTri(choix)) {
    throw new Error(`Valeur de tri inconnue : ${choix}`);
  }

  tri = choix;
  afficherCatalogue();
});
formulaireCodePromo.addEventListener("submit", (event) => {
  event.preventDefault();

  if (codeValide(champCodePromo.value)) {
    codePromo = CODE_PROMO;
    messageCodePromo.textContent =
      `Code ${CODE_PROMO} appliqué : ${TAUX_REMISE * 100} % de remise.`;
  } else {
    codePromo = "";
    messageCodePromo.textContent = "Code inconnu.";
  }

  afficherResume();
});
boutonViderPanier.addEventListener("click", () => {
  if (!confirm("Voulez-vous vraiment vider le panier ?")) {
    return;
  }
  panier = [];
  afficherPanier();
  afficherCatalogue();
});

afficherCatalogue();
afficherPanier();
