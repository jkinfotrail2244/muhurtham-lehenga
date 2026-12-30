/* ============================================================
   NAVIGATION TYPES
============================================================ */

export type NavigationItem = {
  key: string;
  path: string;
  hasMegaMenu?: boolean;
};

export type CollectionNavigationItem = {
  key: string;
  label: string;
  path: string;
};

/* ============================================================
   MAIN WEBSITE NAVIGATION
============================================================ */

export const navigationItems: NavigationItem[] = [
  {
    key: "home",
    path: "",
    hasMegaMenu: false,
  },
  {
    key: "appointment",
    path: "appointment",
    hasMegaMenu: false,
  },
  {
    key: "collections",
    path: "collections",
    hasMegaMenu: true,
  },
  {
    key: "ourStory",
    path: "our-story",
    hasMegaMenu: false,
  },
  {
    key: "showroom",
    path: "showroom",
    hasMegaMenu: false,
  },
  {
    key: "contact",
    path: "contact",
    hasMegaMenu: false,
  },
];

/* ============================================================
   COLLECTION NAVIGATION
============================================================ */

export const collectionNavigationItems:
  CollectionNavigationItem[] = [
    {
      key: "bridalLehengas",
      label: "Bridal Lehengas",
      path: "lehengas/bridal",
    },
    {
      key: "guestLehengas",
      label: "Guest Lehengas",
      path: "lehengas/occasion",
    },
    {
      key: "partywearSarees",
      label: "Partywear Sarees",
      path: "sarees/occasion",
    },
    {
      key: "sherwanis",
      label: "Sherwanis",
      path: "sherwanis",
    },
    {
      key: "anarkalis",
      label: "Anarkali Collection",
      path: "anarkalis",
    },
    {
      key: "jewellery",
      label: "Jewellery",
      path: "jewellery",
    },
  ];