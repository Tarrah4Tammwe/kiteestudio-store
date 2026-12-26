// What each free tool leads to: the paid product for whoever has just used it.
// Free always leads to paid. A paid product's page never sends anyone back to a free
// tool, because someone there is deciding whether to buy.
// The first product that's on sale is the one shown, so a list can name one that isn't
// out yet. The Shelf's own three tools say theirs in their page (app/shelf/<tool>).
import type { Product } from './products';

export type NextStep = { title: string; go: [slug: string, line: string][] };

/** For the tools on the "made for you" pages, by person (lib/people.ts). */
export const AFTER_TOOL: Record<string, NextStep> = {
  'late-diagnosed': { title: 'That’s them told. Now for you.', go: [
    ['post-diagnosis-rebuild-kit', 'A guided app for what comes after finding out: the grief, working out who you are under the mask, and building life on your own terms.']] },
  authors: { title: 'The blurb’s done. Now the launch.', go: [
    ['author-launch-kit', 'Sixteen steps from finished book to launch day, with your advance readers and your royalties kept in the same place.']] },
  speakers: { title: 'Ready to be booked for the next one?', go: [
    ['speaker-full-kit-bundle', 'The website, media kit, one-sheet and bio that organisers ask for, ready for you to put your words in.'],
    ['speaker-media-kit-one-sheet-bio', 'The media kit, one-sheet and bio that organisers ask for, ready for you to put your words in.']] },
  'service-businesses': { title: 'They said yes. What happens now?', go: [
    ['client-onboarding-kit', 'The same good start for every new client, with everything you need to ask them kept in one place.']] },
  coaches: { title: 'Now help the next client find you', go: [
    ['life-coach-website-template', 'A website for your coaching, with your programmes, prices and a button to book a free call. You edit it by clicking on it.']] },
  freelancers: { title: 'Fewer of these emails next time', go: [
    ['clientflow-tracker', 'Your clients, projects and invoices in one place, so you can see who owes you what before it gets awkward.']] },
  makers: { title: 'It’s described. Now sell it from your own shop.', go: [
    ['shop-website-template', 'A website for handmade things, with your products and the story behind them. You edit it by clicking on it.']] },
  creators: { title: 'That’s one week. Here’s the rest.', go: [
    ['postplanned', 'See the whole month, write each post and drag it to its day, with your photos and videos kept beside them.']] },
  weddings: { title: 'Message sent. Now the week itself.', go: [
    ['wedding-week-planner', 'Every job for the last seven days, the day hour by hour, everyone’s numbers and a safe place for your vows.']] },
  'parents-to-be': { title: 'The weekends are sorted. Now the weeks.', go: [
    ['bump-to-birth-planner', 'Uses the same due date for a week-by-week guide, your visits and scans, your bag and a one-page birth plan.']] },
  students: { title: 'You’ve got the plan. Now sit down and start.', go: [
    ['exam-revision-sprint-timer', 'Short sprints for each subject with proper breaks, and a countdown to every exam.']] },
  money: { title: 'You’ve sent it. Now see where you stand.', go: [
    ['feast-and-famine-income-tracker', 'For income that’s different every month: put money by in the good weeks, and see how long it will feed you in the lean ones.'],
    ['the-whole-picture', 'What’s coming in, which bills are next and what’s left to spend, all in one place.']] },
};

/** The product to offer after a tool, or nothing if none of them is on sale. */
export function afterTool(step: NextStep | undefined, products: Product[]) {
  for (const [slug, line] of step?.go ?? []) {
    const product = products.find(p => p.slug === slug && p.status === 'live');
    if (product) return { title: step!.title, line, product };
  }
  return null;
}
