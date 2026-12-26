import Link from 'next/link';
import { CLEAN_START, CLEAN_START_URL, kickstartPack } from '@/lib/kickstart';

// The Kickstart January plaque. Show it only while launchOn() and bookings are
// open. `more` is for pages about any business (the cleaning page is linked as an example); `base` is the page whose
// form the claim button opens.
export default function CleanStartOffer({ more = false, base = '/custom/kickstart' }: { more?: boolean; base?: string }) {
  const price = `£${kickstartPack(CLEAN_START.pack)!.price.toLocaleString('en-GB')}`;
  return (
    <div id={CLEAN_START.id} className="ks-offer">
      <div className="ks-offer-tag">January offer · limited spots</div>
      <div className="ks-offer-title">{CLEAN_START.name}</div>
      <p>{more ? 'For any business people book, from therapy and tutoring to cleaning and dog walking.' : 'Start your cleaning business, or any other service business.'} From <strong>{price}</strong>: the Essentials package, plus a <strong>quote form made for your service</strong>, a <strong>matching price list</strong> and your <strong>first month of care</strong>, all included. Book by 31&nbsp;January.</p>
      <a href={`${base}?offer=${CLEAN_START.id}#enquire`} className="ks-offer-btn">Claim this offer <span aria-hidden="true">→</span></a>
      {more && <Link href={CLEAN_START_URL} className="ks-offer-more">See an example: a cleaning business</Link>}
    </div>
  );
}
