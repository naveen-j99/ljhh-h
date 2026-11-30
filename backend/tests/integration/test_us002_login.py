"""US-002 sign-in tests: POST /auth/login (AC-004, AC-005).

TC-028: correct credentials sign a user in and the token can reach the notes list.
TC-030: a wrong password is refused with a generic 401 message.
TC-031: an unknown email is refused with the exact same 401 response as a wrong
password (depends on the same scenario as TC-030), so the two cannot be told apart.
"""

import secrets

from fastapi.testclient import TestClient


def _register(client: TestClient, email: str, pw: str) -> None:
    response = client.post("/auth/register", json={"email": email, "password": pw})
    assert response.status_code == 201, response.text


def test_tc028_successful_login_with_correct_credentials(client: TestClient) -> None:
    email = f"alice-{secrets.token_hex(6)}@example.com"
    pw = secrets.token_urlsafe(16)
    _register(client, email, pw)

    login = client.post("/auth/login", json={"email": email, "password": pw})

    assert login.status_code == 200
    tok = login.json()["token"]
    assert tok

    notes = client.get("/notes", headers={"Authorization": f"Bearer {tok}"})

    assert notes.status_code == 200


def test_tc030_login_refused_for_wrong_password_with_generic_message(
    client: TestClient,
) -> None:
    email = f"carol-{secrets.token_hex(6)}@example.com"
    right_pw = secrets.token_urlsafe(16)
    _register(client, email, right_pw)

    wrong_pw = secrets.token_urlsafe(16)
    response = client.post("/auth/login", json={"email": email, "password": wrong_pw})

    assert response.status_code == 401
    body = response.text.lower()
    # NFR-004: the message never says the password was wrong or that the email exists.
    assert "wrong" not in body
    assert "incorrect" not in body
    assert "exist" not in body
    assert "no account" not in body
    assert "not found" not in body


def test_tc031_login_refused_for_unknown_email_with_identical_generic_message(
    client: TestClient,
) -> None:
    email = f"carol-{secrets.token_hex(6)}@example.com"
    right_pw = secrets.token_urlsafe(16)
    _register(client, email, right_pw)

    wrong_pw = secrets.token_urlsafe(16)
    wrong_password_response = client.post(
        "/auth/login", json={"email": email, "password": wrong_pw}
    )

    unknown_email = f"unknown-{secrets.token_hex(6)}@example.com"
    unknown_pw = secrets.token_urlsafe(16)
    unknown_email_response = client.post(
        "/auth/login", json={"email": unknown_email, "password": unknown_pw}
    )

    assert wrong_password_response.status_code == 401
    assert unknown_email_response.status_code == 401
    # Same status and the exact same body: existence of carol's email can never be
    # told apart from an email that has no account at all.
    assert wrong_password_response.json() == unknown_email_response.json()
