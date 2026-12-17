export const typeDefs = `#graphql
  type User {
    id: ID!
    userName: String!
    email: String!
    role: String
    profileImage: String
    createdAt: String
  }

  type Post {
    id: ID!
    content: String!
    author: User!
    likes: [ID!]
    createdAt: String
    updatedAt: String
  }

  type Message {
    id: ID!
    sender: User!
    receiver: User!
    content: String!
    isRead: Boolean!
    createdAt: String
  }

  input CreatePostInput {
    content: String!
  }

  type Query {
    me: User
    getUserProfile(userId: ID!): User
    getFeed: [Post!]!
    getPostById(postId: ID!): Post
    getChatHistory(withUserId: ID!): [Message!]!
  }

  type Mutation {
    createPost(input: CreatePostInput!): Post!
    deletePost(postId: ID!): Boolean!
  }
`;