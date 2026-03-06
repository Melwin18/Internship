# 📝 Task Manager - FastAPI + JWT Authentication

A full-stack task management application built with FastAPI (backend) and vanilla JavaScript (frontend), featuring JWT authentication, RESTful API, and a clean user interface.

## 🚀 Live Demo

- **Repository**: [Melwin18/Internship](https://github.com/Melwin18/Internship)
- **Application**: Deployment URL to be added after hosting
- **API Documentation**: Available at `<your-deployment-url>/docs` after deployment

## ✨ Features

### Backend (FastAPI)
- ✅ User registration and authentication
- ✅ JWT-based authorization
- ✅ Password hashing with bcrypt
- ✅ RESTful API design
- ✅ SQLAlchemy ORM with SQLite
- ✅ Pydantic data validation
- ✅ Proper error handling
- ✅ CORS configuration
- ✅ Pagination support
- ✅ Task filtering (completed/active)

### Frontend
- ✅ Clean, responsive UI
- ✅ User registration and login
- ✅ Create, view, update, delete tasks
- ✅ Mark tasks as completed
- ✅ Filter tasks (All/Active/Completed)
- ✅ JWT token management
- ✅ Error handling and user feedback

## 🛠️ Tech Stack

**Backend:**
- FastAPI
- SQLAlchemy
- SQLite
- Pydantic
- Python-JOSE (JWT)
- Passlib (bcrypt)

**Frontend:**
- HTML5
- CSS3
- Vanilla JavaScript

**Testing:**
- Pytest
- HTTPx

## 📋 Prerequisites

- Python 3.8 or higher
- pip (Python package manager)

## 🏃 Running Locally

### 1. Clone the Repository

```bash
git clone https://github.com/Melwin18/Internship.git
cd Internship
```

### 2. Create Virtual Environment

**Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**macOS/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Environment Variables

Create a `.env` file in the root directory (see `.env.example`):

```env
SECRET_KEY=your-secret-key-change-this
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
DATABASE_URL=sqlite:///./tasks.db
FRONTEND_URL=http://localhost:8000
```

**Important:** Generate a secure SECRET_KEY for production:
```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

### 5. Run the Application

```bash
uvicorn backend.main:app --reload
```

The application will be available at: `http://localhost:8000`

API documentation: `http://localhost:8000/docs`

## 🧪 Running Tests

```bash
pytest tests/ -v
```

Run with coverage:
```bash
pytest tests/ -v --cov=backend --cov-report=html
```

## 📁 Project Structure

```
Internship/
├── backend/
│   ├── __init__.py
│   ├── main.py              # FastAPI application entry point
│   ├── config.py            # Configuration settings
│   ├── database.py          # Database models and connection
│   ├── schemas.py           # Pydantic schemas
│   ├── auth.py              # Authentication utilities
│   └── routes/
│       ├── __init__.py
│       ├── auth.py          # Authentication endpoints
│       └── tasks.py         # Task management endpoints
├── frontend/
│   ├── index.html           # Main HTML file
│   ├── style.css            # Styles
│   └── app.js               # Frontend logic
├── tests/
│   ├── __init__.py
│   └── test_api.py          # API tests
├── .env.example             # Environment variables template
├── .gitignore
├── Dockerfile               # Docker configuration
├── requirements.txt         # Python dependencies
└── README.md
```

## 🔌 API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/register` | Register new user | No |
| POST | `/login` | Login user | No |

### Tasks

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/tasks` | Create new task | Yes |
| GET | `/tasks` | Get all user tasks | Yes |
| GET | `/tasks/{id}` | Get specific task | Yes |
| PUT | `/tasks/{id}` | Update task | Yes |
| DELETE | `/tasks/{id}` | Delete task | Yes |

**Query Parameters:**
- `completed` (boolean): Filter by completion status
- `skip` (integer): Number of tasks to skip (pagination)
- `limit` (integer): Maximum tasks to return (pagination, max 100)

## 📝 API Request Examples

### Register User
```bash
curl -X POST "http://localhost:8000/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "username": "johndoe",
    "password": "securepass123"
  }'
```

### Login
```bash
curl -X POST "http://localhost:8000/login" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "johndoe",
    "password": "securepass123"
  }'
```

### Create Task
```bash
curl -X POST "http://localhost:8000/tasks" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Complete project",
    "description": "Finish the FastAPI task manager",
    "completed": false
  }'
```

### Get Tasks (with filter)
```bash
curl -X GET "http://localhost:8000/tasks?completed=false" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 🐳 Docker Deployment

Build and run with Docker:

```bash
docker build -t task-manager .
docker run -p 8000:8000 task-manager
```

## 🌐 Deployment

This application can be deployed to:

### Render
1. Create new Web Service
2. Connect your GitHub repository
3. If using `render.yaml`, deploy as a Blueprint from the repository root
4. Otherwise set build command: `pip install -r requirements.txt`
5. Set start command: `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
6. Add environment variables from `.env.example`
7. If you deploy the frontend and backend on different origins, set `FRONTEND_URL` to the frontend origin

### Railway
1. Create new project
2. Connect GitHub repository
3. Add environment variables
4. Deploy automatically

### Vercel (Frontend + Serverless Functions)
1. Install Vercel CLI: `npm i -g vercel`
2. Run: `vercel`
3. Follow prompts

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- Protected endpoints
- Input validation with Pydantic
- SQL injection prevention (SQLAlchemy ORM)
- CORS configuration
- Environment variable management

## 🎯 Usage Guide

1. **Register**: Create an account with email, username, and password
2. **Login**: Authenticate with your credentials
3. **Create Tasks**: Add tasks with title and optional description
4. **Manage Tasks**: 
   - Mark tasks as completed by clicking checkbox
   - Delete tasks with the delete button
   - Filter tasks by status (All/Active/Completed)
5. **Logout**: Click logout to end your session

## 🧩 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `SECRET_KEY` | JWT secret key | (generate secure key) |
| `ALGORITHM` | JWT algorithm | HS256 |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token expiration time | 30 |
| `DATABASE_URL` | Database connection string | sqlite:///./tasks.db |
| `FRONTEND_URL` | Frontend URL for CORS | http://localhost:8000 |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is open source and available under the MIT License.

## 👨‍💻 Developer

Developed as part of a FastAPI internship assignment.

## 📞 Support

For issues or questions, please open an issue on GitHub.

---

**Note:** This is a demonstration project. For production use, ensure proper security measures, use PostgreSQL instead of SQLite, implement rate limiting, and add comprehensive logging.
