import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
@Entity('Tickets')
export class Ticket {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ name: 'codigo_ticket', unique: true }) //aqui generar automaticamente el codigo del ticker puede ser unicendo varias cosas por ejemplo la fecha de entrada, el id de zon o como sea
    codigoTicket!: string;

    @Column({ name: 'persona_identificacion', nullable: false })
    personaIdentificacion!: string;

    @Column({ name: 'persona_nombres', nullable: false })
    personaNombres!: string;

    @Column({ name: 'vehiculo_placa', nullable: false })
    vehiculoPlaca!: string;

    @Column({ name: 'vehiculo_modelo', nullable: false })
    vehiculoModelo!: string;

    @Column({ name: 'zona_nombre', nullable: false })
    zonaNombre!: string;

    @Column({ name: 'espacio_codigo', nullable: false })
    espacioCodigo!: string;

    //revisar el microservicio de zona y espacios para completar estos campos

    @Column({ name: 'fecha_ingreso', type: 'timestamp', nullable: false})
    fechaEntrada!: Date;

    @Column({ name: 'fecha_salida', type: 'timestamp', nullable: true})
    fechaSalida!: Date;

    @Column({ name: 'estado', default: 'ACTIVO' }) //esto cambniar a un enum y nosotros definir los estados que van a existir
    estado!: string;

    @Column({ name: 'tiempo_estacionado', nullable: true})
    tiempoEstacionado!: number;

    //verificar si es necesario guardar el valor pagado en el ticket
    @Column({ name: 'created_at'})
    createdAt!: Date;

    @Column({ name: 'updated_at'})
    updatedAt!: Date;

    constructor(){

    }

}