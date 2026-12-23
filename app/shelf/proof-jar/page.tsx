import ProofJar from '@/components/ProofJar';
import ShelfToolPage, { toolMeta, type ToolPage } from '@/components/ShelfToolPage';

export const revalidate = 3600;

const TOOL: ToolPage = {
  id: 'proof-jar', name: 'Proof Jar', category: 'LifestyleApplication',
  h1: 'Proof Jar: small wins, saved for the bad days',
  seoTitle: 'Free Online Win Jar: Save Small Wins for Bad Days',
  seoDescription: 'A free online jar for your small wins. Drop one in when it happens, and get one handed back on a day you feel you’ve done nothing. Private, no account.',
  lead: 'On a bad day it’s easy to believe you never get anything done. Drop small wins in here as they happen, and the jar will hand you one back when you need proof.',
  steps: ['When you do something, however small, put it in the jar.', 'On a bad day, tap “Give me one”.', 'Save this page to your home screen so it’s easy to find again.'],
  faq: [
    { q: 'What counts as a win?', a: 'Anything that took something from you. Sending one email, having a shower, saying no, asking for help. Nobody else sees it, so nobody else gets to judge it.' },
    { q: 'Do I have to use it every day?', a: 'No. There are no streaks and no reminders. It will be here when you come back.' },
    { q: 'Where are my wins kept?', a: 'Only in this browser, on this device. We can’t see them. Clearing your browser’s data deletes them, and some browsers clear sites you haven’t visited for a while, so use “Copy them all” now and then to keep a spare.' },
  ],
  next: { slug: 'the-executer', title: 'Stuck right now?', line: 'The Executer asks what kind of stuck you are, then gives you one small step at a time until you’re moving.' },
};
export const metadata = toolMeta(TOOL);

export default function Page() {
  return <ShelfToolPage tool={TOOL}><ProofJar /></ShelfToolPage>;
}
