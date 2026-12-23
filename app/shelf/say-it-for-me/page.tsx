import SayItForMe from '@/components/SayItForMe';
import ShelfToolPage, { toolMeta, type ToolPage } from '@/components/ShelfToolPage';
import { MESSAGES, fill } from '@/lib/sayItForMe';

export const revalidate = 3600;

const TOOL: ToolPage = {
  id: 'say-it-for-me', name: 'Say It For Me', category: 'UtilitiesApplication',
  h1: 'Say It For Me: words for the messages you keep putting off',
  seoTitle: 'Free Message Templates for Hard Conversations (ADHD & Autism)',
  seoDescription: 'What to say when you can’t find the words. Free copy-and-paste messages for asking for changes at work, replying late, cancelling plans and saying no.',
  lead: 'Pick what you need to say and how it should sound, then copy the words. Made for autistic, ADHD and AuDHD brains, and for anyone staring at a blank message.',
  steps: ['Pick the message you’ve been putting off.', 'Choose warm, or short and direct. Both are polite.', 'Copy it, change anything that doesn’t sound like you, and send it.'],
  faq: [
    { q: 'How do I ask for changes at work without sharing my diagnosis?', a: 'Talk about what you need and how it helps your work. For example, “I focus better with headphones on” doesn’t mention a diagnosis. You choose whether to share more. If you want a formal legal adjustment or accommodation, your employer may ask for more information, and the rules depend on where you live.' },
    { q: 'What do I say when I’ve taken weeks to reply?', a: 'Keep the apology short and move on to the person. A long explanation is harder to write and harder to answer. One line saying sorry and one question is enough.' },
    { q: 'Is it rude to send a short, direct message?', a: 'No. A clear message is easy to answer. The direct versions here still say thank you where it matters.' },
    { q: 'Is anything I type saved?', a: 'No. The name you type stays in your browser and is never sent to us.' },
  ],
  next: { slug: 'audhd-relationships-playbook', title: 'Need words for the people closest to you?', line: 'The AuDHD Relationships Playbook helps with the bigger conversations, at your own pace.' },
};
export const metadata = toolMeta(TOOL);

export default function Page() {
  return (
    <ShelfToolPage tool={TOOL} extra={<>
      <h2>All the messages</h2>
      {MESSAGES.map(m => <details key={m.id}><summary>{m.label}</summary><p><strong>Warm</strong>{'\n'}{fill(m.warm)}</p><p><strong>Short and direct</strong>{'\n'}{fill(m.direct)}</p></details>)}
    </>}>
      <SayItForMe />
    </ShelfToolPage>
  );
}
