import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

export const categories = {
  HIGH_TECH: 'High-tech',
  LIVRE: 'Livres',
  MODE: 'Mode',
  ELECTROMENAGER: 'Électroménager',
  AUTRE: 'Autre',
} as const;

export type TypeProduit = keyof typeof categories;

export interface NouveauProduit {
  nomCommercial: string;
  type: TypeProduit;
  prixAchat: number;
  prixVenteInitial: number;
  description: string;
}

export interface Produit {
  id: number;
  nomCommercial: string | null;
  type: TypeProduit | null;
  prixAchat: number | null;
  prixVenteInitial: number | null;
  description: string | null;
}

export interface Offre {
  id: number;
  nom: string | null;
  type: TypeProduit;
  prixInitial: number;
  prixFinal: number;
}

@Injectable({ providedIn: 'root' })
export class ProduitsApi {
  private readonly http = inject(HttpClient);
  private readonly url = '/produits';
  private readonly options = { timeout: 10000 };

  offres() {
    return this.http.get<Offre[]>(`${this.url}/blackfriday`, this.options);
  }

  produit(id: number) {
    return this.http.get<Produit>(`${this.url}/${id}`, this.options);
  }

  creer(produit: NouveauProduit) {
    return this.http.post<Produit>(this.url, produit, this.options);
  }

  supprimer(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`, this.options);
  }
}
