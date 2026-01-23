interface NavigationItem {
  labelKey: string;
  href: string;
}

const navigationItems: NavigationItem[] = [
  { labelKey: "nav.dashboard", href: "/dashboard" },
  { labelKey: "nav.enterprises", href: "/empreendimentos" },
  { labelKey: "nav.conditions", href: "/condicionantes" },
  { labelKey: "nav.profile", href: "/profile" }
];

export { navigationItems };
