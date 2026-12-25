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
