import FeelsLike from '@/components/FeelsLike';
import ShelfToolPage, { toolMeta, type ToolPage } from '@/components/ShelfToolPage';
import { FAMILIES } from '@/lib/feelings';
import './wheel.css';

export const revalidate = 3600;

const TOOL: ToolPage = {
  id: 'feelings-wheel', name: 'Feels Like', category: 'HealthApplication',
  h1: 'A feelings wheel for when you can’t find the word',
  seoTitle: 'Feelings Wheel: Free, Interactive and Printable (Start With Your Body)',
  seoDescription: 'A free feelings wheel you can start from your body. Tap a tight chest or hot ears, find the word for it, and copy a sentence to send. Made for autistic and ADHD adults, with a printable PDF.',
  lead: '“How are you feeling?” is a hard question if the answer is a tight chest and a wish to be left alone. Tap the wheel, or start with what your body’s doing, and see which word fits.',
  steps: ['Tap the closest part of the wheel, then the closest word. Or choose “Start with my body” and tap what you can notice.', 'Read what it’s often like. If it’s not right, go back and try the one next to it.', 'If you need to tell someone, copy the sentence and send it as it is.'],
  faq: [
    { q: 'What is a feelings wheel?', a: 'It’s a circle of feeling words, with broad ones like “sad” leading to closer ones like “lonely” or “left out”. Looking at a list and thinking “that one” is much easier than finding a word from nowhere.' },
    { q: 'What if I can’t tell what I’m feeling?', a: 'You’re in good company. Lots of autistic and ADHD people find it hard to spot or name feelings, and there’s a word for it: alexithymia. Starting with your body can help, because a tight jaw is often easier to notice than “frustrated”.' },
    { q: 'Why are hungry and needing the toilet on here?', a: 'Because they can feel exactly like being angry, sad or worried. Many of us miss those signals until they’re shouting, so they’ve earned their place on the wheel.' },
    { q: 'Can I use it with my child, or with clients?', a: 'Yes, and the printed one is good for a fridge or a therapy room. The words were written for adults, so you may want to skip a few with younger children.' },
    { q: 'Are my answers saved?', a: 'No. Nothing you tap is saved or sent anywhere, and it’s gone when you close the page.' },
    { q: 'Is this medical advice?', a: 'No. The body signs are common patterns, not a test, and yours may be different. If a feeling or a symptom worries you, please talk to a doctor.' },
  ],
  next: { slug: 'unmasking-roadmap', title: 'Been hiding how you feel for years?', line: 'The Unmasking Roadmap helps you spot where you cover things up, and find safer places to stop.' },
};
export const metadata = toolMeta(TOOL);

export default function Page() {
  return (
    <ShelfToolPage tool={TOOL} extra={
      <>
        <h2>Print the whole wheel</h2>
        <p className="fl-print">All 48 words on one page, for the fridge, a journal or a therapy room. It’s free, and there’s nothing to sign up for.<br /><a className="btn-gold" href="/freebies/feelings-wheel.pdf" target="_blank" rel="noopener">Open the printable wheel (PDF)</a></p>
        <h2>Every word on the wheel, and what it’s like</h2>
        <div className="fl-list">{FAMILIES.map(f => (
          <section key={f.id} style={{ borderColor: f.colour }}><h3>{f.name}</h3><dl>{f.words.map(w => <div key={w.id}><dt>{w.word}</dt><dd>{w.like}</dd></div>)}</dl></section>
        ))}</div>
      </>
    }><FeelsLike /></ShelfToolPage>
  );
}
