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

## Screenshots as proof

Every open or waiting task has **📎 Add screenshot** (or drag a picture onto the
task, or click the task and paste). Files go to the private `task-proof`
storage bucket, so they're saved even when no Claude is running.

When checking a task, `do=list` shows how many `screenshots` it has and
`do=get&id=…` returns a 1-hour `url` for each. Download it and look at it:
`curl -o /tmp/proof/1.png "<url>"`. This needs the shop's Supabase host
(`znfmrbpdgofyfyrxcrhw.supabase.co`) allowed in the cloud environment's network
settings. Don't confirm from the file name alone.
