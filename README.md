# Medivanta — Hospital Management System

Medivanta is a full-stack Hospital Management System developed as a **3rd Semester university project** for the Database Management Systems (DBMS) course at Mehran University of Engineering and Technology (MUET), Jamshoro.

It helps manage hospital operations through separate dashboards for administrators, doctors, and patients.

## Project Overview

Medivanta provides a centralized platform for managing patients, doctors, appointments, and doctor registration requests. It uses a React frontend, Node.js and Express.js backend, and MySQL database.

## Features

### Admin / Staff

- Admin and staff dashboard.
- Manage patient records.
- Manage doctor records.
- View and manage appointments.
- Review doctor registration requests.
- Update appointment statuses.

### Doctor

- Dedicated doctor dashboard.
- View assigned appointments.
- Access appointment information.

### Patient

- Patient registration and login.
- Browse available doctors.
- Book appointments.
- View personal appointment records.

### Authentication & Security

- JWT-based authentication.
- Role-based access control.
- Protected routes.
- Password hashing using bcrypt.
- Environment variables for sensitive configuration.

## Technologies Used

| Technology      | Purpose               |
| --------------- | --------------------- |
| React.js        | Frontend development  |
| Tailwind CSS    | UI styling            |
| JavaScript      | Application logic     |
| Node.js         | Backend runtime       |
| Express.js      | Backend API           |
| MySQL           | Relational database   |
| MySQL2          | Database connectivity |
| JWT             | Authentication        |
| bcryptjs        | Password hashing      |
| MySQL Workbench | Database management   |

## Project Structure

```text
Medivanta/
├── assets/
├── backend/
│   ├── createAdmin.js
│   ├── db.js
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   └── package.json
├── .gitignore
└── README.md
```

## Database Design

The project uses a MySQL relational database named `medivanta_db`.

It contains five main tables:

1. **users** — Stores login information and user roles.
2. **patients** — Stores patient information.
3. **doctors** — Stores doctor information.
4. **appointments** — Stores appointment records.
5. **doctor_requests** — Stores doctor registration applications.

## Installation and Setup

### Prerequisites

- Node.js
- npm
- MySQL Server
- MySQL Workbench
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/ali-mehdi-langah/Medivanta.git
cd Medivanta
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder and configure your environment variables:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_database_password
DB_NAME=medivanta_db
JWT_SECRET=your_private_secret
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password
```

Import or create the `medivanta_db` database and its tables in MySQL before running the application.

Start the backend:

```bash
node server.js
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

### 4. Access the Application

- Frontend: http://localhost:5173
- Backend: http://localhost:5000

## Application Architecture

Medivanta follows a three-layer architecture:

1. **Frontend:** React provides the user interface.
2. **Backend:** Node.js and Express.js handle API requests, authentication, and application logic.
3. **Database:** MySQL stores and manages application data.

The frontend communicates with the backend through REST APIs, while the backend communicates with MySQL using the MySQL2 package.

## Project Purpose

This project was developed to apply practical concepts of Database Management Systems, including relational database design, primary keys, foreign keys, CRUD operations, database relationships, and SQL queries.

## Academic Project

- **Semester:** 3rd Semester
- **Course:** Database Management Systems (DBMS)
- **University:** Mehran University of Engineering and Technology (MUET), Jamshoro

## Author

**Ali Mehdi**

Software Engineering Student  
Mehran University of Engineering and Technology (MUET), Jamshoro
