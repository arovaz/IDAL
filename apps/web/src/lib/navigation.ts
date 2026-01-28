interface NavigationLink {
  type: "link";
  labelKey: string;
  href: string;
}

interface NavigationGroup {
  type: "group";
  labelKey: string;
  children: NavigationLink[];
}

type NavigationItem = NavigationLink | NavigationGroup;

const navigationItems: NavigationItem[] = [
  { type: "link", labelKey: "nav.dashboard", href: "/dashboard" },
  {
    type: "group",
    labelKey: "nav.registers",
    children: [
      { type: "link", labelKey: "nav.enterprises", href: "/empreendimentos" },
      { type: "link", labelKey: "nav.conditions", href: "/condicionantes" },
      { type: "link", labelKey: "nav.transporters", href: "/transportadoras" },
      { type: "link", labelKey: "nav.points", href: "/pontos" }
    ]
  },
  {
    type: "group",
    labelKey: "nav.assessments",
    children: [
      { type: "link", labelKey: "nav.selfMonitoring", href: "/avaliacoes/automonitoramento" },
      { type: "link", labelKey: "nav.justifications", href: "/avaliacoes/justificativas" },
      { type: "link", labelKey: "nav.nonconformities", href: "/avaliacoes/inconformidades" }
    ]
  },
  { type: "link", labelKey: "nav.actionPlans", href: "/planos-acao" },
  { type: "link", labelKey: "nav.profile", href: "/profile" }
];

export { navigationItems };
