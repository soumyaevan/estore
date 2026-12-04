export type ShopSort = "newest" | "price-asc" | "price-desc";

export type ShopSelection = {
  category: string;
  q: string;
  sort: ShopSort;
  ignored: string[];
};

type SortableProduct = {
  id: string;
  name: string;
  categorySlug: string;
  createdAt: string;
  priceMinor: number;
};

export function readShopSelection(params: URLSearchParams, categories: { slug: string }[]): ShopSelection {
  const [category = "", ...otherCategories] = params.getAll("category");
  const [q = "", ...otherQueries] = params.getAll("q");
  const [sort = "newest", ...otherSorts] = params.getAll("sort");
  const ignored = [];

  const validCategory = !otherCategories.length && (!category || categories.some(({ slug }) => slug === category));
  const validSort = !otherSorts.length && (sort === "newest" || sort === "price-asc" || sort === "price-desc");

  if (!validCategory) ignored.push("category");
  if (otherQueries.length) ignored.push("search");
  if (!validSort) ignored.push("sort");

  return {
    category: validCategory ? category : "",
    q: otherQueries.length ? "" : q,
    sort: validSort ? sort : "newest",
    ignored,
  };
}

export function shopHref({ category, q, sort }: Pick<ShopSelection, "category" | "q" | "sort">) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (q.trim()) params.set("q", q);
  if (sort !== "newest") params.set("sort", sort);

  const query = params.toString();
  return query ? "/shop?" + query : "/shop";
}

export function matchingProducts<T extends SortableProduct>(products: T[], selection: ShopSelection) {
  const query = selection.q.trim().toLowerCase();
  const matches = products.filter((product) =>
    (!selection.category || product.categorySlug === selection.category) &&
    product.name.toLowerCase().includes(query),
  );

  return matches.sort((left, right) => {
    let order: number;
    switch (selection.sort) {
      case "price-asc":
        order = left.priceMinor - right.priceMinor;
        break;
      case "price-desc":
        order = right.priceMinor - left.priceMinor;
        break;
      default:
        order = right.createdAt.localeCompare(left.createdAt);
    }
    return order || left.id.localeCompare(right.id);
  });
}
