export const GET_POSTS = `
  query GetPosts($first: Int!, $after: String, $order: PostsOrder, $postedBefore: DateTime) {
    posts(first: $first, after: $after, order: $order, postedBefore: $postedBefore) {
      totalCount
      edges { cursor node { id name } }
      pageInfo { hasNextPage hasPreviousPage startCursor endCursor }
    }
  }
`;

export const INVALID_FIELD_QUERY = `
  query InvalidField {
    posts(first: 1) { edges { node { nmae } } }
  }
`;

export const VIEWER_QUERY = `
  query Viewer {
    viewer { user { id username } }
  }
`;

export const USER_FIELDS_QUERY = `
  query UserFields {
    __type(name: "User") {
      fields(includeDeprecated: true) { name isDeprecated deprecationReason }
    }
  }
`;
