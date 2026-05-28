import time
import uuid

import pytest
import requests


@pytest.mark.api
@pytest.mark.smoke
def test_auth_negative_cases(base_url: str) -> None:
    missing = requests.post(f"{base_url}/api/auth/login", json={}, timeout=20)
    assert missing.status_code == 400
    assert missing.json()["error"] == "Email and password are required."

    invalid = requests.post(
        f"{base_url}/api/auth/login",
        json={"email": "demo@tracker.app", "password": "wrong-pass"},
        timeout=20,
    )
    assert invalid.status_code == 401
    assert invalid.json()["error"] == "Invalid credentials."


@pytest.mark.api
def test_signup_negative_cases(base_url: str) -> None:
    missing = requests.post(f"{base_url}/api/auth/signup", json={}, timeout=20)
    assert missing.status_code == 400
    assert missing.json()["error"] == "Name, email, and password are required."

    duplicate = requests.post(
        f"{base_url}/api/auth/signup",
        json={"name": "Dup User", "email": "demo@tracker.app", "password": "abc12345"},
        timeout=20,
    )
    assert duplicate.status_code == 409
    assert duplicate.json()["error"] == "An account with that email already exists."


@pytest.mark.api
def test_unauthorized_internship_access(base_url: str) -> None:
    random_id = str(uuid.uuid4())

    get_res = requests.get(f"{base_url}/api/internships", timeout=20)
    assert get_res.status_code == 401

    create_res = requests.post(
        f"{base_url}/api/internships",
        json={"company": "X", "role": "Y", "status": "Applied", "notes": "", "reminderDate": None},
        timeout=20,
    )
    assert create_res.status_code == 401

    patch_res = requests.patch(
        f"{base_url}/api/internships/{random_id}",
        json={"company": "X", "role": "Y", "status": "Applied", "notes": "", "reminderDate": None},
        timeout=20,
    )
    assert patch_res.status_code == 401

    delete_res = requests.delete(f"{base_url}/api/internships/{random_id}", timeout=20)
    assert delete_res.status_code == 401


@pytest.mark.api
@pytest.mark.smoke
def test_internship_crud_and_logout(base_url: str, logged_in_cookie: str) -> None:
    headers = {"Cookie": logged_in_cookie}
    suffix = str(int(time.time() * 1000))

    create = requests.post(
        f"{base_url}/api/internships",
        json={
            "company": f"Pytest Co {suffix}",
            "role": f"QA Intern {suffix}",
            "status": "Applied",
            "notes": "Created by pytest API test",
            "reminderDate": None,
        },
        headers=headers,
        timeout=20,
    )
    assert create.status_code == 201
    internship_id = create.json()["internship"]["id"]

    bad_status = requests.post(
        f"{base_url}/api/internships",
        json={
            "company": "Validation Co",
            "role": "Intern",
            "status": "BadStatus",
            "notes": "",
            "reminderDate": None,
        },
        headers=headers,
        timeout=20,
    )
    assert bad_status.status_code == 400
    assert bad_status.json()["error"] == "Choose a valid status."

    list_res = requests.get(f"{base_url}/api/internships", headers=headers, timeout=20)
    assert list_res.status_code == 200
    assert any(item["id"] == internship_id for item in list_res.json()["internships"])

    update = requests.patch(
        f"{base_url}/api/internships/{internship_id}",
        json={
            "company": f"Pytest Co {suffix}",
            "role": f"QA Intern {suffix}",
            "status": "Offer",
            "notes": "Updated by pytest API test",
            "reminderDate": "2030-01-01",
        },
        headers=headers,
        timeout=20,
    )
    assert update.status_code == 200
    assert update.json()["internship"]["status"] == "Offer"

    remove = requests.delete(f"{base_url}/api/internships/{internship_id}", headers=headers, timeout=20)
    assert remove.status_code == 200

    logout = requests.post(f"{base_url}/api/auth/logout", headers=headers, timeout=20)
    assert logout.status_code == 200

    after_logout = requests.get(f"{base_url}/api/internships", headers=headers, timeout=20)
    assert after_logout.status_code == 401
