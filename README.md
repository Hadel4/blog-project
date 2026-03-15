Blog Platform

A full-stack blog application where users can register, log in, create posts, and manage content based on their role (author, reader or admin).

Features
	•	User registration and login
	•	JWT authentication
	•	Role-based access (admin / author / reader)
	•	Create and delete blog posts
	•	Tag system for organizing posts
	•	Search posts by tags
	•	Protected routes with middleware
	•	Test coverage using Vitest and Testing Library

Technologies Used

Frontend
	•	React
	•	React Router
	•	Vite
	•	Testing Library
	•	Vitest

Backend
	•	Node.js
	•	Express
	•	PostgreSQL
	•	JWT authentication
	•	bcrypt for password hashing

Project Structure
blog-project
|––frontend
│   ├── src
│   ├── pages
│   └── tests
│
├── backend
│   ├── routes
│   ├── middleware
│   ├── db.js
│   └── index.js
│
├── .gitignore
└── README.md

Installation:

Clone the repository:
git clone https://github.com/Hadel4/blog-project.git

Backend setup:
• npm install
• npm run dev

Frontend setup:
• cd frontend
• npm install
• npm run dev

API Endpoints:

• Authentication

  POST /register
  Register a new user

  POST /login
  Login and receive JWT token

• Posts

  GET /posts
  Get all posts

  GET /posts/:id
  Get a single post

  POST /posts
  Create a new post (author)

  DELETE /posts/:id
  Delete post (author/ admin)

• Testing

  Run tests:
  npm run test

  Run coverage:
  npm run coverage
