# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.



# Supermarket Management System

A full-stack web application built with **Spring Boot, React, and PostgreSQL** to manage supermarket operations efficiently.

## Features

* JWT Authentication & Authorization
* User Management (Admin & Cashier)
* Category Management
* Product Management
* Customer Management
* Sales & Invoice Management
* Responsive Dashboard

## Technology Stack

**Backend**

* Java 21
* Spring Boot
* Spring Security
* Spring Data JPA
* JWT Authentication
* Maven

**Frontend**

* React.js
* Tailwind CSS
* Axios
* React Router

**Database**

* PostgreSQL

## Installation

### Clone the Repository

```bash
git clone https://github.com/your-username/supermarket-management-system.git
cd supermarket-management-system
```

### Backend

```bash
cd backend
mvn spring-boot:run
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Default URLs

* Backend: `http://localhost:8080`
* Frontend: `http://localhost:5173`

## Main Modules

* Authentication
* Categories
* Products
* Customers
* Sales

## Contributors

* Ridwan Abdirahman sheikhdon
* Safia Suleiman Farah 
* Safio Mohamed Ali
* Mohamed Abdi Sheikhdon

## Acknowledgement

This project was developed for academic purposes. AI tools such as **ChatGPT** were used for learning, debugging, and documentation support. All code and documentation were reviewed and validated by the project team.
