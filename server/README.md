# Todo List Backend

This backend provides a task API for the frontend todo application.

## Installation

```bash
cd server
npm install
```

## Run

```bash
npm run dev
```

The API serves at `http://localhost:4000/api/tasks` by default.

## Endpoints

- `GET /api/tasks`
- `GET /api/tasks/:id`
- `POST /api/tasks`
- `PUT /api/tasks/:id`
- `PATCH /api/tasks/:id/toggle`
- `PATCH /api/tasks/reorder`
- `DELETE /api/tasks/:id`
- `DELETE /api/tasks/completed`
