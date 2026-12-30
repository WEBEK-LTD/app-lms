/**
 * 304 Leqaa, the flower shop's demo, in French (lib/demo/flowers.ts,
 * lib/demo/screens.ts): what isn't one of Studio's words, by its English.
 */
export const FLOWER_TEXTS_FR: Record<string, string> = {
  // The sign-in screen.
  "Flowers for every moment": "Des fleurs pour chaque instant",
  "Sign in to send flowers, follow your orders and keep your cards.": "Connectez-vous pour offrir des fleurs, suivre vos commandes et garder vos cartes.",
  "Sign in to send flowers with a card in your own words.": "Connectez-vous pour offrir des fleurs avec une carte écrite de vos mots.",
  // The shop's categories and the bouquets' sizes.
  "Loose stems": "Fleurs à la tige",
  "Wraps": "Emballages",
  "Add-ons": "Petits plus",
  "Size": "Taille",
  "Classic · 12 stems": "Classique · 12 tiges",
  "Deluxe · 24 stems": "Deluxe · 24 tiges",
  "Grand · 36 stems": "Grand · 36 tiges",
  "Blush hour": "L'heure rose",
};

/** Its bouquets and add-ons, by SKU: written with the demo's products (lib/demo/entries.ts). */
export const FLOWER_PRODUCTS_FR: Readonly<Record<string, { name: string; description: string }>> = {
  "LQ-101": { name: "Jardin rosé", description: "Roses poudrées, lisianthus et eucalyptus, composés le jour de la livraison et enveloppés dans notre papier rosé avec un ruban de soie.\n\nClassique compte 12 tiges, Deluxe 24 et Grand 36." },
  "LQ-102": { name: "Roses rouge velours", description: "Des roses rouge profond, rien d'autre : la façon la plus simple de le dire.\n\nClassique compte 12 tiges, Deluxe 24 et Grand 36." },
  "LQ-103": { name: "Tulipes du matin", description: "Des tulipes aux couleurs du printemps, enveloppées de papier rose. Dans un vase, elles s'ouvrent encore pendant des jours." },
  "LQ-104": { name: "Nuage de renoncules", description: "Des renoncules rose tendre et blanches, en pleine saison, avec un peu de feuillage. Chacune s'ouvre en un nuage de pétales." },
  "LQ-105": { name: "Sérénité blanche", description: "Lys blancs et roses, calmes et discrets, avec une carte pour les mots difficiles à dire." },
  "LQ-106": { name: "Petit soleil", description: "Des fleurs jaunes et blanches, lumineuses, pour une naissance ou un jour heureux, en petit bouquet lié à la main." },
  "LQ-107": { name: "Nuage bleu", description: "Du gypsophile bleu tendre, enveloppé dans un papier blanc au bord festonné." },
  "LQ-108": { name: "Élégance d'orchidée", description: "Une orchidée cattleya aux pétales violets ondulés, en pot, qui fleurit pendant des semaines avec un peu d'eau une fois par semaine." },
  "LQ-109": { name: "Champ de tournesols", description: "Des tournesols, des fleurs des champs et du gypsophile, comme cueillis en chemin." },
  "LQ-110": { name: "Pichet du jardin", description: "Des fleurs roses et blanches dans un pichet émaillé avec une étiquette écrite à la main, prêtes à offrir : pas besoin de vase." },
  "LQ-301": { name: "Rose rouge", description: "Une rose rouge profond à longue tige, vendue à la tige." },
  "LQ-302": { name: "Renoncule rosée", description: "Une renoncule rose tendre qui s'ouvre en un nuage de pétales, vendue à la tige." },
  "LQ-303": { name: "Lys blanc", description: "Un lys blanc aux boutons encore à éclore, vendu à la tige." },
  "LQ-304": { name: "Tournesol", description: "Un tournesol éclatant, vendu à la tige." },
  "LQ-305": { name: "Gypsophile", description: "Un brin de gypsophile pour étoffer le bouquet, vendu à la tige." },
  "LQ-401": { name: "Papier kraft", description: "Papier kraft naturel noué d'une ficelle." },
  "LQ-402": { name: "Papier rosé", description: "Notre papier rosé en couches légères, avec un ruban de soie." },
  "LQ-201": { name: "Vase en céramique", description: "Un vase en céramique blanche, pour un bouquet Classique ou Deluxe." },
  "LQ-202": { name: "Boîte de chocolats", description: "Une boîte de chocolats assortis pour accompagner les fleurs." },
  "LQ-203": { name: "Carte de vœux", description: "Une carte pliée avec votre message écrit à la main." },
};
