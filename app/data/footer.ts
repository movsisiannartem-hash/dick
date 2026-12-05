type FooterDestination = {
  label: string;
  href: string | null;
  arrow?: boolean;
};

// Use a mailto: URL for email and the confirmed URL for each other destination.
export const footerContent: {
  contacts: readonly FooterDestination[];
  delivery: FooterDestination;
  contactAction: FooterDestination;
  legal: readonly FooterDestination[];
  copyright: string;
} = {
  contacts: [
    { label: "Telegram", href: null, arrow: true },
    { label: "ВКонтакте", href: null, arrow: true },
    { label: "Электронная почта", href: null, arrow: true },
  ],
  delivery: { label: "Доставка и возврат", href: null },
  contactAction: { label: "Связаться с нами", href: null, arrow: true },
  legal: [
    { label: "Политика конфиденциальности", href: null },
    { label: "Публичная оферта", href: null },
    { label: "Согласие на обработку персональных данных", href: null },
    { label: "Реквизиты продавца", href: null },
  ],
  copyright: "© EGO 2026",
};

export type { FooterDestination };
