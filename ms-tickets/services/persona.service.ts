import { FetchClient } from "../utils/fetchClient";
interface PersonaResponse {
    id: string;
    identificacion: string; //cedula-ruc
    nombres: string; //nombres completos - razon social
    email: string;
    telefono: string;
    tipoPersona: string 
    activo: boolean;
}

interface VehiculoResponse {
    id: string;
    placa: string;
    marca: string;
    modelo: string;
    color: string;
    anioFabricacion: number;
    tipoVehiculo: string;
    propietarioId: string;
    nombrePropietario: string;
    fechaRegistro: string; //string formateado
    impuesto: number;
    activo: boolean;
}

export class PersonaService {
    private baseUrl: string;
    constructor() {
        this.baseUrl = process.env.USER_SERVICE_URL || "http://localhost:8081/api";
        if (!this.baseUrl) {
            throw new Error("Cannot start PersonaService: USER_SERVICE_URL is not defined");
        }
    };
    getPersonaByIdentificaion = async (identificacion: string): Promise<PersonaResponse> => { //crear el endpoint en el microservicio de usuarios para obtener persona por identificacion, en caso de que no exista
        const url = `${this.baseUrl}/personas/identificacion/${identificacion}`;
        return await FetchClient.get<PersonaResponse>(url);
    };

    getVehiculoByPlaca = async (placa: string): Promise<VehiculoResponse> => { //crear el endpoint en el microservicio de usuarios para obtener vehiculo por placa, en caso de que no exista
        const url = `${this.baseUrl}/vehiculos/placa/${placa}`;
        return await FetchClient.get<VehiculoResponse>(url);
    };
}