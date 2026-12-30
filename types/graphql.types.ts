export interface GraphQLError {
  message?: string; // standard GraphQL errors
  error?: string; // Product Hunt auth errors
  error_description?: string;
}

export interface GraphQLResult<T> {
  status: number;
  body: { data?: T | null; errors?: GraphQLError[] } | null;
  rateLimit: {
    limit: string | null;
    remaining: string | null;
    reset: string | null;
  };
}

export interface PageInfo {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  startCursor: string | null;
  endCursor: string | null;
}

export interface Post {
  id: string;
  name: string;
}

export interface PostsData {
  posts: {
    totalCount: number;
    edges: Array<{ cursor: string; node: Post }>;
    pageInfo: PageInfo;
  };
}

export interface PostsVariables {
  first: number;
  after?: string;
  order?: "NEWEST" | "RANKING";
  postedBefore?: string;
}

export interface ViewerData {
  viewer: { user: { id: string; username: string } | null } | null;
}

export interface SchemaData {
  __type: {
    fields: Array<{
      name: string;
      isDeprecated: boolean;
      deprecationReason: string | null;
    }>;
  } | null;
}
