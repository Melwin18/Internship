import os

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

os.environ.setdefault("SECRET_KEY", "test-secret-key")
os.environ.setdefault("DATABASE_URL", "sqlite:///./test.db")

from backend.main import app
from backend.database import Base, get_db

# Test database
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Override dependency
def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

# Create test client
client = TestClient(app)

@pytest.fixture(autouse=True)
def setup_database():
    """Create tables before each test and drop after"""
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


class TestAuthentication:
    """Test authentication endpoints"""
    
    def test_register_user(self):
        """Test user registration"""
        response = client.post(
            "/register",
            json={
                "email": "test@example.com",
                "username": "testuser",
                "password": "testpass123"
            }
        )
        assert response.status_code == 201
        data = response.json()
        assert data["email"] == "test@example.com"
        assert data["username"] == "testuser"
        assert "id" in data
    
    def test_register_duplicate_username(self):
        """Test registration with duplicate username"""
        # Register first user
        client.post(
            "/register",
            json={
                "email": "test1@example.com",
                "username": "testuser",
                "password": "testpass123"
            }
        )
        
        # Try to register with same username
        response = client.post(
            "/register",
            json={
                "email": "test2@example.com",
                "username": "testuser",
                "password": "testpass456"
            }
        )
        assert response.status_code == 400
        assert "already registered" in response.json()["detail"].lower()
    
    def test_login_success(self):
        """Test successful login"""
        # Register user
        client.post(
            "/register",
            json={
                "email": "test@example.com",
                "username": "testuser",
                "password": "testpass123"
            }
        )
        
        # Login
        response = client.post(
            "/login",
            json={
                "username": "testuser",
                "password": "testpass123"
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data
        assert data["token_type"] == "bearer"
    
    def test_login_wrong_password(self):
        """Test login with wrong password"""
        # Register user
        client.post(
            "/register",
            json={
                "email": "test@example.com",
                "username": "testuser",
                "password": "testpass123"
            }
        )
        
        # Login with wrong password
        response = client.post(
            "/login",
            json={
                "username": "testuser",
                "password": "wrongpass"
            }
        )
        assert response.status_code == 401


class TestTasks:
    """Test task endpoints"""
    
    @pytest.fixture
    def auth_token(self):
        """Create user and return auth token"""
        # Register
        client.post(
            "/register",
            json={
                "email": "test@example.com",
                "username": "testuser",
                "password": "testpass123"
            }
        )
        
        # Login
        response = client.post(
            "/login",
            json={
                "username": "testuser",
                "password": "testpass123"
            }
        )
        return response.json()["access_token"]
    
    def test_create_task(self, auth_token):
        """Test task creation"""
        response = client.post(
            "/tasks",
            json={
                "title": "Test Task",
                "description": "Test Description",
                "completed": False
            },
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        assert response.status_code == 201
        data = response.json()
        assert data["title"] == "Test Task"
        assert data["description"] == "Test Description"
        assert data["completed"] is False
    
    def test_get_tasks(self, auth_token):
        """Test getting all tasks"""
        # Create a task
        client.post(
            "/tasks",
            json={"title": "Task 1", "completed": False},
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        
        # Get tasks
        response = client.get(
            "/tasks",
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        assert response.status_code == 200
        tasks = response.json()
        assert len(tasks) == 1
        assert tasks[0]["title"] == "Task 1"

    def test_get_specific_task(self, auth_token):
        """Test getting a single task by ID"""
        create_response = client.post(
            "/tasks",
            json={"title": "Task details", "description": "Open me", "completed": False},
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        task_id = create_response.json()["id"]

        response = client.get(
            f"/tasks/{task_id}",
            headers={"Authorization": f"Bearer {auth_token}"}
        )

        assert response.status_code == 200
        assert response.json()["title"] == "Task details"

    def test_get_tasks_with_filter_and_pagination(self, auth_token):
        """Test task filtering and pagination query parameters"""
        client.post(
            "/tasks",
            json={"title": "Completed task", "completed": True},
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        client.post(
            "/tasks",
            json={"title": "Active task", "completed": False},
            headers={"Authorization": f"Bearer {auth_token}"}
        )

        completed_response = client.get(
            "/tasks?completed=true",
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        paginated_response = client.get(
            "/tasks?skip=0&limit=1",
            headers={"Authorization": f"Bearer {auth_token}"}
        )

        assert completed_response.status_code == 200
        assert len(completed_response.json()) == 1
        assert completed_response.json()[0]["title"] == "Completed task"
        assert paginated_response.status_code == 200
        assert len(paginated_response.json()) == 1
    
    def test_update_task(self, auth_token):
        """Test task update"""
        # Create task
        create_response = client.post(
            "/tasks",
            json={"title": "Task 1", "completed": False},
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        task_id = create_response.json()["id"]
        
        # Update task
        response = client.put(
            f"/tasks/{task_id}",
            json={"completed": True},
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        assert response.status_code == 200
        assert response.json()["completed"] is True
    
    def test_delete_task(self, auth_token):
        """Test task deletion"""
        # Create task
        create_response = client.post(
            "/tasks",
            json={"title": "Task 1", "completed": False},
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        task_id = create_response.json()["id"]
        
        # Delete task
        response = client.delete(
            f"/tasks/{task_id}",
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        assert response.status_code == 204
        
        # Verify deleted
        get_response = client.get(
            f"/tasks/{task_id}",
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        assert get_response.status_code == 404

    def test_user_cannot_access_another_users_task(self, auth_token):
        """Test users can only access their own tasks"""
        task_response = client.post(
            "/tasks",
            json={"title": "Private Task", "completed": False},
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        task_id = task_response.json()["id"]

        client.post(
            "/register",
            json={
                "email": "other@example.com",
                "username": "otheruser",
                "password": "testpass123"
            }
        )
        login_response = client.post(
            "/login",
            json={"username": "otheruser", "password": "testpass123"}
        )
        other_token = login_response.json()["access_token"]

        response = client.get(
            f"/tasks/{task_id}",
            headers={"Authorization": f"Bearer {other_token}"}
        )

        assert response.status_code == 404
    
    def test_unauthorized_access(self):
        """Test accessing tasks without authentication"""
        response = client.get("/tasks")
        assert response.status_code == 401
