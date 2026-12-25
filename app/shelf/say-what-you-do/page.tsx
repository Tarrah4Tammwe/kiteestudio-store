import SayWhatYouDo from '@/components/SayWhatYouDo';
import ShelfToolPage, { toolMeta, type ToolPage } from '@/components/ShelfToolPage';

export const revalidate = 3600;

const TOOL: ToolPage = {
  id: 'say-what-you-do', name: 'Say What You Do', category: 'BusinessApplication',
  h1: 'Say what you do, in one clear line',
  seoTitle: 'One-Line Business Description Generator (Free, No Sign-Up)',
  seoDescription: 'Fill three blanks and get a clear one-line description of your business, a line for your website and an easy answer to “so what do you do?”. Free.',
  lead: 'If explaining your business turns into ten minutes of detail, start here. Fill in three blanks and get a line people understand straight away.',
  steps: ['Say who you help. One kind of person is better than everyone.', 'Say what they can do because of you, starting with a doing word.', 'Say what you make or offer, in the words a customer would use.'],
  faq: [
    { q: 'What makes a good one-line business description?', a: 'It says who it’s for, what they get and how, in words a customer would use. If someone can repeat it to a friend after hearing it once, it works.' },
    { q: 'What if I help lots of different people?', a: 'Pick the one you’d most like to hear from this month. You can make a second line for the others and use it somewhere else.' },
    { q: 'Where should I use my line?', a: 'At the top of your website, in your social media bios, in your email signature, and whenever someone asks what you do.' },
    { q: 'Is anything I type saved?', a: 'No. It stays in your browser and is never sent to us, so copy the lines you like.' },
  ],
  next: { slug: 'business-idea-validator', title: 'Not sure the idea will work yet?', line: 'The Business Idea Validator walks you through testing it before you spend money on it.' },
};
export const metadata = toolMeta(TOOL);

export default function Page() {
  return <ShelfToolPage tool={TOOL}><SayWhatYouDo /></ShelfToolPage>;
}
