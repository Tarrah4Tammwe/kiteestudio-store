# Tarrah's tasks (Admin › Today › Needs you)

Everything the store needs from Tarrah lives in one list in Admin, under
**Needs you**. Every Claude (coordinator, Head of Marketing runs, product
threads) adds tasks there instead of only saying "go to Admin and…" in chat.

## The flow

1. Claude adds a task: a title that starts with a verb, one or two lines on
   why it matters, a deadline, and a button straight to the right place.
2. Tarrah does it and ticks **Done** (or, for a *review* task, **Looks good**
   or **Needs changes** with a note).
3. The task moves to **Waiting for Claude to check**.
4. The Claude who set it checks the work, then either **confirms** it (it
   moves to "Confirmed this week") or **sends it back** with what's missing
   (it returns to the list with an orange "Sent back" note).

Tasks due more than 7 days away sit under "Coming up later" so the main list
only shows what matters now.

## For Claude: the API

Base: `https://kiteestudio.com/api/agent/tasks`, key in `key=` (or the
`x-agent-key` header). The key is the `TASKS_AGENT_KEY` env var on Vercel and
only opens this task list. Cloud threads can't POST to the shop, so every
action also works as a GET through the Vercel `web_fetch_vercel_url` tool.

| Do | Example |
| --- | --- |
| List open + waiting | `?key=K&do=list` |
| Only ones Tarrah ticked | `?key=K&do=list&status=checking` |
| Full detail | `?key=K&do=get&id=pinterest-csv` |
| Add (or update the same id) | `?key=K&do=add&id=pinterest-csv&title=Upload+the+pins&why=…&due=2026-12-15&dueTime=6pm&link=https://…&linkLabel=Open+Pinterest&area=marketing&from=Head+of+Marketing&step=…&step=…` |
| Change fields | `?key=K&do=update&id=…&due=2026-12-20` |
| Confirm it's done | `?key=K&do=confirm&id=…&by=Coordinator` |
| Send it back | `?key=K&do=sendback&id=…&note=What's+missing&by=Coordinator` |
| No longer needed | `?key=K&do=cancel&id=…&by=Coordinator` |

Fields: `area` is marketing, products, shop, custom, settings or other.
`kind=review` means Tarrah checks Claude's work. `link` is an Admin page
(`#/products`, `#/settings`, `#/custom`, `#/support`, `#/codes`), a shop page
(`/free`) or a full `https://` URL. `chat` is an optional link to the Claude
conversation. Use a stable `id` (e.g. `monthly-data-2027-01`) so re-adding
updates instead of duplicating.

## When checks happen (SOP, agreed 17 Dec 2026)

Nothing Tarrah ticks should sit unchecked for more than 24 hours.

1. **Same day, by the setter.** When Tarrah ticks a task, the Claude who set
   it (the `from` on the task) checks it that same day, as soon as the tick or
   Tarrah's message reaches it. If the work came up in a chat, check there
   first: Tarrah often sends the evidence (a screenshot, a photo) in the
   thread.
2. **Every morning, by the daily briefing (8:39am UK).** The briefing is the
   backstop. It runs `do=list&status=checking` and checks **every** ticked
   task, whoever set it. It confirms or sends back each one it can.
3. **If a check can't be done**, the briefing must not just say "I couldn't
   check it". It writes down, for that task:
   - the exact reason (for example "Pinterest needs a browser where Tarrah is
     signed in, and this run has none"), and
   - the evidence that would settle it,

   then hands it to the thread or the coordinator that can check it (the
   coordinator starts a check thread if needed). That handover must finish
   within the same day.
4. **Over 24 hours ticked = a problem.** The daily briefing lists any task
   ticked more than 24 hours ago that is still waiting, as its first "Waiting
   on Claude" line, and the coordinator clears it that day.

### How to check (evidence, never trust alone)

Confirm only with evidence. Good sources, by kind of task:

| Kind of task | Where the evidence is |
| --- | --- |
| Prices, products, feed | Live `/merchant-feed.xml` against `lib/priceList.ts`, or Admin › Products |
| Sign-ups, emails, welcome codes | Admin › Subscribers (confirmed + code issued means the emails arrived) |
| Photos, screenshots, files | Screenshots on the task itself (see below), the project thread where Tarrah uploaded them, project files, Google Drive |
| Things on the site | The live page (`web_fetch_vercel_url`), and the commit that shipped it |
| Pinterest, Search Console, Merchant Center | Tarrah's signed-in browser (Claude in Chrome), or a screenshot from Tarrah |
| Review tasks (Looks good) | The answer on the task, plus the thing being live if it was meant to ship |

A **send back** reopens the whole task, so its note names only the missing
step. Before messaging Tarrah about a task, read it with `do=get` (history and
Tarrah's note) so nobody asks them to redo a step already done.

If checking turns up a new problem that isn't a missing step (for example, a
file was uploaded twice), confirm the task and raise the new problem
separately.

## Screenshots as proof

Every open or waiting task has **📎 Add screenshot** (or drag a picture onto the
task, or click the task and paste). Files go to the private `task-proof`
storage bucket, so they're saved even when no Claude is running.

When checking a task, `do=list` shows how many `screenshots` it has and
`do=get&id=…` returns a 1-hour `url` for each. Download it and look at it:
`curl -o /tmp/proof/1.png "<url>"`. This needs the shop's Supabase host
(`znfmrbpdgofyfyrxcrhw.supabase.co`) allowed in the cloud environment's network
settings. Don't confirm from the file name alone.
