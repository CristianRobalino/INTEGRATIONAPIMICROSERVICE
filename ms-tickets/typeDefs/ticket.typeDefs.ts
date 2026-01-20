export const typeDefs = `#graphql
  enum TicketStatus {
    ACTIVE
    CANCELLED
    COMPLETED
    EXPIRED
  }

  enum TicketType {
    HOURLY
    DAILY
    MONTHLY
  }

  type Ticket {
    id: ID!
    personId: ID!
    vehicleId: ID!
    spaceId: ID!
    ticketNumber: String!
    type: TicketType!
    status: TicketStatus!
    entryTime: String!
    exitTime: String
    amount: Float!
    notes: String
    createdAt: String!
    updatedAt: String!
  }

  input CreateTicketInput {
    personId: ID!
    vehicleId: ID!
    spaceId: ID!
    type: TicketType!
    notes: String
  }

  input UpdateTicketInput {
    exitTime: String
    amount: Float
    notes: String
  }

  input CancelTicketInput {
    reason: String
  }

  type Query {
    tickets: [Ticket!]!
    ticket(id: ID!): Ticket
    ticketsByPerson(personId: ID!): [Ticket!]!
    ticketsByVehicle(vehicleId: ID!): [Ticket!]!
    activeTickets: [Ticket!]!
  }

  type Mutation {
    createTicket(input: CreateTicketInput!): Ticket!
    updateTicket(id: ID!, input: UpdateTicketInput!): Ticket!
    cancelTicket(id: ID!, input: CancelTicketInput!): Ticket!
    completeTicket(id: ID!): Ticket!
  }
`;
