import "./style.css";
import { catalogue } from "./catalogue.ts";
import {
  ajouterAuPanier,
  nombreArticles,
  quantiteDans,
  retirerDuPanier,
  totalPanier,
} from "./panier";
import type { LignePanier, Produit } from "./types.ts";
import { formatPrix } from "./outils.ts";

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
const compteur = trouver<HTMLSpanElement>("#compteur");
const champRecherche = trouver<HTMLInputElement>("#recherche");
const filtreCategorie =
  trouver<HTMLSelectElement>("#filtre-categorie");
const messagePanier = trouver<HTMLParagraphElement>("#message-panier-vide");
const boutonViderPanier = trouver<HTMLButtonElement>("#vider-panier");  

let panier: LignePanier[] = [];

function produitsAffiches(): Produit[] {
  const recherche = champRecherche.value.trim().toLowerCase();
  const categorie = filtreCategorie.value;

  return catalogue.filter((produit) => {
    const categorieCorrespond =
      categorie === "toutes" || produit.categorie === categorie;
    const nomCorrespond =
      recherche === "" ||
      produit.nom.toLowerCase().includes(recherche);
    return categorieCorrespond && nomCorrespond;
  });
}

function afficherPanier(): void {
  listePanier.replaceChildren(...panier.map(creerLignePanier));
  zoneTotal.textContent = formatPrix(totalPanier(panier));
  compteur.textContent = String(nombreArticles(panier));
  const panierEstVide = panier.length === 0;
  messagePanier.hidden = !panierEstVide;
  boutonViderPanier.disabled = panierEstVide;
  zoneTotal.textContent = formatPrix(totalPanier(panier));
  compteur.textContent = String(nombreArticles(panier));

  if (panier.length === 0) {
    const message = document.createElement("li");
    message.className = "panier-vide";
    message.textContent = "Votre panier est vide";
    listePanier.replaceChildren(message);
  }
}

function creerLignePanier(ligne: LignePanier): HTMLLIElement {
  const element = document.createElement("li");
  const texte = document.createElement("span");
  texte.textContent =
    `${ligne.quantite} x ${ligne.produit.nom} : ` +
    formatPrix(ligne.produit.prix * ligne.quantite);

  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.textContent = "Retirer";
  bouton.addEventListener("click", () => {
    panier = retirerDuPanier(panier, ligne.produit.id);
    afficherPanier();
    afficherCatalogue();
  });

  element.append(texte, bouton);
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
