/**
 * Route-to-document-title mapping for SEO and browser tab.
 */
export const TITLE_MAP = {
  '/': 'Coq Magic - Restaurant & Livraison',
  '/menu': 'Menu - Coq Magic',
  '/cart': 'Panier - Coq Magic',
  '/checkout': 'Commander - Coq Magic',
  '/reserve': 'Réservation - Coq Magic',
  '/contact': 'Contact - Coq Magic',
  '/account': 'Mon Compte - Coq Magic',
  '/login': 'Connexion - Coq Magic',
  '/signup': 'Inscription - Coq Magic',
  '/admin': 'Tableau de bord - Coq Magic',
};

/**
 * Menu filter categories for the Menu page.
 */
export const MENU_CATEGORIES = [
  { id: 'all', label: 'Tous les Plats', icon: 'all' },
  { id: 'poulet', label: 'Poulets Rôtis', icon: 'poulets' },
  { id: 'coquelet', label: 'Coquelets', icon: 'coquelets' },
  { id: 'mechoui', label: 'Méchouis', icon: 'mechouis' },
  { id: 'grillade', label: 'Grillades', icon: 'grillades' },
  { id: 'accompagnement', label: 'Accompagnements', icon: 'salades' },
  { id: 'salade', label: 'Salades', icon: 'salades' },
  { id: 'boissons', label: 'Boissons', icon: 'boissons' },
  { id: 'jus', label: 'Jus Frais', icon: 'jus' },
  { id: 'menu', label: 'Menus', icon: 'all' },
];
