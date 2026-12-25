export type categorie = "vetements" | "chaussures" | "accessoires" | "maison" ;
export type produit = {
    readonly id : number ;
    nom: string ;
    prix : number ;
    categorie : categorie ;
    stock : number ;
}
export type lignePanier = {
    produit : produit ;
    quantite : number ;
};
