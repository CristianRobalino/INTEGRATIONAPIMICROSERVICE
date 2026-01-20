import 'reflect-metadata';
import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { DataSource } from 'typeorm';
import dotenv from 'dotenv';
import { Ticket } from '../entities/Ticket.entity';
import { TicketService } from '../services/ticket.service';
import { typeDefs } from '../typeDefs/ticket.typeDefs';
import { ticketResolvers } from '../resolvers/ticket.resolvers';
import { rabbitMQService } from '../services/rabbitmq.service';

dotenv.config();

const AppDataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5437'),
    username: process.env.DB_USER || 'parkin',
    password: process.env.DB_PASSWORD || 'qwerty123',
    database: process.env.DB_NAME || 'db_parkin_tickets',
    synchronize: true, // Solo para desarrollo
    logging: true,
    entities: [Ticket],
});

async function startServer() {
    try {
        // Initialize database
        await AppDataSource.initialize();
        console.log('Database connected');

        // Initialize RabbitMQ
        await rabbitMQService.connect();

        // Get repository
        const ticketRepository = AppDataSource.getRepository(Ticket);
        const ticketService = new TicketService(ticketRepository);

        // Create Apollo Server
        const server = new ApolloServer({
            typeDefs,
            resolvers: ticketResolvers,
        });

        const { url } = await startStandaloneServer(server, {
            listen: { port: parseInt(process.env.PORT || '4000') },
            context: async () => ({
                ticketService
            }),
        });

        console.log(`🚀 Server ready at: ${url}`);
        console.log(`📊 GraphQL Playground: ${url}`);
    } catch (error) {
        console.error('Error starting server:', error);
        process.exit(1);
    }
}

// Handle shutdown
process.on('SIGINT', async () => {
    console.log('\nShutting down...');
    await rabbitMQService.close();
    await AppDataSource.destroy();
    process.exit(0);
});

startServer();
