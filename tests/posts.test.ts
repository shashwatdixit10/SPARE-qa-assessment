import { describe, expect, test } from "bun:test";
import { GraphQLClient } from "../clients/graphql-client";
import { GET_POSTS, INVALID_FIELD_QUERY, USER_FIELDS_QUERY, VIEWER_QUERY } from "../queries/posts.query";
import type { GraphQLResult, PostsData, PostsVariables, SchemaData, ViewerData } from "../types/graphql.types";

const token = Bun.env.PRODUCT_HUNT_TOKEN;
if (!token) throw new Error("PRODUCT_HUNT_TOKEN is missing. Add it to .env.");

const client = new GraphQLClient(token);

/** Asserts a successful GraphQL response and returns its typed data. */
function expectData<T>(result: GraphQLResult<T>): T {
  expect(result.status).toBe(200);
  expect(result.body?.errors ?? []).toEqual([]);
  const data = result.body?.data;
  if (!data) throw new Error("Response has no data");
  return data;
}

async function getPosts(variables: PostsVariables) {
  return expectData(await client.request<PostsData>(GET_POSTS, variables)).posts;
}

const ids = (posts: PostsData["posts"]) => posts.edges.map((edge) => edge.node.id);

describe("Product Hunt GraphQL API", () => {
  test("returns the requested posts with IDs, names and rate-limit headers", async () => {
    const result = await client.request<PostsData>(GET_POSTS, { first: 5 });
    const { edges } = expectData(result).posts;

    expect(edges).toHaveLength(5);
    for (const { node } of edges) {
      expect(node.id).toMatch(/^\d+$/);
      expect(node.name.trim()).not.toBe("");
    }
    for (const value of Object.values(result.rateLimit)) {
      expect(value).toMatch(/^\d+$/);
    }
  });

  test("returns the authenticated viewer", async () => {
    const data = expectData(await client.request<ViewerData>(VIEWER_QUERY));

    expect(data.viewer?.user?.id).toBeTruthy();
    expect(data.viewer?.user?.username).toBeTruthy();
  });

  // Characterization: records observed behaviour; the limit is not documented.
  test("returns at most 20 posts when 21 are requested", async () => {
    const posts = await getPosts({ first: 21 });

    expect(posts.edges).toHaveLength(20);
  });

  test("does not repeat posts across consecutive pages", async () => {
    // A fixed upper bound stops newly published posts from shifting the pages.
    const postedBefore = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const variables = { first: 5, order: "NEWEST", postedBefore } as const;

    const page1 = await getPosts(variables);
    const after = page1.pageInfo.endCursor;
    if (!after) throw new Error("First page has no end cursor");
    const page2 = await getPosts({ ...variables, after });

    expect(page2.edges).toHaveLength(5);
    expect(ids(page1).filter((id) => ids(page2).includes(id))).toEqual([]);
  });

  // Characterization of a finding (F5): passing does not mean this is correct.
  test("accepts a negative page size and returns an empty page", async () => {
    const posts = await getPosts({ first: -1 });

    expect(posts.edges).toHaveLength(0);
    expect(posts.pageInfo.endCursor).toBeNull();
    expect(posts.pageInfo.hasNextPage).toBe(true);
  });

  test("returns a validation error for an unknown field", async () => {
    const result = await client.request(INVALID_FIELD_QUERY);

    expect(result.status).toBe(200);
    expect(result.body?.errors?.[0]?.message).toContain("nmae");
  });

  test("rejects missing and invalid access tokens", async () => {
    for (const badClient of [new GraphQLClient(), new GraphQLClient("invalid-test-token")]) {
      const result = await badClient.request(VIEWER_QUERY);

      expect(result.status).toBe(401);
      expect(result.body?.errors?.[0]?.error).toBe("invalid_oauth_token");
    }
  });

  test("marks User followers and following as deprecated", async () => {
    const data = expectData(await client.request<SchemaData>(USER_FIELDS_QUERY));

    for (const [name, replacement] of [
      ["followers", "followersCount"],
      ["following", "followingCount"],
    ] as const) {
      const field = data.__type?.fields.find((f) => f.name === name);
      expect(field?.isDeprecated).toBe(true);
      expect(field?.deprecationReason).toContain(replacement);
    }
  });
});
