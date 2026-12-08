import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, ElementRef, OnInit, computed, inject, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { Offre, Produit, ProduitsApi, TypeProduit, categories } from './produits-api';

type Dialogue = 'ajout' | 'recherche' | 'fiche' | 'suppression';
type Tri = 'nom' | 'prix' | 'remise';

@Component({
  selector: 'app-root',
  imports: [CurrencyPipe, ReactiveFormsModule],
  templateUrl: './app.html',
})
export class App implements OnInit {
  private readonly api = inject(ProduitsApi);
  private readonly panneau = viewChild.required<ElementRef<HTMLDialogElement>>('panneau');
  private chargementOffres?: Subscription;
  private chargementFiche?: Subscription;

  protected readonly categories = categories;
  protected readonly types = Object.keys(categories) as TypeProduit[];
  protected readonly offres = signal<Offre[]>([]);
  protected readonly chargement = signal(true);
  protected readonly erreur = signal('');
  protected readonly confirmation = signal('');
  protected readonly recherche = signal('');
  protected readonly categorie = signal<TypeProduit | ''>('');
  protected readonly tri = signal<Tri>('nom');
  protected readonly dialogue = signal<Dialogue>('ajout');
  protected readonly erreurDialogue = signal('');
  protected readonly traitement = signal(false);
  protected readonly produit = signal<Produit | null>(null);
  protected readonly cible = signal<{ id: number; nom: string | null } | null>(null);
  protected readonly identifiant = new FormControl<number | null>(null, [
    Validators.required,
    Validators.min(1),
    (control) => Number.isSafeInteger(control.value) ? null : { identifiant: true },
  ]);
  protected readonly formulaire = new FormGroup({
    nomCommercial: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(255), Validators.pattern(/\S/)],
    }),
    type: new FormControl<TypeProduit>('HIGH_TECH', { nonNullable: true }),
    prixAchat: new FormControl<number | null>(null, [
      Validators.required, Validators.min(0), Validators.max(9999999999999.99),
    ]),
    prixVenteInitial: new FormControl<number | null>(null, [
      Validators.required, Validators.min(0), Validators.max(9999999999999.99),
    ]),
    description: new FormControl('', {
      nonNullable: true,
      validators: Validators.maxLength(255),
    }),
  });

  protected readonly lesCategories = computed(() => new Set(this.offres().map((offre) => offre.type)).size);
  protected readonly remiseMax = computed(() => this.offres().reduce(
    (maximum, offre) => Math.max(maximum, this.remise(offre)), 0,
  ));
  protected readonly offresVisibles = computed(() => {
    const recherche = this.recherche().trim().toLocaleLowerCase('fr');
    const categorie = this.categorie();
    const tri = this.tri();
    return this.offres()
      .filter((offre) => !categorie || offre.type === categorie)
      .filter((offre) => (offre.nom ?? '').toLocaleLowerCase('fr').includes(recherche))
      .sort((a, b) => {
        if (tri === 'prix') return a.prixFinal - b.prixFinal;
        if (tri === 'remise') return this.remise(b) - this.remise(a);
        return (a.nom ?? '').localeCompare(b.nom ?? '', 'fr', { sensitivity: 'base' });
      });
  });

  ngOnInit(): void {
    this.actualiser();
  }

  protected actualiser(): void {
    this.chargementOffres?.unsubscribe();
    this.erreur.set('');
    this.chargement.set(true);
    this.chargementOffres = this.api.offres().subscribe({
      next: (offres) => {
        this.offres.set(offres);
        this.chargement.set(false);
      },
      error: () => {
        this.erreur.set('Impossible de charger les offres. Vérifiez que le backend est démarré, puis réessayez.');
        this.chargement.set(false);
      },
    });
  }

  protected remise(offre: Offre): number {
    if (offre.prixInitial <= 0) return 0;
    return Math.max(0, Math.round((1 - offre.prixFinal / offre.prixInitial) * 100));
  }

  protected reinitialiserFiltres(): void {
    this.recherche.set('');
    this.categorie.set('');
  }

  protected filtrerCategorie(valeur: string): void {
    this.categorie.set(this.types.find((type) => type === valeur) ?? '');
  }

  protected trier(valeur: string): void {
    if (valeur === 'nom' || valeur === 'prix' || valeur === 'remise') this.tri.set(valeur);
  }

  protected ouvrir(mode: Dialogue): void {
    this.erreurDialogue.set('');
    this.dialogue.set(mode);
    const panneau = this.panneau().nativeElement;
    if (!panneau.open) panneau.showModal();
  }

  protected fermer(): void {
    this.chargementFiche?.unsubscribe();
    this.traitement.set(false);
    this.panneau().nativeElement.close();
  }

  protected demanderFermeture(event?: Event): void {
    event?.preventDefault();
    if (this.traitement() && this.dialogue() !== 'fiche') return;
    this.fermer();
  }

  protected ajouter(): void {
    const { nomCommercial, type, prixAchat, prixVenteInitial, description } = this.formulaire.getRawValue();
    if (this.traitement() || this.formulaire.invalid || prixAchat === null || prixVenteInitial === null) {
      this.formulaire.markAllAsTouched();
      return;
    }

    this.traitement.set(true);
    this.erreurDialogue.set('');
    this.api.creer({
      nomCommercial: nomCommercial.trim(),
      type,
      prixAchat,
      prixVenteInitial,
      description: description.trim(),
    }).subscribe({
      next: () => {
        this.formulaire.reset();
        this.reinitialiserFiltres();
        this.confirmer('Le produit a été ajouté.');
      },
      error: () => this.echec('Impossible d’ajouter le produit. Actualisez le catalogue avant de réessayer.'),
    });
  }

  protected rechercherProduit(): void {
    const id = this.identifiant.value;
    if (this.identifiant.valid && id !== null) this.consulter(id);
  }

  protected consulter(id: number): void {
    this.chargementFiche?.unsubscribe();
    this.produit.set(null);
    this.traitement.set(true);
    this.ouvrir('fiche');
    this.chargementFiche = this.api.produit(id).subscribe({
      next: (produit) => {
        this.produit.set(produit);
        this.traitement.set(false);
      },
      error: (erreur: HttpErrorResponse) => this.echec(
        erreur.status === 404
          ? 'Aucun produit ne correspond à cet identifiant.'
          : `Impossible de récupérer le produit #${id}. Vérifiez son identifiant ou réessayez plus tard.`,
      ),
    });
  }

  protected confirmerSuppression(id: number, nom: string | null): void {
    this.cible.set({ id, nom });
    this.ouvrir('suppression');
  }

  protected supprimer(): void {
    const cible = this.cible();
    if (!cible || this.traitement()) return;

    this.traitement.set(true);
    this.erreurDialogue.set('');
    this.api.supprimer(cible.id).subscribe({
      next: () => {
        this.offres.update((offres) => offres.filter((offre) => offre.id !== cible.id));
        this.confirmer('Le produit a été supprimé.');
      },
      error: () => this.echec('Impossible de supprimer le produit. Réessayez ou actualisez le catalogue.'),
    });
  }

  private confirmer(message: string): void {
    this.fermer();
    this.confirmation.set(message);
    this.actualiser();
  }

  private echec(message: string): void {
    this.traitement.set(false);
    this.erreurDialogue.set(message);
  }
}
