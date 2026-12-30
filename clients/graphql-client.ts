import type { GraphQLResult } from "../types/graphql.types";

const DEFAULT_ENDPOINT = "https://api.producthunt.com/v2/api/graphql";

export class GraphQLClient {
  private readonly endpoint = Bun.env.PRODUCT_HUNT_API_URL ?? DEFAULT_ENDPOINT;

  constructor(private readonly token?: string) {}

  async request<T>(query: string, variables: object = {}): Promise<GraphQLResult<T>> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json",
    };
    if (this.token) headers.Authorization = `Bearer ${this.token}`;

    const response = await fetch(this.endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify({ query, variables }),
      signal: AbortSignal.timeout(20_000),
    });

    return {
      status: response.status,
      // A non-JSON body becomes null, so the test fails on its assertions.
      body: (await response.json().catch(() => null)) as GraphQLResult<T>["body"],
      rateLimit: {
        limit: response.headers.get("X-Rate-Limit-Limit"),
        remaining: response.headers.get("X-Rate-Limit-Remaining"),
        reset: response.headers.get("X-Rate-Limit-Reset"),
      },
    };
  }
}
