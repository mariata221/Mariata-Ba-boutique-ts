export type categorie = "vetements" | "chaussures" | "accessoires" | "maison" ;
export type Produit = {
    readonly id : number ;
    nom: string ;
    prix : number ;
    categorie : categorie ;
    stock : number ;
}
export type LignePanier = {
    produit : Produit ;
    quantite : number ;
};
export type Tri = "aucun" | "prix-croissant" | "prix-decroissant" | "nom";
export type Resume = {
  sousTotal: number;
  remise: number;
  livraison: number;
  total: number;
};
