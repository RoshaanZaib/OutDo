# Project Management App

A collaborative full-stack project management and Kanban board application with real-time updates.

## Features

- **Kanban Board**: Drag and drop tasks between columns (Todo, In Progress, Review, Done)
- **Real-time Updates**: Socket.io integration for live task updates
- **Project Management**: Create and manage multiple projects
- **Team Collaboration**: Invite members to projects
- **Task Management**: Create, update, delete, and move tasks
- **Notifications**: Real-time notifications for project invites and updates
- **Multiple Views**: Board, List, and Calendar views
- **Mobile Responsive**: Fully responsive design for mobile and desktop
- **Authentication**: Secure user authentication with JWT

## Tech Stack

### Frontend
- React
- Vite
- Redux Toolkit (RTK Query)
- TailwindCSS
- @dnd-kit (Drag and Drop)
- Socket.io-client

### Backend
- Node.js
- Express
- MongoDB
- Mongoose
- Socket.io
- JWT (jsonwebtoken)
- bcryptjs

## Installation

1. Clone the repository
2. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```

3. Install frontend dependencies:
   ```bash
   cd frontend
   npm install
   ```

## Environment Variables

### Backend (.env)
Create a `.env` file in the `backend` directory:

```env
MONGODB_URI=...
JWT_SECRET=your-secret-key
```

### Frontend (.env)
Create a `.env` file in the `frontend` directory:

```env
VITE_API_URL=
```

## Running the App

### Start MongoDB
Make sure MongoDB is running on your local machine:
```bash
mongod
```

### Start Backend
```bash
cd backend
npm run dev
```

### Start Frontend
```bash
cd frontend
npm run dev
```


## Usage

1. Register a new account
2. Login with your credentials
3. Create a new project
4. Add tasks to your project
5. Drag and drop tasks between columns
6. Invite team members to collaborate and Assign Tasks
7. Assign tasks will come to My pending work on dashboard
8. View notifications for updates

## API Endpoints

### Authentication
- POST `/api/auth/register` - Register a new user
- POST `/api/auth/login` - Login user

### Projects
- GET `/api/projects` - Get all user projects
- GET `/api/projects/:id` - Get project by ID
- POST `/api/projects` - Create new project
- PUT `/api/projects/:id` - Update project
- DELETE `/api/projects/:id` - Delete project
- POST `/api/projects/:id/invite` - Invite member to project
- POST `/api/projects/:id/accept-invite` - Accept project invite
- POST `/api/projects/:id/decline-invite` - Decline project invite

### Tasks
- GET `/api/tasks?projectId=xxx` - Get tasks for a project
- GET `/api/tasks/all-mine` - Get all tasks across user's projects
- POST `/api/tasks` - Create new task
- GET `/api/tasks/:id` - Get task by ID
- PUT `/api/tasks/:id` - Update task
- DELETE `/api/tasks/:id` - Delete task
- PATCH `/api/tasks/:id/move` - Move task to different column

### Notifications
- GET `/api/notifications` - Get user notifications
- PATCH `/api/notifications/:id/read` - Mark notification as read
- PATCH `/api/notifications/read-all` - Mark all notifications as read

## License

MIT
