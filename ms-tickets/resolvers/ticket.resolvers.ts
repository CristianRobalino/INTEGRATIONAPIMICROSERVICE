import { TicketService } from '../services/ticket.service';

export const ticketResolvers = {
    Query: {
        tickets: async (_: any, __: any, { ticketService }: { ticketService: TicketService }) => {
            return await ticketService.findAll();
        },
        
        ticket: async (_: any, { id }: { id: string }, { ticketService }: { ticketService: TicketService }) => {
            return await ticketService.findOne(id);
        },
        
        ticketsByPerson: async (_: any, { personId }: { personId: string }, { ticketService }: { ticketService: TicketService }) => {
            return await ticketService.findByPerson(personId);
        },
        
        ticketsByVehicle: async (_: any, { vehicleId }: { vehicleId: string }, { ticketService }: { ticketService: TicketService }) => {
            return await ticketService.findByVehicle(vehicleId);
        },
        
        activeTickets: async (_: any, __: any, { ticketService }: { ticketService: TicketService }) => {
            return await ticketService.findActiveTickets();
        }
    },
    
    Mutation: {
        createTicket: async (_: any, { input }: any, { ticketService }: { ticketService: TicketService }) => {
            return await ticketService.createTicket(input);
        },
        
        updateTicket: async (_: any, { id, input }: any, { ticketService }: { ticketService: TicketService }) => {
            return await ticketService.updateTicket(id, input);
        },
        
        cancelTicket: async (_: any, { id, input }: any, { ticketService }: { ticketService: TicketService }) => {
            return await ticketService.cancelTicket(id, input);
        },
        
        completeTicket: async (_: any, { id }: { id: string }, { ticketService }: { ticketService: TicketService }) => {
            return await ticketService.completeTicket(id);
        }
    }
};
