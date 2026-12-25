import { COMMITTEE, COMMITTEE_NAME, PERKS } from '@/lib/committee';
import SignupForm from './SignupForm';

// The full invitation to join: pictures of real rooms, what you get, and the
// form. On The Shelf, and on the drawer page for people who aren't members yet.
export default function CommitteeJoin({ source }: { source: string }) {
  return (
    <div className="cj">
      <div className="cj-pics">
        {/* eslint-disable @next/next/no-img-element */}
        <img src="/room/join/cat.webp" width={1200} height={688} loading="lazy" alt="A members’ room: a ginger cat in a green armchair by a tall window, with a lamp, a shelf of finds and a basket of wool" />
        <img src="/room/join/rabbit.webp" width={720} height={413} loading="lazy" alt="The same room in soft pink with a rabbit and a lake outside the window" />
        <img src="/room/join/parrot.webp" width={720} height={413} loading="lazy" alt="The same room in deep green with a parrot and snowy woods outside the window" />
        {/* eslint-enable @next/next/no-img-element */}
      </div>
      <div className="cj-say">
        <h2>Every {COMMITTEE} needs a Chair. Yours can be a cat.</h2>
        <p className="sh-lead">Or a pig. Or a snake. Join the {COMMITTEE_NAME} and you get a room of your own, run by whichever pet you put in charge. It’s free, and there’s more in it for you:</p>
        <ul className="sh-perks">
          {[PERKS.parcel, PERKS.company, PERKS.snowed, PERKS.free, PERKS.early, PERKS.vote, PERKS.code, PERKS.off].map(p => <li key={p}><span aria-hidden="true">✦</span>{p}</li>)}
        </ul>
      </div>
      <div className="cj-form"><SignupForm source={source} button="Save me a seat" wide /></div>
    </div>
  );
}
