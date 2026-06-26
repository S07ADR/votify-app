# Votify

> Aplicación web **full stack** para la creación y gestión de votaciones, con autenticación, recuento configurable de votos, estados de evento y visualización de resultados en tiempo real.

<p align="left">
  <img src="https://img.shields.io/badge/Java-21-007396?logo=openjdk&logoColor=white" alt="Java 21">
  <img src="https://img.shields.io/badge/Spring_Boot-3-6DB33F?logo=springboot&logoColor=white" alt="Spring Boot">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/PostgreSQL-DB-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white" alt="Vite">
</p>

Proyecto desarrollado en equipo durante el Grado en Ingeniería Informática (rama de Ingeniería del Software) de la Universitat Politècnica de València, en el marco de las asignaturas de **Diseño de Software** y **Proceso de Software**, donde fue **distinguido como mejor proyecto**.

---

## Tabla de contenidos

- [Características](#características)
- [Stack tecnológico](#stack-tecnológico)
- [Arquitectura](#arquitectura)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Puesta en marcha](#puesta-en-marcha)
- [Metodología de trabajo](#metodología-de-trabajo)
- [Equipo](#equipo)

---

## Características

- **Gestión de votaciones y proyectos**: creación, configuración y seguimiento de eventos de votación.
- **Autenticación y autorización** basada en **JWT** con Spring Security (registro, login y rutas protegidas).
- **Estrategias de recuento configurables**: el cálculo de resultados se resuelve mediante distintas estrategias intercambiables.
- **Estados de evento**: el ciclo de vida de cada votación se modela como una máquina de estados.
- **Notificaciones** ante cambios relevantes mediante un sistema de observadores.
- **Visualización de resultados** con gráficas interactivas.
- **Gestión de materiales/archivos** sobre almacenamiento de objetos compatible con S3.
- **Exportación a PDF** de resultados e información de las votaciones.
- **Interfaz moderna y responsive** con soporte de tema claro/oscuro.

## Stack tecnológico

**Frontend**
- React 19 + TypeScript
- Vite como bundler (plugin React SWC)
- TailwindCSS 4 + shadcn/ui + Radix UI
- React Router 7
- Axios (consumo de la API REST)
- Recharts (gráficas), Lucide (iconos), Sonner (notificaciones)

**Backend**
- Java 21 + Spring Boot
- Spring Web MVC, Spring Security, Spring Data JPA
- Autenticación JWT (jjwt)
- PostgreSQL como base de datos
- SDK de AWS S3 para almacenamiento de objetos
- Apache PDFBox para generación de PDF
- Lombok

## Arquitectura

El backend sigue una **arquitectura por capas** (controller → service → repository → entity), con DTOs y converters para aislar el modelo de dominio de la API. Sobre esa base se aplican varios **patrones de diseño** para mantener el código desacoplado y extensible:

| Patrón | Uso en el proyecto |
|---|---|
| **Factory** | Creación de proyectos y votos según su tipo, encapsulando la lógica de instanciación. |
| **Strategy** | Distintas estrategias de recuento de votos intercambiables en tiempo de ejecución. |
| **State** | Modelado del ciclo de vida de los eventos de votación como máquina de estados. |
| **Observer** | Notificaciones automáticas ante cambios de estado relevantes. |

La configuración sensible (base de datos, JWT, almacenamiento) se externaliza por completo mediante **variables de entorno**, sin credenciales en el código.

## Estructura del proyecto

```
votify/
├── backend/                # API REST (Java 21 + Spring Boot)
│   └── src/main/java/com/openpaw/votify/
│       ├── config/         # Configuración (seguridad, beans)
│       ├── controller/     # Endpoints REST
│       ├── service/        # Lógica de negocio
│       ├── repository/     # Acceso a datos (JPA)
│       ├── entity/         # Entidades de dominio
│       ├── dto/            # Objetos de transferencia
│       ├── factory/        # Patrón Factory
│       ├── countStrategy/  # Patrón Strategy (recuento)
│       ├── eventState/     # Patrón State (estados de evento)
│       └── observer/       # Patrón Observer (notificaciones)
└── frontend/               # SPA (React 19 + TypeScript + Vite)
    └── src/
        ├── pages/          # Vistas/rutas
        ├── features/       # Funcionalidades por dominio
        ├── components/     # Componentes reutilizables
        ├── services/       # Cliente de la API (axios)
        ├── hooks/          # Hooks personalizados
        └── lib/            # Utilidades
```

## Puesta en marcha

### Requisitos previos

- Java 21 y Maven
- Node.js 18+ y npm
- Una base de datos PostgreSQL

### Backend

```bash
cd backend
# Configura las variables de entorno (ver más abajo)
./mvnw spring-boot:run
```

La API arranca por defecto en `http://localhost:9090`.

Variables de entorno necesarias (no se incluyen credenciales en el repositorio):

```env
DB_URL=jdbc:postgresql://<host>:<puerto>/<base_de_datos>
DB_USERNAME=<usuario>
DB_PASSWORD=<contraseña>
JWT_SECRET=<secreto_para_firmar_tokens>
STORAGE_URL=<endpoint_s3>
STORAGE_REGION=<region>
S3_ACCESS_KEY=<access_key>
S3_SECRET=<secret_key>
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

La aplicación de desarrollo se sirve con Vite. Configura la URL del backend en `.env.development`:

```env
VITE_API_URL=http://localhost:9090
```

## Metodología de trabajo

El proyecto se desarrolló en equipo aplicando **Scrum**, con organización por **ramas de funcionalidad** e integración mediante **pull requests** y revisión de código. El flujo abarcó todo el ciclo: análisis y especificación de requisitos, diseño y arquitectura, implementación, pruebas y despliegue.

## Equipo

Proyecto académico desarrollado en equipo. Autor de este repositorio: **Adrián Carrión Hervás** ([@S07ADR](https://github.com/S07ADR)).

> Nota: repositorio publicado con fines de portfolio. La configuración sensible se gestiona mediante variables de entorno y no se incluye ninguna credencial.
