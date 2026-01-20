import { AppDataSource } from "../utils/database";
import { Ticket } from "../entities/Ticket.entity";
import { ZoneService } from "./zone.services";
import { PersonaService } from "./persona.service";

export class TicketService{
    private ticketRepository= AppDataSource.getRepository(Ticket);
    private zoneService= new ZoneService();
    private personaService = new PersonaService();

    private generateTicketCode=()=>{
        return "tarea"; // hacer esto de tarea, todo con arrow functions
    };

}