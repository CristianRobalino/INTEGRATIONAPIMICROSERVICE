# Diagramas de Arquitectura - Sistema Parkin

## 1. Diagrama de Arquitectura General

```mermaid
graph TB
    subgraph "Cliente"
        Client[Cliente Web/Mobile]
    end

    subgraph "API Gateway Layer"
        Kong[Kong API Gateway<br/>Puerto 9000]
        KongDB[(Kong Database<br/>PostgreSQL:5436)]
        Kong --> KongDB
    end

    subgraph "Message Broker"
        RabbitMQ[RabbitMQ<br/>Puerto 5672<br/>Exchanges & Queues]
    end

    subgraph "Microservices Layer"
        MC[mc-clientes<br/>Spring Boot:8081<br/>REST API]
        ZC[zone-core<br/>Spring Boot:8080<br/>REST API]
        MS[ms-tickets<br/>Node.js/GraphQL:4000]
        NS[notification-service<br/>NestJS<br/>Consumer]
    end

    subgraph "Data Layer"
        DB1[(PostgreSQL<br/>db_parkin_users<br/>5434)]
        DB2[(PostgreSQL<br/>db_parkin_zone<br/>5435)]
        DB3[(PostgreSQL<br/>db_parkin_tickets<br/>5437)]
    end

    subgraph "Security & Testing"
        ZAP[OWASP ZAP<br/>Security Scanner]
    end

    Client -->|HTTP/HTTPS| Kong
    Kong -->|/clientes/*| MC
    Kong -->|/zones/*| ZC
    Kong -->|/tickets/*| MS

    MC --> DB1
    ZC --> DB2
    MS --> DB3

    MC -.->|Publish Events| RabbitMQ
    ZC -.->|Publish Events| RabbitMQ
    MS -.->|Publish Events| RabbitMQ
    RabbitMQ -.->|Consume Events| NS

    ZAP -.->|Scan| Kong
    ZAP -.->|Scan| MC
    ZAP -.->|Scan| ZC
    ZAP -.->|Scan| MS

    style Kong fill:#00758f,stroke:#003f5c,color:#fff
    style RabbitMQ fill:#ff6600,stroke:#cc5200,color:#fff
    style MC fill:#6db33f,stroke:#4a8b2c,color:#fff
    style ZC fill:#6db33f,stroke:#4a8b2c,color:#fff
    style MS fill:#68a063,stroke:#4a7849,color:#fff
    style NS fill:#e0234e,stroke:#b31d3f,color:#fff
```

## 2. Diagrama de Flujo de Comunicación Síncrona

```mermaid
sequenceDiagram
    participant C as Cliente
    participant K as Kong Gateway
    participant MS as Microservicio
    participant DB as Base de Datos

    C->>K: HTTP Request
    activate K
    K->>K: Validar Rate Limit
    K->>K: Aplicar CORS
    K->>K: Enrutar Request
    K->>MS: Forward Request
    activate MS
    MS->>DB: Query/Update
    activate DB
    DB-->>MS: Result
    deactivate DB
    MS-->>K: Response
    deactivate MS
    K-->>C: HTTP Response
    deactivate K
```

## 3. Diagrama de Flujo de Comunicación Asíncrona

```mermaid
sequenceDiagram
    participant MC as mc-clientes
    participant RMQ as RabbitMQ
    participant NS as notification-service
    participant Ext as Sistema Externo<br/>(Email/SMS)

    MC->>MC: Crear Usuario
    MC->>RMQ: Publish Event<br/>(user.created)
    activate RMQ
    Note over RMQ: Exchange: notifications<br/>Queue: notification_queue
    RMQ->>NS: Consume Event
    deactivate RMQ
    activate NS
    NS->>NS: Procesar Notificación
    NS->>Ext: Enviar Email/SMS
    activate Ext
    Ext-->>NS: Confirmación
    deactivate Ext
    NS->>NS: Guardar en BD
    deactivate NS
```

## 4. Diagrama de Componentes por Microservicio

```mermaid
graph LR
    subgraph "mc-clientes (Spring Boot)"
        MC_Controller[Controller Layer]
        MC_Service[Service Layer]
        MC_Repository[Repository Layer]
        MC_RabbitMQ[RabbitMQ Publisher]
        
        MC_Controller --> MC_Service
        MC_Service --> MC_Repository
        MC_Service --> MC_RabbitMQ
    end

    subgraph "zone-core (Spring Boot)"
        ZC_Controller[Controller Layer]
        ZC_Service[Service Layer]
        ZC_Repository[Repository Layer]
        ZC_RabbitMQ[RabbitMQ Publisher]
        
        ZC_Controller --> ZC_Service
        ZC_Service --> ZC_Repository
        ZC_Service --> ZC_RabbitMQ
    end

    subgraph "ms-tickets (GraphQL)"
        MS_Resolvers[GraphQL Resolvers]
        MS_Services[Services]
        MS_Entities[TypeORM Entities]
        MS_RabbitMQ[RabbitMQ Publisher]
        
        MS_Resolvers --> MS_Services
        MS_Services --> MS_Entities
        MS_Services --> MS_RabbitMQ
    end

    subgraph "notification-service (NestJS)"
        NS_Controller[REST Controller]
        NS_Service[Notification Service]
        NS_RabbitMQ[RabbitMQ Consumer]
        NS_Repository[Repository]
        
        NS_Controller --> NS_Service
        NS_RabbitMQ --> NS_Service
        NS_Service --> NS_Repository
    end
```

## 5. Diagrama de Despliegue (Contenedores)

```mermaid
graph TB
    subgraph "Docker Network: parkin-network"
        subgraph "Gateway Container"
            Kong_C[kong-gateway]
        end

        subgraph "Database Containers"
            Kong_DB[kong-database]
            PG_C[postgres-clientes]
            PG_Z[postgres-zone]
            PG_T[postgres-tickets]
        end

        subgraph "Service Containers"
            MC_C[mc-clientes]
            ZC_C[zone-core]
            MS_C[ms-tickets]
            NS_C[notification-service]
        end

        subgraph "External (Host)"
            RMQ_H[RabbitMQ<br/>host.docker.internal]
        end

        Kong_C --> Kong_DB
        MC_C --> PG_C
        ZC_C --> PG_Z
        MS_C --> PG_T

        Kong_C -.-> MC_C
        Kong_C -.-> ZC_C
        Kong_C -.-> MS_C

        MC_C -.->|host-gateway| RMQ_H
        ZC_C -.->|host-gateway| RMQ_H
        MS_C -.->|host-gateway| RMQ_H
        NS_C -.->|host-gateway| RMQ_H
    end

    style Kong_C fill:#00758f,color:#fff
    style RMQ_H fill:#ff6600,color:#fff
    style MC_C fill:#6db33f,color:#fff
    style ZC_C fill:#6db33f,color:#fff
    style MS_C fill:#68a063,color:#fff
    style NS_C fill:#e0234e,color:#fff
```

## 6. Diagrama de Base de Datos (Database per Service)

```mermaid
graph LR
    subgraph "Database Isolation Pattern"
        MC[mc-clientes<br/>Service]
        ZC[zone-core<br/>Service]
        MS[ms-tickets<br/>Service]

        DB1[(db_parkin_users<br/>Tabla: usuarios<br/>clientes, roles)]
        DB2[(db_parkin_zone<br/>Tabla: zonas<br/>tarifas, horarios)]
        DB3[(db_parkin_tickets<br/>Tabla: tickets<br/>transacciones)]

        MC -->|Exclusive Access| DB1
        ZC -->|Exclusive Access| DB2
        MS -->|Exclusive Access| DB3
    end

    style DB1 fill:#336791,color:#fff
    style DB2 fill:#336791,color:#fff
    style DB3 fill:#336791,color:#fff
```

## 7. Diagrama de Patrones de RabbitMQ

```mermaid
graph TB
    subgraph "RabbitMQ Message Flow"
        subgraph "Publishers"
            MC[mc-clientes]
            ZC[zone-core]
            MS[ms-tickets]
        end

        subgraph "Exchanges"
            EX1[notifications.exchange<br/>Type: topic]
            EX2[events.exchange<br/>Type: fanout]
        end

        subgraph "Queues"
            Q1[notification_queue]
            Q2[audit_queue]
            Q3[analytics_queue]
        end

        subgraph "Consumers"
            NS[notification-service]
            AS[audit-service]
            AN[analytics-service]
        end

        MC -->|user.created| EX1
        MC -->|user.updated| EX1
        ZC -->|zone.created| EX1
        MS -->|ticket.created| EX1

        MC -->|events| EX2
        ZC -->|events| EX2
        MS -->|events| EX2

        EX1 -->|Routing Key| Q1
        EX2 --> Q2
        EX2 --> Q3

        Q1 --> NS
        Q2 -.-> AS
        Q3 -.-> AN
    end

    style EX1 fill:#ff6600,color:#fff
    style EX2 fill:#ff6600,color:#fff
    style NS fill:#e0234e,color:#fff
```

## 8. Diagrama de Kong Plugins y Routing

```mermaid
graph TB
    Client[Cliente]
    
    subgraph "Kong Gateway"
        direction TB
        Entry[Entry Point :9000]
        
        subgraph "Plugins Pipeline"
            CORS[CORS Plugin]
            RateLimit[Rate Limiting<br/>100/min<br/>1000/hour]
            Auth[Authentication<br/>opcional]
            Logging[Request Logging]
        end

        subgraph "Routes"
            R1[Route: /clientes/*]
            R2[Route: /zones/*]
            R3[Route: /tickets/*]
        end

        subgraph "Services"
            S1[Service: clientes-service<br/>Target: mc-clientes:8081]
            S2[Service: zones-service<br/>Target: zone-core:8080]
            S3[Service: tickets-service<br/>Target: ms-tickets:4000]
        end
    end

    subgraph "Upstream Services"
        US1[mc-clientes]
        US2[zone-core]
        US3[ms-tickets]
    end

    Client --> Entry
    Entry --> CORS
    CORS --> RateLimit
    RateLimit --> Auth
    Auth --> Logging
    Logging --> R1 & R2 & R3
    
    R1 --> S1
    R2 --> S2
    R3 --> S3

    S1 --> US1
    S2 --> US2
    S3 --> US3

    style Entry fill:#00758f,color:#fff
    style CORS fill:#4caf50,color:#fff
    style RateLimit fill:#ff9800,color:#fff
    style Auth fill:#2196f3,color:#fff
```

## Notas de Uso

### Visualización en VS Code
1. Instala la extensión "Markdown Preview Mermaid Support"
2. Abre este archivo y presiona `Ctrl+Shift+V` para ver la preview

### Visualización en Web
1. Copia cualquier diagrama
2. Pégalo en: https://mermaid.live/
3. Exporta como PNG/SVG según necesites

### Edición de Diagramas
- Modifica el código Mermaid según tus necesidades
- Sintaxis: https://mermaid.js.org/intro/
