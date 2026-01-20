import { FetchClient } from "../utils/fetchClient";

interface ZoneResponse{
    id: string;
    name: string;
    description: string;
    capacity: number;
    type: string;
    isActive: boolean;
}

interface SpaceResponse{
    id: string;
    code: string;
    status: string;
    isReserved: boolean;
    zoneId: string;
    zoneName: string;
    priority: number;
    
}
//se puede crear un directorio aparte para las interfaces si se desea

export class ZoneService{
    private baseUrl: string;

    constructor(){
        this.baseUrl = process.env.ZONE_SERVICE_URL||"http://localhost:8080/api";

        if(!this.baseUrl){
            throw new Error("Can not start ZoneService: ZONE_SERVICE_URL is not defined");
        }
    };
    getAllZones = async ():Promise<ZoneResponse[]>=>{
        const url = `${this.baseUrl}/zones`;
        return await FetchClient.get<ZoneResponse[]>(url);
    };

    getAvailableSpaces = async ():Promise<SpaceResponse[]>=>{ //crear el endpoint en el microservicio de zona en la parte de espacios para obntener los disponibles
        const url = `${this.baseUrl}/spaces/availables`;
        return await FetchClient.get<SpaceResponse[]>(url);
    };

    getAvailableSpacesByZone = async (zoneId:string):Promise<SpaceResponse[]>=>{ //traer todos los espacios disponibles agrupados por zona tambien hay que crear el endpoint en el microservicio de zona
        const url = `${this.baseUrl}/spaces/availablesbyzone/${zoneId}`;
        return await FetchClient.get<SpaceResponse[]>(url);
    };

    //los sockets debe estar hechos en python o php
}