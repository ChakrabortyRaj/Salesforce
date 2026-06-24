import prisma from "./prisma";

/**
 * Searches products in the database using a case-insensitive LIKE/contains query.
 * Mimics full-text search for local development.
 * 
 * @param query The search query string
 * @param categoryId Optional category ID filter
 * @returns List of matching products with their categories
 */
export async function searchProducts(query: string, categoryId?: string) {
  console.log(`[Search] Searching for "${query}" (category: ${categoryId || "all"})`);

  try {
    const products = await prisma.product.findMany({
      where: {
        AND: [
          categoryId ? { categoryId } : {},
          {
            OR: [
              { name: { contains: query } },
              { description: { contains: query } },
              { slug: { contains: query } },
              { badges: { contains: query } },
            ],
          },
        ],
      },
      include: {
        category: true,
      },
    });

    return products;
  } catch (error) {
    console.error("[Search] Search query failed:", error);
    return [];
  }
}

/**
 * Gets search autocomplete suggestions based on the user input.
 * 
 * @param query The search query string
 * @returns Array of suggested terms or product names
 */
export async function getSearchSuggestions(query: string): Promise<string[]> {
  if (!query || query.length < 2) return [];

  try {
    const products = await prisma.product.findMany({
      where: {
        OR: [
          { name: { contains: query } },
        ],
      },
      take: 5,
      select: {
        name: true,
      },
    });

    return products.map((p) => p.name);
  } catch (error) {
    console.error("[Search] Failed to get suggestions:", error);
    return [];
  }
}
