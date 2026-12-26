import "./style.css";
import { catalogue } from "./catalogue.ts";
import { formatPrix, trierProduits, estTri,panierVersTexte, texteVersPanier } from "./outils.ts";
import type { LignePanier, Produit, Tri } from "./types.ts";
import { ajouterAuPanier, retirerDuPanier, nombreArticles, resumeCommande, codeValide, CODE_PROMO, quantiteDans, changerQuantite } from "./panier.ts";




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
const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");
const messageVide = trouver<HTMLParagraphElement>("#panier-vide");
const boutonVider = trouver<HTMLButtonElement>("#vider");
const choixTri = trouver<HTMLSelectElement>("#tri");
const formPromo = trouver<HTMLFormElement>("#form-promo");
const champCode = trouver<HTMLInputElement>("#code-promo");
const messageCode = trouver<HTMLParagraphElement>("#message-code");
const zoneSousTotal = trouver<HTMLSpanElement>("#sous-total");
const zoneRemise = trouver<HTMLSpanElement>("#remise");
const zoneLivraison = trouver<HTMLSpanElement>("#livraison");

function creerCarte(produit: Produit): HTMLElement {
  const carte = document.createElement("article");
  carte.className = "carte";

  const titre = document.createElement("h3");
  titre.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);

  const info = document.createElement("p");
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.textContent = "Ajouter au panier";

  const reste = produit.stock - quantiteDans(panier, produit.id);

  if (produit.stock === 0) {
    info.textContent = "Rupture de stock";
    bouton.textContent = "Épuisé";
    bouton.disabled = true;
  } else if (reste === 0) {
    info.textContent = "Tout le stock est dans votre panier";
    bouton.textContent = "Stock atteint";
    bouton.disabled = true;
  } else if (reste <= 3) {
    info.textContent = `Plus que ${reste} disponible(s)`;
  } else {
    info.textContent = `En stock : ${reste}`;
  }

  bouton.addEventListener("click", () => {
    panier = ajouterAuPanier(panier, produit);
    afficherPanier();
    afficherCatalogue();
  });

  carte.append(titre, prix, info, bouton);
  return carte;
}

// function afficherCatalogue(): void {
//   zoneCatalogue.replaceChildren(...catalogue.map(creerCarte));
// }






const CLE = "boutique-panier";
let panier: LignePanier[] = texteVersPanier(localStorage.getItem(CLE), catalogue);
let tri: Tri = "aucun";
let codePromo = "";
function creerBouton(texte: string, action: () => void): HTMLButtonElement {
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.textContent = texte;
  bouton.addEventListener("click", action);
  return bouton;
}

function creerLignePanier(ligne: LignePanier): HTMLLIElement {
  const li = document.createElement("li");
  const id = ligne.produit.id;

  const moins = creerBouton("-", () => {
    panier = changerQuantite(panier, id, -1);
    afficherPanier();
  });

  const plus = creerBouton("+", () => {
    panier = changerQuantite(panier, id, 1);
    afficherPanier();
  });
  plus.disabled = ligne.quantite >= ligne.produit.stock;

  const retirer = creerBouton("Retirer", () => {
    panier = retirerDuPanier(panier, id);
    afficherPanier();
  });

  const sousTotal = formatPrix(ligne.produit.prix * ligne.quantite);

  li.append(moins, ` ${ligne.quantite} `, plus, ` ${ligne.produit.nom} : ${sousTotal} `, retirer);
  return li;
}

// Met à jour le panier sur la page
function afficherPanier(): void {
    localStorage.setItem(CLE, panierVersTexte(panier));
  listePanier.replaceChildren(...panier.map(creerLignePanier));
    const resume = resumeCommande(panier, codePromo);
  zoneSousTotal.textContent = formatPrix(resume.sousTotal);
  zoneRemise.textContent = formatPrix(resume.remise);
  zoneLivraison.textContent =
    resume.livraison === 0 ? "Offerte" : formatPrix(resume.livraison);
  zoneTotal.textContent = formatPrix(resume.total);
  compteur.textContent = String(nombreArticles(panier));
    messageVide.hidden = panier.length > 0;
  boutonVider.disabled = panier.length === 0;
  afficherCatalogue();
}
afficherPanier();



// Choisit les produits à montrer
function produitsAffiches(): Produit[] {
  const texte = champRecherche.value.trim().toLowerCase();
  const categorie = filtreCategorie.value;

  const resultat = catalogue.filter(
    (produit) =>
      (categorie === "toutes" || produit.categorie === categorie) &&
      produit.nom.toLowerCase().includes(texte)
  );
    return trierProduits(resultat, tri);
}

function afficherCatalogue(): void {
  const produits = produitsAffiches();

  if (produits.length === 0) {
    const message = document.createElement("p");
    message.textContent = "Aucun produit ne correspond à votre recherche.";
    zoneCatalogue.replaceChildren(message);
    return;
  }

  zoneCatalogue.replaceChildren(...produits.map(creerCarte));
}

champRecherche.addEventListener("input", afficherCatalogue);
filtreCategorie.addEventListener("change", afficherCatalogue);

boutonVider.addEventListener("click", () => {
  if (confirm("Voulez-vous vider le panier ?")) {
    panier = [];
    choixTri.addEventListener("change", () => {
  if (estTri(choixTri.value)) {
    tri = choixTri.value;
    afficherCatalogue();
  }
});
formPromo.addEventListener("submit", (event) => {
  event.preventDefault(); // empêche la page de se recharger
  codePromo = champCode.value;
  messageCode.textContent = codeValide(codePromo)
    ? `Code ${CODE_PROMO} appliqué : 10 % de remise.`
    : "Code inconnu.";
  afficherPanier();
});
    afficherPanier();
  }
});



