# Shipment Dispatch Management Platform

A full-stack platform for managing shipments, assigning carriers, dispatching orders and tracking shipment status with role-based access control.

## Table of Contents

- [1. Features](#1-features)
  - [1.1 High-level features](#11-high-level-features)
  - [1.2 Feature modules](#12-feature-modules)
  - [1.3 Engineering features](#13-engineering-features)
- [2. Tech Stack](#2-tech-stack)
- [3. Roles and Permissions](#3-roles-and-permissions)
- [4. Application Architecture](#4-application-architecture)
  - [4.1 Layers](#41-layers)
  - [4.2 How the layers communicate](#42-how-the-layers-communicate)
- [5. Dispatch Workflow](#5-dispatch-workflow)
  - [5.1 Example scenario](#51-example-scenario)
  - [5.2 Step-by-step execution](#52-step-by-step-execution)
  - [5.3 Flow diagram](#53-flow-diagram)
  - [5.4 Example API responses](#54-example-api-responses)
  - [5.5 Synchronous processing (v1 decision)](#55-synchronous-processing-v1-decision)
- [6. Project Structure](#6-project-structure)
  - [6.1 Backend folder structure](#61-backend-folder-structure)
  - [6.2 Frontend folder structure](#62-frontend-folder-structure)
- [7. UI Pages and Routes](#7-ui-pages-and-routes)
- [8. Database Design](#8-database-design)
  - [8.1 MongoDB collections](#81-mongodb-collections)
  - [8.2 Database relationship diagram](#82-database-relationship-diagram)
  - [8.3 Important design decisions](#83-important-design-decisions)
  - [8.4 Shipment status vs dispatch status](#84-shipment-status-vs-dispatch-status)
  - [8.5 Common design conventions](#85-common-design-conventions)
- [9. Collection Definitions](#9-collection-definitions)
  - [9.1 Users](#91-users)
  - [9.2 Carriers](#92-carriers)
  - [9.3 Shipments](#93-shipments)
  - [9.4 Dispatches](#94-dispatches)
  - [9.5 Shipment events](#95-shipment-events)
  - [9.6 How the five collections relate](#96-how-the-five-collections-relate)
  - [9.7 Data integrity and deletion strategy](#97-data-integrity-and-deletion-strategy)
  - [9.8 Transaction strategy](#98-transaction-strategy)
  - [9.9 Final MVP collection list](#99-final-mvp-collection-list)
- [10. Final Schema (Locked)](#10-final-schema-locked)
- [11. Idempotency](#11-idempotency)
- [12. Background Processing](#12-background-processing)
- [13. Authentication Tokens](#13-authentication-tokens)
- [14. API Conventions](#14-api-conventions)

---

## 1. Features

### 1.1 High-level features

- Login screen with JWT-based authentication
- Shipment / order list
- Search, filtering, sorting and pagination
- Shipment details page
- Status update workflow
- Retry failed API requests
- Dashboard with shipment metrics
- Role-based UI visibility
- Unit and component tests
- Dockerized frontend and backend

### 1.2 Feature modules

#### Dashboard and analytics

- Total shipments
- Pending, dispatched, delivered and failed shipments
- Shipment status charts
- Recent shipment activity

#### Shipment management

- Shipment / order listing
- Search, filters, sorting and pagination
- Shipment details
- Create and update shipments
- Shipment status history

#### Dispatch workflow

- Assign carrier
- Dispatch shipment
- Status transition validation
- Failed dispatch handling
- Retry failed requests

#### Authentication and authorization

- JWT authentication
- Role-based access control
- Admin, Dispatcher and Viewer roles
- Protected frontend and backend routes

### 1.3 Engineering features

- Retry mechanism with exponential backoff
- Idempotency keys to prevent duplicate dispatches
- Database indexing
- Centralized error handling
- API rate limiting
- Unit and integration tests
- Structured logging
- Docker Compose
- API documentation using Swagger

> **Especially important:** implement a proper retry mechanism. Do not simply retry every failed request. Distinguish between **transient errors** (timeouts, `503`) and **permanent errors** (invalid payload, `400`).

---

## 2. Tech Stack

| Area                   | Technologies                                              |
| ---------------------- | --------------------------------------------------------- |
| Frontend               | React.js, Tailwind CSS, Redux Toolkit, React Router       |
| Backend                | Node.js, Express.js, JWT, REST APIs                       |
| Database               | MongoDB, Mongoose, indexing and aggregation               |
| Testing and deployment | Jest / Vitest, Supertest, Docker, Docker Compose          |
| Additional             | Swagger, Winston, GitHub Actions                          |

### Final technology selection

| Technology        | Selection                      |
| ----------------- | ------------------------------ |
| Frontend          | React.js                       |
| Language          | JavaScript                     |
| Build tool        | Vite                           |
| Styling           | Tailwind CSS                   |
| State management  | Redux Toolkit                  |
| API management    | RTK Query                      |
| Routing           | React Router                   |
| HTTP client       | Axios                          |
| Backend           | Node.js                        |
| Framework         | Express.js                     |
| Database          | MongoDB                        |
| ODM               | Mongoose                       |
| Authentication    | JWT                            |
| Password hashing  | bcrypt                         |
| Logging           | Winston                        |
| API documentation | Swagger                        |
| Backend testing   | Jest + Supertest               |
| Frontend testing  | Vitest + React Testing Library |

---

## 3. Roles and Permissions

| Role       | Permissions                                         |
| ---------- | --------------------------------------------------- |
| Admin      | Full system access, user management, configuration  |
| Dispatcher | Manage shipments, assign carriers, dispatch, retry  |
| Viewer     | Read-only dashboard, shipment details and reports   |

---

## 4. Application Architecture

### 4.1 Layers

The application has four primary layers.

#### Layer 1 — Presentation Layer (React.js)

- Dashboard
- Shipment listing
- Shipment details
- Dispatch management
- User management
- Login

#### Layer 2 — API / Controller Layer (Express.js)

- Routes
- Authentication middleware
- Authorization middleware
- Request validation
- Controllers
- Centralized error handling

#### Layer 3 — Business Logic Layer (Node.js services)

- Shipment service
- Dispatch service
- Carrier service
- User service
- Status transition validation
- Dispatch business rules

#### Layer 4 — Data Access Layer (MongoDB + Mongoose)

- Models
- Database queries
- Indexes
- Aggregations
- Data persistence

### 4.2 How the layers communicate

```mermaid
flowchart TD
    A[React Component] --> B[API Request - Axios]
    B --> C[Express Route]
    C --> D[Middleware]
    D --> E[Controller]
    E --> F[Service]
    F --> G[Model / Database]
    G --> H[(MongoDB)]
```

---

## 5. Dispatch Workflow

What happens when a dispatcher clicks **Dispatch**?

This section describes the basic business workflow first, without introducing queues, Redis, exponential backoff or advanced distributed processing.

### 5.1 Example scenario

A dispatcher opens the shipment listing and sees:

| Shipment | Carrier        | Status     | Action   |
| -------- | -------------- | ---------- | -------- |
| SHP-1001 | Fast Logistics | Ready      | Dispatch |
| SHP-1002 | Express Cargo  | Ready      | Dispatch |
| SHP-1003 | Fast Logistics | Dispatched | View     |

### 5.2 Step-by-step execution

1. **Dispatcher clicks Dispatch**

   React handles the click event. The frontend sends:

   ```http
   POST /api/v1/shipments/:id/dispatch
   ```

2. **Authentication middleware**

   Backend checks whether the user is logged in and has a valid access token.

3. **Authorization middleware**

   Checks whether the user has the Dispatcher or Admin role. A Viewer cannot dispatch.

4. **Dispatch controller**

   Receives the request, extracts the shipment ID and calls the dispatch service.

5. **Dispatch service**

   Performs business validations:
   - Does the shipment exist?
   - Is the shipment ready for dispatch?
   - Is a carrier assigned?
   - Has it already been dispatched?

6. **Carrier processing**

   For the initial implementation, a carrier API response is simulated internally. The carrier accepts or rejects the dispatch request.

7. **Update MongoDB**

   If successful:
   - Update shipment status to `DISPATCHED`
   - Create a dispatch record
   - Create a shipment event

8. **Send API response**

   Backend returns the updated shipment and dispatch information.

9. **Update React UI**

   React updates the shipment status, shows a success message and refreshes the relevant listing data.

### 5.3 Flow diagram

```mermaid
flowchart TD
    A[Dispatcher clicks Dispatch] --> B[POST Dispatch API]
    B --> C[Authentication]
    C --> D[Role Authorization]
    D --> E[Dispatch Controller]
    E --> F[Dispatch Service]
    F --> G{Validate shipment}
    G -- Invalid --> H[Return error]
    G -- Valid --> I[Process carrier request]
    I --> J{Carrier accepted?}
    J -- Yes --> K[Update shipment to DISPATCHED]
    J -- No --> L[Update dispatch as FAILED]
    K --> M[Save dispatch and shipment event]
    L --> M
    M --> N[Return API response]
    H --> N
    N --> O[Update React UI]
```

### 5.4 Example API responses

Successful dispatch:

```json
{
  "success": true,
  "message": "Shipment dispatched successfully",
  "data": {
    "shipmentNumber": "SHP-1001",
    "status": "DISPATCHED",
    "carrier": "Fast Logistics"
  }
}
```

Already dispatched:

```json
{
  "success": false,
  "message": "Shipment has already been dispatched"
}
```

### 5.5 Synchronous processing (v1 decision)

For the first version, dispatch processing is **synchronous**:

```mermaid
flowchart LR
    A[Click] --> B[API] --> C[Validation] --> D[Carrier simulation] --> E[MongoDB update] --> F[Response]
```

Asynchronous processing and retry scheduling can be added later.

---

## 6. Project Structure

### 6.1 Backend folder structure

```text
backend/
│
├── src/
│   │
│   ├── config/
│   │   ├── database.js
│   │   ├── env.js
│   │   └── logger.js
│   │
│   ├── modules/
│   │   │
│   │   ├── auth/
│   │   │   ├── auth.routes.js
│   │   │   ├── auth.controller.js
│   │   │   ├── auth.service.js
│   │   │   └── auth.validation.js
│   │   │
│   │   ├── users/
│   │   │   ├── user.model.js
│   │   │   ├── user.routes.js
│   │   │   ├── user.controller.js
│   │   │   ├── user.service.js
│   │   │   └── user.validation.js
│   │   │
│   │   ├── shipments/
│   │   │   ├── shipment.model.js
│   │   │   ├── shipment.routes.js
│   │   │   ├── shipment.controller.js
│   │   │   ├── shipment.service.js
│   │   │   └── shipment.validation.js
│   │   │
│   │   ├── carriers/
│   │   │   ├── carrier.model.js
│   │   │   ├── carrier.routes.js
│   │   │   ├── carrier.controller.js
│   │   │   ├── carrier.service.js
│   │   │   └── carrier.validation.js
│   │   │
│   │   ├── dispatches/
│   │   │   ├── dispatch.model.js
│   │   │   ├── dispatch.routes.js
│   │   │   ├── dispatch.controller.js
│   │   │   ├── dispatch.service.js
│   │   │   └── dispatch.validation.js
│   │   │
│   │   ├── dashboard/
│   │   │   ├── dashboard.routes.js
│   │   │   ├── dashboard.controller.js
│   │   │   └── dashboard.service.js
│   │   │
│   │   └── shipment-events/
│   │       ├── shipment-event.model.js
│   │       ├── shipment-event.service.js
│   │       └── shipment-event.routes.js
│   │
│   ├── middleware/
│   │   ├── authenticate.js
│   │   ├── authorize.js
│   │   ├── validate.js
│   │   ├── not-found.js
│   │   └── error-handler.js
│   │
│   ├── utils/
│   │   ├── api-response.js
│   │   ├── async-handler.js
│   │   ├── generate-token.js
│   │   └── pagination.js
│   │
│   ├── constants/
│   │   ├── roles.js
│   │   ├── shipment-status.js
│   │   └── dispatch-status.js
│   │
│   ├── docs/
│   │   └── swagger.js
│   │
│   ├── app.js
│   └── server.js
│
├── tests/
│
├── .env
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

#### What each important file does

| File                     | Responsibility                       |
| ------------------------ | ------------------------------------ |
| `shipment.model.js`      | Defines MongoDB shipment schema      |
| `shipment.routes.js`     | Defines shipment endpoints           |
| `shipment.controller.js` | Handles HTTP requests                |
| `shipment.service.js`    | Implements shipment business logic   |
| `shipment.validation.js` | Validates request data               |
| `database.js`            | Establishes MongoDB connection       |
| `authenticate.js`        | Verifies user authentication         |
| `authorize.js`           | Checks user permissions              |
| `error-handler.js`       | Handles application errors           |
| `app.js`                 | Configures Express and middleware    |
| `server.js`              | Starts the HTTP server               |

### 6.2 Frontend folder structure

JavaScript + JSX only.

```text
frontend/
│
├── public/
│
├── src/
│   │
│   ├── app/
│   │   ├── store.js
│   │   └── hooks.js
│   │
│   ├── assets/
│   │   ├── images/
│   │   └── icons/
│   │
│   ├── components/
│   │   │
│   │   ├── common/
│   │   │   ├── Button.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Loader.jsx
│   │   │   └── StatusBadge.jsx
│   │   │
│   │   ├── layout/
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Header.jsx
│   │   │   └── MainLayout.jsx
│   │   │
│   │   └── tables/
│   │       ├── DataTable.jsx
│   │       └── Pagination.jsx
│   │
│   ├── features/
│   │   │
│   │   ├── auth/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── authSlice.js
│   │   │   └── authApi.js
│   │   │
│   │   ├── dashboard/
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── DashboardCards.jsx
│   │   │   └── dashboardApi.js
│   │   │
│   │   ├── shipments/
│   │   │   ├── ShipmentListPage.jsx
│   │   │   ├── ShipmentDetailsPage.jsx
│   │   │   ├── CreateShipmentPage.jsx
│   │   │   ├── ShipmentForm.jsx
│   │   │   └── shipmentApi.js
│   │   │
│   │   ├── dispatches/
│   │   │   ├── DispatchListPage.jsx
│   │   │   ├── DispatchDetailsPage.jsx
│   │   │   └── dispatchApi.js
│   │   │
│   │   ├── carriers/
│   │   │   ├── CarrierListPage.jsx
│   │   │   ├── CarrierForm.jsx
│   │   │   └── carrierApi.js
│   │   │
│   │   └── users/
│   │       ├── UserListPage.jsx
│   │       ├── UserForm.jsx
│   │       └── userApi.js
│   │
│   ├── routes/
│   │   ├── AppRoutes.jsx
│   │   ├── ProtectedRoute.jsx
│   │   └── RoleBasedRoute.jsx
│   │
│   ├── services/
│   │   └── api.js
│   │
│   ├── hooks/
│   ├── utils/
│   ├── constants/
│   ├── styles/
│   │   └── index.css
│   │
│   ├── App.jsx
│   └── main.jsx
│
├── .env
├── .env.example
├── .gitignore
├── index.html
├── package.json
└── vite.config.js
```

---

## 7. UI Pages and Routes

| Route             | Page                           | Access            |
| ----------------- | ------------------------------ | ----------------- |
| `/login`          | Login                          | Public            |
| `/dashboard`      | Overview dashboard             | All roles         |
| `/shipments`      | Shipment listing               | All roles         |
| `/shipments/new`  | Create shipment                | Admin, Dispatcher |
| `/shipments/:id`  | Shipment details               | All roles         |
| `/dispatches`     | Dispatch management            | All roles         |
| `/dispatches/:id` | Dispatch details and attempts  | All roles         |
| `/carriers`       | Carrier listing                | All roles         |
| `/carriers/:id`   | Carrier details                | Admin, Dispatcher |
| `/analytics`      | Analytics and reports          | All roles         |
| `/users`          | User management                | Admin             |
| `/audit-logs`     | Audit history                  | Admin             |
| `/settings`       | Application settings           | Admin             |

---

## 8. Database Design

### 8.1 MongoDB collections

Recommended MVP database design:

| #   | Collection            | Priority  | Purpose                         |
| --- | --------------------- | --------- | ------------------------------- |
| 1   | `users`               | Essential | Users, credentials and roles    |
| 2   | `shipments`           | Essential | Main shipment information       |
| 3   | `carriers`            | Essential | Carrier information             |
| 4   | `dispatches`          | Essential | Dispatch operation and result   |
| 5   | `shipment_events`     | Essential | Shipment status history         |
| 6   | `dispatch_attempts`   | Later     | Individual retry attempts       |
| 7   | `audit_logs`          | Later     | Detailed user activity          |
| 8   | `idempotency_records` | Later     | Duplicate request protection    |
| 9   | `notifications`       | Later     | Notifications                   |

The MVP starts with the first **five** collections.

### 8.2 Database relationship diagram

```mermaid
erDiagram
    USERS {
        ObjectId _id
        string name
        string email
        string passwordHash
        string role
    }

    CARRIERS {
        ObjectId _id
        string name
        string code
        boolean isActive
    }

    SHIPMENTS {
        ObjectId _id
        string shipmentNumber
        ObjectId carrierId
        ObjectId createdBy
        string status
        object origin
        object destination
    }

    DISPATCHES {
        ObjectId _id
        ObjectId shipmentId
        ObjectId carrierId
        ObjectId createdBy
        string status
        string responseMessage
    }

    SHIPMENT_EVENTS {
        ObjectId _id
        ObjectId shipmentId
        string previousStatus
        string newStatus
        ObjectId performedBy
    }

    USERS ||--o{ SHIPMENTS : creates
    USERS ||--o{ DISPATCHES : initiates
    CARRIERS ||--o{ SHIPMENTS : assigned_to
    SHIPMENTS ||--o{ DISPATCHES : has
    SHIPMENTS ||--o{ SHIPMENT_EVENTS : tracks
```

### 8.3 Important design decisions

1. **Shipment and dispatch remain separate.**
   A shipment represents the actual business order. A dispatch represents an operation to send that shipment to a carrier. They have different lifecycles.

2. **Carrier is a separate collection.**
   A carrier can handle multiple shipments. Reference its `ObjectId` rather than duplicating carrier information inside every shipment.

3. **Shipment events are separate.**
   This allows the complete shipment timeline to be displayed without continuously overwriting historical information.

4. **Dispatch attempts can be postponed.**
   For the initial implementation, store the first attempt's response and details in the dispatch document. When retry functionality is introduced, create a separate `dispatch_attempts` collection.

### 8.4 Shipment status vs dispatch status

Shipment status and dispatch status must not be confused.

| Shipment status      | Dispatch status |
| -------------------- | --------------- |
| `PENDING`            | `PROCESSING`    |
| `READY_FOR_DISPATCH` | `SUCCESS`       |
| `DISPATCHED`         | `FAILED`        |
| `IN_TRANSIT`         | `CANCELLED`     |
| `DELIVERED`          |                 |
| `CANCELLED`          |                 |

For example, if a carrier rejects a dispatch request, the dispatch becomes `FAILED`, but the shipment can remain `READY_FOR_DISPATCH`. This allows the dispatcher to correct the issue and try again.

### 8.5 Common design conventions

| Convention        | Decision                                                          |
| ----------------- | ----------------------------------------------------------------- |
| Database          | MongoDB                                                           |
| ODM               | Mongoose                                                          |
| IDs               | MongoDB `ObjectId`                                                |
| Dates             | UTC dates using `Date`                                            |
| Field naming      | camelCase                                                         |
| Collection naming | `users`, `carriers`, `shipments`, `dispatches`, `shipment_events` |
| Timestamps        | `createdAt` and `updatedAt` where appropriate                     |
| Deletion          | Prefer soft deactivation over deleting operational records        |

---

## 9. Collection Definitions

### 9.1 Users

**Purpose:** store application users and control access through role-based permissions.

#### Fields

| Field          | Type     | Required | Rules                                  |
| -------------- | -------- | -------- | -------------------------------------- |
| `_id`          | ObjectId | Auto     | MongoDB-generated                      |
| `name`         | String   | Yes      | 2–100 characters                       |
| `email`        | String   | Yes      | Unique, lowercase, trimmed             |
| `passwordHash` | String   | Yes      | Store hash only, never plain password  |
| `role`         | String   | Yes      | `ADMIN`, `DISPATCHER`, `VIEWER`        |
| `isActive`     | Boolean  | Yes      | Default `true`                         |
| `lastLoginAt`  | Date     | No       | Updated after successful login         |
| `createdAt`    | Date     | Auto     | Mongoose timestamp                     |
| `updatedAt`    | Date     | Auto     | Mongoose timestamp                     |

#### Sample document

```json
{
  "_id": "ObjectId",
  "name": "John Smith",
  "email": "john@example.com",
  "passwordHash": "hashed_password",
  "role": "DISPATCHER",
  "isActive": true,
  "lastLoginAt": "2026-12-02T08:00:00.000Z",
  "createdAt": "2026-12-01T10:00:00.000Z",
  "updatedAt": "2026-12-02T08:00:00.000Z"
}
```

#### Permissions matrix

| Operation              | Admin | Dispatcher | Viewer |
| ---------------------- | ----- | ---------- | ------ |
| View dashboard         | Yes   | Yes        | Yes    |
| View shipments         | Yes   | Yes        | Yes    |
| Create shipment        | Yes   | Yes        | No     |
| Edit shipment          | Yes   | Yes        | No     |
| Assign carrier         | Yes   | Yes        | No     |
| Dispatch shipment      | Yes   | Yes        | No     |
| Update tracking status | Yes   | Yes        | No     |
| Manage carriers        | Yes   | No         | No     |
| Manage users           | Yes   | No         | No     |

#### Indexes

- Unique index on `email`

### 9.2 Carriers

**Purpose:** maintain the list of carriers that dispatchers can manually assign to shipments.

#### Fields

| Field           | Type     | Required | Rules                  |
| --------------- | -------- | -------- | ---------------------- |
| `_id`           | ObjectId | Auto     | MongoDB-generated      |
| `name`          | String   | Yes      | 2–100 characters       |
| `code`          | String   | Yes      | Unique, uppercase      |
| `contactPerson` | String   | No       | Maximum 100 characters |
| `phone`         | String   | No       | Valid phone format     |
| `email`         | String   | No       | Valid email            |
| `isActive`      | Boolean  | Yes      | Default `true`         |
| `createdBy`     | ObjectId | Yes      | Reference to User      |
| `createdAt`     | Date     | Auto     | Mongoose timestamp     |
| `updatedAt`     | Date     | Auto     | Mongoose timestamp     |

#### Sample document

```json
{
  "_id": "ObjectId",
  "name": "Fast Logistics",
  "code": "FASTLOG",
  "contactPerson": "John Smith",
  "phone": "9876543210",
  "email": "fast@example.com",
  "isActive": true,
  "createdBy": "ObjectId",
  "createdAt": "2026-12-01T10:00:00.000Z",
  "updatedAt": "2026-12-01T10:00:00.000Z"
}
```

#### Business rules

- Only Admin can create, edit or deactivate carriers.
- Dispatcher can view active carriers and assign them.
- Inactive carriers cannot be assigned to new shipments.
- Existing shipments retain their carrier reference if that carrier becomes inactive.
- Do not physically delete a carrier that has shipment or dispatch history.

#### Indexes

- Unique index on `code`
- Index on `isActive`

### 9.3 Shipments

**Purpose:** the central collection. It stores shipment information, its current status, assigned carrier, and the user responsible for creating or updating it.

#### Fields

| Field                 | Type     | Required | Rules                                   |
| --------------------- | -------- | -------- | --------------------------------------- |
| `_id`                 | ObjectId | Auto     | MongoDB-generated                       |
| `shipmentNumber`      | String   | Yes      | Unique, generated by backend            |
| `customer.name`       | String   | Yes      | 2–100 characters                        |
| `customer.email`      | String   | No       | Valid email                             |
| `customer.phone`      | String   | No       | Valid phone                             |
| `origin.address`      | String   | Yes      | Address                                 |
| `origin.city`         | String   | Yes      | City                                    |
| `origin.state`        | String   | Yes      | State                                   |
| `origin.pincode`      | String   | Yes      | Postal code                             |
| `destination.address` | String   | Yes      | Address                                 |
| `destination.city`    | String   | Yes      | City                                    |
| `destination.state`   | String   | Yes      | State                                   |
| `destination.pincode` | String   | Yes      | Postal code                             |
| `package.description` | String   | Yes      | Package description                     |
| `package.weight`      | Number   | Yes      | Greater than zero, in kg                |
| `package.quantity`    | Number   | Yes      | Positive integer                        |
| `carrierId`           | ObjectId | No       | Reference to Carrier; initially `null`  |
| `status`              | String   | Yes      | Shipment status enum                    |
| `priority`            | String   | Yes      | `LOW`, `MEDIUM`, `HIGH`                 |
| `createdBy`           | ObjectId | Yes      | Reference to User                       |
| `updatedBy`           | ObjectId | Yes      | Reference to User                       |
| `createdAt`           | Date     | Auto     | Mongoose timestamp                      |
| `updatedAt`           | Date     | Auto     | Mongoose timestamp                      |

#### Shipment statuses

| Status               | Meaning                                        |
| -------------------- | ---------------------------------------------- |
| `PENDING`            | Shipment created, awaiting preparation         |
| `READY_FOR_DISPATCH` | Active carrier assigned                        |
| `DISPATCHED`         | Application has recorded successful dispatch   |
| `IN_TRANSIT`         | Dispatcher manually confirms movement          |
| `DELIVERED`          | Dispatcher confirms delivery                   |
| `CANCELLED`          | Shipment cancelled before dispatch             |

#### Allowed status transitions

```mermaid
stateDiagram-v2
    [*] --> PENDING : Shipment created
    PENDING --> READY_FOR_DISPATCH : Carrier assigned
    READY_FOR_DISPATCH --> DISPATCHED : Dispatch success
    DISPATCHED --> IN_TRANSIT : Manual update
    IN_TRANSIT --> DELIVERED : Manual update
    DELIVERED --> [*]

    PENDING --> CANCELLED : Cancel
    READY_FOR_DISPATCH --> CANCELLED : Cancel
    CANCELLED --> [*]
```

Cancellation is allowed only from `PENDING` or `READY_FOR_DISPATCH`. Cancellation after dispatch is not allowed in the MVP. If a shipment is dispatched, it must follow the tracking workflow.

#### Sample document

```json
{
  "_id": "ObjectId",
  "shipmentNumber": "SHP-2026-10001",
  "customer": {
    "name": "ABC Industries",
    "email": "abc@example.com",
    "phone": "9876543210"
  },
  "origin": {
    "address": "Madhapur",
    "city": "Hyderabad",
    "state": "Telangana",
    "pincode": "500081"
  },
  "destination": {
    "address": "Andheri",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400053"
  },
  "package": {
    "description": "Electronic goods",
    "weight": 120,
    "quantity": 5
  },
  "carrierId": "ObjectId",
  "status": "READY_FOR_DISPATCH",
  "priority": "HIGH",
  "createdBy": "ObjectId",
  "updatedBy": "ObjectId",
  "createdAt": "2026-12-01T10:00:00.000Z",
  "updatedAt": "2026-12-01T11:00:00.000Z"
}
```

#### Business rules

1. Backend generates the shipment number. The frontend must not generate it.
2. A newly created shipment starts with `PENDING`.
3. Carrier assignment changes status to `READY_FOR_DISPATCH`.
4. Carrier can be reassigned before dispatch.
5. Carrier cannot be changed after dispatch.
6. Shipment cannot be dispatched without an active assigned carrier.
7. Status changes must be validated by backend business logic, not just frontend controls.
8. Shipment history is recorded in `shipment_events`.

#### Indexes

| Index                          | Purpose                                     |
| ------------------------------ | ------------------------------------------- |
| `shipmentNumber` (unique)      | Fast lookup and prevent duplicates          |
| `{ status: 1, createdAt: -1 }` | Status filtering and newest-first listing   |
| `{ carrierId: 1, status: 1 }`  | Carrier-based shipment filtering            |
| `{ createdAt: -1 }`            | Recent shipment queries                     |

### 9.4 Dispatches

**Purpose:** store every successful dispatch operation as a separate record.

This collection is important because a shipment and a dispatch operation are not the same thing. A shipment represents the freight being managed; a dispatch record represents the application's dispatch action.

#### Fields

| Field                            | Type     | Required | Rules                              |
| -------------------------------- | -------- | -------- | ---------------------------------- |
| `_id`                            | ObjectId | Auto     | MongoDB-generated                  |
| `shipmentId`                     | ObjectId | Yes      | Reference to Shipment              |
| `carrierId`                      | ObjectId | Yes      | Reference to Carrier               |
| `status`                         | String   | Yes      | `SUCCESS` in current MVP           |
| `requestDetails.shipmentNumber`  | String   | Yes      | Shipment number at dispatch time   |
| `responseDetails.message`        | String   | Yes      | Internal confirmation message      |
| `errorMessage`                   | String   | No       | `null` for successful operation    |
| `createdBy`                      | ObjectId | Yes      | Reference to User                  |
| `createdAt`                      | Date     | Auto     | Dispatch timestamp                 |
| `updatedAt`                      | Date     | Auto     | Mongoose timestamp                 |

#### Sample document

```json
{
  "_id": "ObjectId",
  "shipmentId": "ObjectId",
  "carrierId": "ObjectId",
  "status": "SUCCESS",
  "requestDetails": {
    "shipmentNumber": "SHP-2026-10001"
  },
  "responseDetails": {
    "message": "Dispatch recorded successfully"
  },
  "errorMessage": null,
  "createdBy": "ObjectId",
  "createdAt": "2026-12-02T08:00:00.000Z",
  "updatedAt": "2026-12-02T08:00:00.000Z"
}
```

#### Dispatch rules

- Only Admin and Dispatcher can dispatch.
- Only `READY_FOR_DISPATCH` shipments can be dispatched.
- A successful dispatch changes shipment status to `DISPATCHED`.
- A dispatch record and shipment event are created in the same transaction as the shipment update.
- Duplicate dispatch operations must be prevented.
- A dispatch record means the application recorded the operation. It does not mean an external carrier accepted the shipment.

For now, `FAILED` does not need to be a normal dispatch status because there is no external carrier integration. Invalid requests should return validation errors without creating a dispatch record.

#### Indexes

- `{ shipmentId: 1, createdAt: -1 }`
- `{ carrierId: 1, createdAt: -1 }`
- `{ createdAt: -1 }`

### 9.5 Shipment events

**Purpose:** maintain a chronological timeline of everything important that happens to a shipment.

Instead of repeatedly modifying a history array inside the shipment document, each event is stored as its own document. This makes history queries easier and avoids an ever-growing shipment document.

#### Fields

| Field            | Type         | Required | Rules                     |
| ---------------- | ------------ | -------- | ------------------------- |
| `_id`            | ObjectId     | Auto     | MongoDB-generated         |
| `shipmentId`     | ObjectId     | Yes      | Reference to Shipment     |
| `eventType`      | String       | Yes      | Event enum                |
| `previousStatus` | String       | No       | Previous shipment status  |
| `newStatus`      | String       | No       | New shipment status       |
| `description`    | String       | Yes      | Human-readable event      |
| `performedBy`    | ObjectId     | Yes      | Reference to User         |
| `metadata`       | Mixed/Object | No       | Additional event details  |
| `createdAt`      | Date         | Auto     | Event timestamp           |

#### Event types

| Event                | When created                    |
| -------------------- | ------------------------------- |
| `SHIPMENT_CREATED`   | Shipment created                |
| `CARRIER_ASSIGNED`   | Carrier assigned or reassigned  |
| `STATUS_CHANGED`     | Tracking status updated         |
| `DISPATCH_SUCCEEDED` | Dispatch operation succeeded    |
| `SHIPMENT_CANCELLED` | Shipment cancelled              |

#### Sample document

```json
{
  "_id": "ObjectId",
  "shipmentId": "ObjectId",
  "eventType": "STATUS_CHANGED",
  "previousStatus": "DISPATCHED",
  "newStatus": "IN_TRANSIT",
  "description": "Shipment marked as in transit",
  "performedBy": "ObjectId",
  "metadata": {},
  "createdAt": "2026-12-02T09:00:00.000Z"
}
```

For a carrier assignment event, `metadata` could contain the previous and newly assigned carrier IDs. This allows a meaningful shipment timeline without adding unnecessary fields to every event.

#### Indexes

- `{ shipmentId: 1, createdAt: -1 }`
- `{ performedBy: 1, createdAt: -1 }`

### 9.6 How the five collections relate

```mermaid
flowchart TD
    USERS["USERS<br/>Admins, Dispatchers, Viewers"]
    SHIPMENTS["SHIPMENTS<br/>Central business record"]
    CARRIERS["CARRIERS"]
    DISPATCHES["DISPATCHES<br/>Dispatch operations"]
    EVENTS["SHIPMENT_EVENTS<br/>Status and activity history"]

    USERS -- "Creates / updates" --> SHIPMENTS
    USERS -- "Performs actions" --> DISPATCHES
    CARRIERS -- "Assigned carrier" --> SHIPMENTS
    SHIPMENTS -- "Dispatch operations" --> DISPATCHES
    SHIPMENTS -- "Status and activity history" --> EVENTS
```

In database terms:

- One user can create many shipments.
- One carrier can be assigned to many shipments.
- One shipment can have multiple dispatch records over its lifetime, if the business rules later allow that.
- One shipment can have many shipment events.
- One user can perform many shipment and dispatch actions.

MongoDB references (`ObjectId`) are used for these relationships rather than embedding entire user or carrier documents into shipments.

### 9.7 Data integrity and deletion strategy

| Collection      | Deletion policy                                      |
| --------------- | ---------------------------------------------------- |
| Users           | Deactivate using `isActive: false`                   |
| Carriers        | Deactivate using `isActive: false`                   |
| Shipments       | Do not physically delete; cancel eligible shipments  |
| Dispatches      | Never delete operational records                     |
| Shipment events | Never delete historical events                       |

The system must also prevent:

- Deactivating the last active Admin.
- Assigning an inactive carrier.
- Dispatching a shipment twice.
- Changing the carrier after dispatch.
- Updating a shipment directly to an invalid status.
- Creating an event without a corresponding valid shipment.

### 9.8 Transaction strategy

For the dispatch operation, these three changes must succeed or fail together:

1. Create a dispatch record.
2. Update shipment status to `DISPATCHED`.
3. Create a `DISPATCH_SUCCEEDED` shipment event.

A MongoDB transaction with a Mongoose session is used. This requires MongoDB to run as a replica set, even for local development. A single-node replica set can be configured through Docker Compose without introducing paid services or additional infrastructure.

This is preferable to risking a dispatch record being created while the shipment status remains unchanged.

### 9.9 Final MVP collection list

| Collection        | Main responsibility               | MVP |
| ----------------- | --------------------------------- | --- |
| `users`           | Authentication and permissions    | Yes |
| `carriers`        | Carrier management                | Yes |
| `shipments`       | Shipment information and status   | Yes |
| `dispatches`      | Dispatch operation records        | Yes |
| `shipment_events` | Shipment activity timeline        | Yes |

Post-MVP additions such as `audit_logs`, `idempotency_records`, `dispatch_attempts` and `notifications` are deliberately excluded for now.

---

## 10. Final Schema (Locked)

### 10.1 Final collection definitions

| Collection        | Key fields                                                                                                | Important constraints                                |
| ----------------- | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `users`           | `name`, `email`, `passwordHash`, `role`, `isActive`, `lastLoginAt`                                        | Unique email; valid role                             |
| `carriers`        | `name`, `code`, `contactPerson`, `phone`, `email`, `isActive`, `createdBy`                                | Unique code; inactive carriers cannot be assigned    |
| `shipments`       | `shipmentNumber`, `customer`, `origin`, `destination`, `package`, `carrierId`, `status`, `priority`, `createdBy`, `updatedBy` | Unique shipment number; valid status transitions |
| `dispatches`      | `shipmentId`, `carrierId`, `status`, `requestDetails`, `responseDetails`, `createdBy`                     | One successful dispatch per shipment                 |
| `shipment_events` | `shipmentId`, `eventType`, `previousStatus`, `newStatus`, `description`, `performedBy`, `metadata`        | Append-only operational history                      |

### 10.2 Final business rules

| Area                   | Final rule                                                        |
| ---------------------- | ----------------------------------------------------------------- |
| Shipment creation      | Always starts as `PENDING`                                        |
| Carrier assignment     | Changes status to `READY_FOR_DISPATCH`                            |
| Carrier reassignment   | Allowed before dispatch                                           |
| Dispatch               | Only from `READY_FOR_DISPATCH`                                    |
| Dispatch success       | Creates one dispatch record and changes shipment to `DISPATCHED`  |
| Tracking               | Manual updates to `IN_TRANSIT` and `DELIVERED`                    |
| Cancellation           | Allowed only from `PENDING` or `READY_FOR_DISPATCH`               |
| Editing after dispatch | Shipment details locked                                           |
| Editing after delivery | Completely locked                                                 |
| Carrier deactivation   | Existing shipment history remains intact                          |
| Historical records     | No physical deletion                                              |

### 10.3 Final status enums

Shipment status:

```json
["PENDING", "READY_FOR_DISPATCH", "DISPATCHED", "IN_TRANSIT", "DELIVERED", "CANCELLED"]
```

User roles:

```json
["ADMIN", "DISPATCHER", "VIEWER"]
```

Shipment priority:

```json
["LOW", "MEDIUM", "HIGH"]
```

Dispatch status:

```json
["SUCCESS"]
```

Shipment event types:

```json
["SHIPMENT_CREATED", "CARRIER_ASSIGNED", "STATUS_CHANGED", "DISPATCH_SUCCEEDED", "SHIPMENT_CANCELLED"]
```

### 10.4 Additional engineering decisions

1. **Unique shipment numbers:** generated on the backend using a date-based prefix and unique suffix. A unique database index prevents collisions. No additional counter collection is needed.
2. **Duplicate dispatch protection:** a unique index on `dispatches.shipmentId`. A shipment can have only one successful dispatch in this MVP.
3. **Concurrent requests:** conditional database updates ensure two simultaneous dispatch requests cannot dispatch the same shipment.
4. **Atomic operations:** MongoDB transactions wrap dispatch creation, shipment status updates and event creation.
5. **Event history:** every important shipment operation creates a corresponding event. Events are not edited or deleted.
6. **User security:** never return `passwordHash` in API responses. Check that the authenticated user is still active when processing protected requests.
7. **Validation:** enforced at both the request and Mongoose schema levels.

### 10.5 Final database index plan

| Collection      | Index                                   |
| --------------- | --------------------------------------- |
| Users           | `{ email: 1 }` — unique                 |
| Carriers        | `{ code: 1 }` — unique                  |
| Carriers        | `{ isActive: 1 }`                       |
| Shipments       | `{ shipmentNumber: 1 }` — unique        |
| Shipments       | `{ status: 1, createdAt: -1 }`          |
| Shipments       | `{ carrierId: 1, status: 1 }`           |
| Dispatches      | `{ shipmentId: 1 }` — unique            |
| Dispatches      | `{ carrierId: 1, createdAt: -1 }`       |
| Shipment events | `{ shipmentId: 1, createdAt: -1 }`      |
| Shipment events | `{ performedBy: 1, createdAt: -1 }`     |

---

## 11. Idempotency

Consider this situation: a dispatcher clicks **Dispatch** twice because the first click appears unresponsive. Without idempotency, two dispatch requests could be sent to the carrier.

The dispatch API accepts an **idempotency key**. The backend will:

- Check whether the key already exists.
- Validate that the same key is not being reused for a different payload.
- Return the existing operation for duplicate requests.
- Ensure concurrent requests cannot create duplicate dispatch operations.

```mermaid
flowchart TD
    A[Dispatch request with Idempotency-Key] --> B{Key exists?}
    B -- No --> C[Process dispatch]
    C --> D[Store key + result]
    D --> E[Return response]
    B -- Yes --> F{Same payload?}
    F -- Yes --> G[Return stored result]
    F -- No --> H[Return 409 Conflict]
```

---

## 12. Background Processing

Recommended technology:

- **BullMQ**
- **Redis**
- Separate **worker process**

Retries, delayed jobs and background execution are central to this project. MongoDB remains the primary application database; Redis is used for job coordination, not as a replacement for MongoDB.

A **transactional outbox pattern** should be introduced later to address the failure scenario where a dispatch record is saved but job scheduling fails.

---

## 13. Authentication Tokens

Secure access-token and refresh-token handling will be implemented. For a browser application, an `HttpOnly`, `Secure`, `SameSite` cookie strategy is preferable for refresh tokens.

---

## 14. API Conventions

REST API conventions are followed and APIs are versioned.

Base URL:

```text
/api/v1
```

Example list endpoint with pagination, filtering, search and sorting:

```http
GET /api/v1/shipments
    ?page=1
    &limit=20
    &status=PENDING
    &search=SHP-10001
    &sortBy=createdAt
    &sortOrder=desc
```
