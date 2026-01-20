# Arquitectura del Sistema de Microservicios - Parkin

## Descripción General

Este proyecto implementa una **arquitectura de microservicios** para el sistema Parkin, utilizando **Kong API Gateway** como punto de entrada único y **RabbitMQ** como sistema de mensajería asíncrona para comunicación entre servicios.

## Componentes Principales

### 1. **Kong API Gateway** (Puerto 9000/9001)
- **Función**: Punto de entrada único para todas las solicitudes del cliente
- **Características**:
  - Enrutamiento dinámico hacia microservicios
  - Plugins de seguridad (CORS, Rate Limiting)
  - Balanceo de carga
  - Admin API para configuración
  - Base de datos PostgreSQL dedicada (Puerto 5436)

### 2. **Microservicios**

#### a. **mc-clientes** (Spring Boot - Puerto 8081)
- **Tecnología**: Java con Spring Boot
- **Base de datos**: PostgreSQL (Puerto 5434)
- **Responsabilidad**: Gestión de clientes/usuarios
- **Comunicación**: 
  - REST API
  - RabbitMQ para eventos asíncronos

#### b. **zone-core** (Spring Boot - Puerto 8080)
- **Tecnología**: Java con Spring Boot
- **Base de datos**: PostgreSQL (Puerto 5435)
- **Responsabilidad**: Gestión de zonas de estacionamiento
- **Comunicación**: 
  - REST API
  - RabbitMQ para eventos asíncronos

#### c. **ms-tickets** (GraphQL - Puerto 4000)
- **Tecnología**: Node.js/TypeScript con Apollo GraphQL
- **Base de datos**: PostgreSQL (Puerto 5437)
- **Responsabilidad**: Gestión de tickets de estacionamiento
- **Comunicación**: 
  - GraphQL API
  - RabbitMQ para eventos asíncronos

#### d. **notification-service** (NestJS)
- **Tecnología**: Node.js/TypeScript con NestJS
- **Responsabilidad**: Servicio de notificaciones
- **Comunicación**: 
  - Consumidor de eventos de RabbitMQ
  - Envío de notificaciones (email, push, etc.)

### 3. **Sistema de Mensajería**

#### **RabbitMQ** (Puerto 5672)
- **Función**: Message broker para comunicación asíncrona
- **Patrón**: Pub/Sub (Publicación/Suscripción)
- **Uso**:
  - Desacoplamiento entre microservicios
  - Procesamiento asíncrono de notificaciones
  - Eventos de dominio (domain events)

### 4. **Bases de Datos**

Cada microservicio tiene su propia base de datos PostgreSQL (Database per Service pattern):
- **kong-database**: Base de datos de Kong (Puerto 5436)
- **postgres-clientes**: BD para mc-clientes (Puerto 5434)
- **postgres-zone**: BD para zone-core (Puerto 5435)
- **postgres-tickets**: BD para ms-tickets (Puerto 5437)

### 5. **Seguridad**

#### **OWASP ZAP** (Zed Attack Proxy)
- **Función**: Herramienta de pruebas de seguridad
- **Características**:
  - Escaneo de vulnerabilidades
  - Análisis de seguridad automatizado
  - Generación de reportes

## Patrones de Arquitectura Implementados

### 1. **API Gateway Pattern**
- Kong actúa como punto de entrada único
- Enrutamiento centralizado
- Políticas de seguridad unificadas

### 2. **Database per Service**
- Cada microservicio tiene su propia base de datos
- Independencia de datos
- Escalabilidad independiente

### 3. **Event-Driven Architecture**
- Comunicación asíncrona vía RabbitMQ
- Desacoplamiento entre servicios
- Procesamiento eventual consistente

### 4. **Containerization**
- Todos los servicios dockerizados
- Orquestación con Docker Compose
- Portabilidad y consistencia

## Flujo de Comunicación

### Comunicación Síncrona (REST/GraphQL)
```
Cliente → Kong Gateway → Microservicio → Base de Datos
```

### Comunicación Asíncrona (Eventos)
```
Microservicio A → RabbitMQ → Notification Service
                          → Microservicio B
```

## Ventajas de esta Arquitectura

1. **Escalabilidad**: Cada servicio puede escalar independientemente
2. **Resiliencia**: Falla aislada de servicios
3. **Mantenibilidad**: Equipos independientes por servicio
4. **Flexibilidad Tecnológica**: Diferentes tecnologías por servicio (Java, Node.js)
5. **Desacoplamiento**: Comunicación asíncrona reduce dependencias
6. **Seguridad Centralizada**: Kong gestiona autenticación y autorización

## Red y Networking

- **Red Docker**: `parkin-network` (Bridge)
- **Comunicación Interna**: Resolución de nombres por servicio
- **Host Networking**: Acceso a RabbitMQ externo vía `host.docker.internal`

## Puertos Expuestos

| Servicio | Puerto | Descripción |
|----------|--------|-------------|
| Kong Proxy | 9000 | API Gateway - Punto de entrada |
| Kong Admin | 9001 | Admin API de Kong |
| mc-clientes | 8081 | Microservicio de clientes |
| zone-core | 8080 | Microservicio de zonas |
| ms-tickets | 4000 | Microservicio de tickets (GraphQL) |
| postgres-clientes | 5434 | BD de clientes |
| postgres-zone | 5435 | BD de zonas |
| kong-database | 5436 | BD de Kong |
| postgres-tickets | 5437 | BD de tickets |
| RabbitMQ | 5672 | Message Broker |

## Herramientas de Testing y Monitoreo

- **Postman**: Colecciones de pruebas (POSTMAN_GUIDE.md)
- **OWASP ZAP**: Pruebas de seguridad (SECURITY_TESTING.md)
- **Scripts de Testing**: Automatización de pruebas

---

## Diagrama de Arquitectura (Mermaid)

Consulta los diagramas en el archivo [ARCHITECTURE_DIAGRAMS.md](ARCHITECTURE_DIAGRAMS.md)
