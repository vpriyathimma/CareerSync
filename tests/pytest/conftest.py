import os

import pytest
import requests

BASE_URL = os.getenv("SELENIUM_BASE_URL", "http://localhost:3000")


@pytest.fixture(scope="session")
def base_url() -> str:
    return BASE_URL


@pytest.fixture
def logged_in_cookie(base_url: str) -> str:
    response = requests.post(
        f"{base_url}/api/auth/login",
        json={"email": "demo@tracker.app", "password": "demo1234"},
        timeout=20,
    )

    assert response.status_code == 200
    assert "internship_tracker_session" in response.cookies

    token = response.cookies.get("internship_tracker_session")
    assert token

    return f"internship_tracker_session={token}"
