// The KiTee Studio Client Agreement for custom work, shown at /custom/terms.
// Clients accept it on their quote page; the version they accepted is saved on
// their project. Change TERMS_VERSION whenever the wording changes, so every
// earlier acceptance still points at what that client actually agreed to.
export const TERMS_VERSION = '1.0';
export const TERMS_DATE = '5 January 2027';

// Tarrah fills these in before the terms page goes live (UK consumer law needs
// a real trading name and address on the contract).
// Empty values are left off the page. The legal name matches the store's Terms of Sale.
export const TRADER = {
  legalName: 'Tarrah Nhari trading as KiTee Studio',
  address: '', // TODO before taking individual (consumer) clients: a postal address

  companyNumber: '', // e.g. 'Company number 12345678' if a limited company
  vatRegistered: false,
  hourlyRate: '', // e.g. '£60'; shown in section 6 when set
  careDiscount: '10%',
};
