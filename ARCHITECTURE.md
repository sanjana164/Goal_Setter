# AtomQuest: System Architecture

The following diagram illustrates the high-level architecture of the AtomQuest Goal Setting & Tracking Portal, built with the Next.js App Router (React), MongoDB, and stateless JWT Authentication.

```mermaid
graph TD
    %% Define Styles
    classDef frontend fill:#3b82f6,stroke:#1d4ed8,stroke-width:2px,color:#fff;
    classDef backend fill:#10b981,stroke:#047857,stroke-width:2px,color:#fff;
    classDef database fill:#f59e0b,stroke:#b45309,stroke-width:2px,color:#fff;
    classDef auth fill:#8b5cf6,stroke:#6d28d9,stroke-width:2px,color:#fff;
    classDef user fill:#64748b,stroke:#334155,stroke-width:2px,color:#fff;

    %% Actors
    U1(["Employee"]):::user
    U2(["Manager"]):::user
    U3(["Admin"]):::user

    %% Client Layer (Next.js Frontend)
    subgraph ClientLayer ["Client Layer (Next.js UI)"]
        UI_Login["Login & Register Pages"]:::frontend
        UI_Dash["Dashboard Layout (Protected)"]:::frontend
        UI_Goal["Goal Management (Create/Edit/Submit)"]:::frontend
        UI_CheckIn["Quarterly Check-ins & Review"]:::frontend
        UI_Admin["Admin Governance & Export"]:::frontend
    end

    %% API Layer (Next.js Server / Backend)
    subgraph APILayer ["API Layer (Next.js Server Routes)"]
        API_Auth["/api/auth/* (Login/Register)"]:::backend
        API_Goals["/api/goals/* (CRUD & Submit)"]:::backend
        API_Team["/api/team/* (Approvals & Shared KPIs)"]:::backend
        API_CheckIn["/api/checkins/* (Progress Logs)"]:::backend
        API_Admin["/api/admin/stats (Metrics & Export)"]:::backend
    end

    %% Auth & Middleware
    Middleware{"Next.js Edge Proxy\n(JWT Decryption & Route Protection)"}:::auth
    Cookie[("HTTP-Only Secure Cookie\n(Stateless JWT Session)")]:::auth

    %% Database Layer
    subgraph DatabaseLayer ["Database Layer (MongoDB)"]
        DB_User[("Users Collection\n(Roles & Hierarchy)")]:::database
        DB_Goal[("Goals Collection\n(Targets & Weightage)")]:::database
        DB_CheckIn[("Check-ins Collection\n(Actuals & Feedback)")]:::database
    end

    %% Connections
    U1 -->|Interacts| UI_Login
    U2 -->|Interacts| UI_Login
    U3 -->|Interacts| UI_Login

    UI_Login -->|POST Credentials| API_Auth
    API_Auth -->|Sign JWT & Set Cookie| Cookie
    
    %% Middleware Protection
    UI_Dash -.->|Validates Request| Middleware
    Middleware -->|Reads| Cookie
    Middleware -->|Allow/Block| UI_Goal
    
    %% API Calls
    UI_Goal -->|Fetch/Mutate| API_Goals
    UI_CheckIn -->|Fetch/Mutate| API_CheckIn
    UI_Dash -->|Manager Actions| API_Team
    UI_Admin -->|Admin Actions| API_Admin

    %% DB Interactions (Mongoose)
    API_Auth <-->|Read/Write| DB_User
    API_Goals <-->|Read/Write| DB_Goal
    API_Team <-->|Read/Write| DB_Goal
    API_CheckIn <-->|Read/Write| DB_CheckIn
    API_Admin <-->|Read| DB_User
    API_Admin <-->|Read| DB_Goal
    API_Admin <-->|Read| DB_CheckIn
```

## Data Flow Highlights
1. **Stateless Authentication:** Passwords are hashed via `bcryptjs`. Upon login, a JWT is signed using the `jose` edge-compatible library and stored in an HTTP-Only cookie, preventing XSS attacks.
2. **Edge Proxy:** The Next.js `proxy.js` intercepts all requests to `/dashboard/*`, decrypts the JWT to verify the session, and seamlessly blocks unauthenticated users without hitting the main Node.js server.
3. **Mongoose ODM:** Defines strict Schemas (`Goal`, `CheckIn`, `User`) ensuring data integrity (e.g., ensuring enum types for status, numeric types for weightage) before interacting with the NoSQL MongoDB instance.
