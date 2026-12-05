import os
import sys
import tempfile

import pytest

# Make `app` importable and pin the DB to one temp file BEFORE app import.
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

_fd, _path = tempfile.mkstemp(suffix=".db")
os.close(_fd)
os.environ["TO_DB"] = _path


@pytest.fixture()
def client():
    """TestClient with a freshly seeded database for every test."""
    from app.seed import reset
    from fastapi.testclient import TestClient
    from app.main import app
    reset()
    return TestClient(app)
