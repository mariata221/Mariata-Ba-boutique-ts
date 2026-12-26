import type { LignePanier, Produit, Tri } from "./types.ts";

const formateur = new Intl.NumberFormat("fr-SN", { style: "currency", currency: "XOF" });

export function formatPrix(montant: number): string {
  return formateur.format(montant);
}

export function trierProduits(produits: Produit[], tri: Tri): Produit[] {
  switch (tri) {
    case "aucun":
      return produits;
    case "prix-croissant":
      return produits.toSorted((a, b) => a.prix - b.prix);
    case "prix-decroissant":
      return produits.toSorted((a, b) => b.prix - a.prix);
    case "nom":
      return produits.toSorted((a, b) => a.nom.localeCompare(b.nom));
  }
}

export function estTri(valeur: string): valeur is Tri {
  return ["aucun", "prix-croissant", "prix-decroissant", "nom"].includes(valeur);
}
// Panier -> texte (seulement id et quantité)
export function panierVersTexte(panier: LignePanier[]): string {
  return JSON.stringify(
    panier.map((l) => ({ id: l.produit.id, quantite: l.quantite }))
  );
}

// Texte -> panier, en vérifiant tout
export function texteVersPanier(texte: string | null, catalogue: Produit[]): LignePanier[] {
  if (texte === null) return [];

  let donnees: unknown;
  try {
    donnees = JSON.parse(texte);
  } catch {
    return [];
  }
  if (!Array.isArray(donnees)) return [];

  const panier: LignePanier[] = [];
    const lignes: unknown[] = donnees;
  for (const element of lignes) {
    if (typeof element !== "object" || element === null) continue;
    if (!("id" in element) || !("quantite" in element)) continue;
    const { id, quantite } = element;
    const produit = catalogue.find((p) => p.id === id);

    if (!produit || produit.stock === 0) continue;
    if (typeof quantite !== "number" || !Number.isInteger(quantite) || quantite < 1) continue;
    if (panier.some((l) => l.produit.id === produit.id)) continue;

    panier.push({ produit, quantite: Math.min(quantite, produit.stock) });
  }
  return panier;
}