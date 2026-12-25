// The shop's search box: home, shop, every browse page and the menu.
export default function SearchBox({ id, query, autoFocus }: { id: string; query?: string; autoFocus?: boolean }) {
  return (
    <form action="/shop" method="get" role="search" className="shop-search">
      <label htmlFor={id} className="sr-only">Search the shop</label>
      <input id={id} name="q" type="search" placeholder="Try “life planner” or “wedding”" autoComplete="off" defaultValue={query} autoFocus={autoFocus} />
      <button type="submit" className="btn-gold">Search</button>
    </form>
  );
}
