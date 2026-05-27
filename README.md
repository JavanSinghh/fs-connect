# FS Connect (Foreign Student Connect)

FS Connect is a full-stack social networking and connection platform tailored specifically for foreign and international students. The platform helps students arriving at new universities to establish peer support, connect with others from their home country or current university, filter peers dynamically based on specific criteria, and chat in real-time.

## Tech Stack

The application is structured as a monorepo containing the following components:

### Frontend
- **Framework:** React 19 (scaffolded with Vite)
- **Styling:** Tailwind CSS
- **State Management:** Zustand
- **Animations:** Framer Motion
- **Icons:** Lucide React, React Icons
- **HTTP Client:** Axios
- **Real-time Communication:** STOMP over SockJS (WebSocket client)
- **Routing:** React Router v7

### Backend
- **Framework:** Spring Boot 3.2.0 (Java 17)
- **Security:** Spring Security
- **Data Access:** Spring Data JPA / Hibernate
- **Database:** PostgreSQL
- **Real-time Communication:** Spring WebSocket Support

---

## Directory Structure

```
foreign-student-connect/
├── backend/            # Spring Boot application
│   ├── src/            # Java source files and configurations
│   ├── pom.xml         # Maven build configuration
│   └── .gitignore      # Git ignore patterns for Java/Spring
├── frontend/           # React SPA application
│   ├── src/            # React components, stores, styles
│   ├── package.json    # npm scripts and package dependencies
│   └── .gitignore      # Git ignore patterns for Node/React
└── README.md           # Project documentation (this file)
```

---

## Getting Started

### Prerequisites

Make sure you have the following installed on your local development machine:
- **Node.js** (v18+ recommended) & **npm**
- **Java Development Kit (JDK) 17**
- **Maven** (v3.8+)
- **PostgreSQL** database server running locally

---

### Database Setup

1. Start your local PostgreSQL server.
2. Create a database named `foreign_student_connect`:
   ```sql
   CREATE DATABASE foreign_student_connect;
   ```
3. Update the database credentials in `backend/src/main/resources/application.properties` if needed:
   ```properties
   spring.datasource.url=jdbc:postgresql://localhost:5432/foreign_student_connect
   spring.datasource.username=<your_username>
   spring.datasource.password=<your_password>
   ```

---

### Running the Backend

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Build the project and install dependencies:
   ```bash
   mvn clean install
   ```
3. Run the Spring Boot application:
   ```bash
   mvn spring-boot:run
   ```
   The backend server will start running on [http://localhost:8080](http://localhost:8080).

---

### Running the Frontend

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   The frontend application will start running (typically on [http://localhost:5173](http://localhost:5173)). Open the outputted URL in your browser.

---

## Key Features

- **Dynamic Matching Dashboard:** Filter other foreign students by university, home country, current country, and age range.
- **Connection Management:** Send, accept, or reject peer connection requests with introductory messages.
- **Real-time Chat:** Chat with connected peers via WebSockets with message statuses and support for deleting messages.
- **Responsive Premium UI:** A beautiful glassmorphism-based design featuring a dark/glass aesthetic and smooth Framer Motion micro-animations.
