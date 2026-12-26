// The KiTee Studio Client Agreement for custom work, shown at /custom/terms.
// Clients accept it on their quote page; the version they accepted is saved on
// their project. Change TERMS_VERSION whenever the wording changes, so every
// earlier acceptance still points at what that client actually agreed to.
export const TERMS_VERSION = '1.1';
export const TERMS_DATE = '25 December 2026';

// Empty values are left off the page. The legal name matches the store's Terms of Sale.
// UK rules require a postal address for anyone selling online.
export const TRADER = {
  legalName: 'Tarrah Nhari trading as KiTee Studio',
  address: '', // TODO: Tarrah's postal address, needed before this goes live
  companyNumber: '', // e.g. 'Company number 12345678' if a limited company
  vatRegistered: false,
  hourlyRate: '£95', // shown in section 6
  careDiscount: '10%',
};
