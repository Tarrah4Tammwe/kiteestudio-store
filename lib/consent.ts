// What people agree to when they sign up, shown next to the tick box and saved
// with their record. Safe for the browser.
export const EMAILS = 'KiTee Studio’s monthly email, plus a short extra when something new comes out';
export const consentText = (freebie: boolean) => `Send me ${freebie ? 'the freebie and ' : ''}${EMAILS}. I can leave any time, in one click.`;
