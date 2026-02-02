# Project Camp Backend

A RESTful backend API for collaborative project management with role-based access control, task tracking, subtasks, notes, and secure authentication.

---

## Overview

Project Camp Backend is a RESTful API designed to support collaborative project management workflows. It enables teams to manage projects, tasks, subtasks, notes, and team members with strict role-based authorization and secure authentication.

This backend is intended to serve as the core API for a full-featured project management system.

---

## Features

### Authentication & Authorization
- User registration with email verification
- Secure login and logout using JWT
- Access token refresh mechanism
- Forgot and reset password flow
- Role-based access control (Admin, Project Admin, Member)

### Project Management
- Create, update, and delete projects (Admin only)
- View projects assigned to the user
- Retrieve detailed project information
- Manage project members and roles

### Team Member Management
- Invite users to projects via email
- View project members
- Update member roles (Admin only)
- Remove members from projects (Admin only)

### Task Management
- Create, update, and delete tasks
- Assign tasks to team members
- Task status tracking:
  - Todo
  - In Progress
  - Done
- Upload multiple file attachments to tasks

### Subtask Management
- Create subtasks under tasks
- Update subtask completion status
- Delete subtasks (Admin / Project Admin only)
- Members can mark subtasks as completed

### Project Notes
- Create, update, and delete notes (Admin only)
- View project notes

### System Health
- Health check endpoint for API monitoring

---

## User Roles

- **Admin**
  - Full system access
  - Manages projects, members, tasks, and notes

- **Project Admin**
  - Manages tasks and subtasks within assigned projects

- **Member**
  - Views projects and tasks
  - Updates task and subtask status

---

## API Endpoints

### Authentication (`/api/v1/auth`)
| Method | Endpoint | Description |
|------|---------|-------------|
| POST | /register | Register new user |
| POST | /login | Authenticate user |
| POST | /logout | Logout user |
| GET | /current-user | Get current user |
| POST | /change-password | Change password |
| POST | /refresh-token | Refresh access token |
| GET | /verify-email/:token | Verify email |
| POST | /forgot-password | Request password reset |
| POST | /reset-password/:token | Reset password |
| POST | /resend-email-verification | Resend verification email |

---

### Projects (`/api/v1/projects`)
| Method | Endpoint | Access |
|------|---------|--------|
| GET | / | Authenticated |
| POST | / | Admin |
| GET | /:projectId | Role-based |
| PUT | /:projectId | Admin |
| DELETE | /:projectId | Admin |
| GET | /:projectId/members | Authenticated |
| POST | /:projectId/members | Admin |
| PUT | /:projectId/members/:userId | Admin |

---

### Tasks & Subtasks (`/api/v1/tasks`)
| Method | Endpoint | Access |
|------|---------|--------|
| GET | /:projectId | Role-based |
| POST | /:projectId | Admin / Project Admin |
| GET | /:projectId/t/:taskId | Role-based |
| PUT | /:projectId/t/:taskId | Admin / Project Admin |
| DELETE | /:projectId/t/:taskId | Admin / Project Admin |
| POST | /:projectId/t/:taskId/subtasks | Admin / Project Admin |
| PUT | /:projectId/st/:subTaskId | Role-based |
| DELETE | /:projectId/st/:subTaskId | Admin / Project Admin |

---

### Health Check (`/api/v1/healthcheck`)
| Method | Endpoint | Description |
|------|---------|-------------|
| GET | / | API health status |

---

## Permission Matrix

| Feature | Admin | Project Admin | Member |
|-------|-------|---------------|--------|
| Create Project | ✅ | ❌ | ❌ |
| Update/Delete Project | ✅ | ❌ | ❌ |
| Manage Members | ✅ | ❌ | ❌ |
| Create/Update/Delete Tasks | ✅ | ✅ | ❌ |
| View Tasks | ✅ | ✅ | ✅ |
| Update Subtask Status | ✅ | ✅ | ✅ |
| Create/Delete Subtasks | ✅ | ✅ | ❌ |
| Create/Update/Delete Notes | ✅ | ❌ | ❌ |
| View Notes | ✅ | ✅ | ✅ |

---

## Data Models

### User Roles
- admin
- project_admin
- member

### Task Status
- todo
- in_progress
- done

---

## Security

- JWT-based authentication with refresh tokens
- Role-based authorization middleware
- Email verification for accounts
- Secure password reset mechanism
- Input validation on all endpoints
- CORS configuration
- Secure file uploads using Multer

---

## File Uploads

- Supports multiple file attachments per task
- Files stored in `public/images`
- File metadata stored:
  - URL
  - MIME type
  - File size

---

## License

MIT License
