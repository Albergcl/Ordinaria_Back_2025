import { gql } from "apollo-server";



export const typeDefs = gql`

    type User {
        _id: ID!
        email: String!
        clothes: [Clothing]!
    }

    type Query {
        me: User
    }

    type Mutation {
        
    }
`