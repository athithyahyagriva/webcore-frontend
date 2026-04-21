from __future__ import annotations

import sqlite3
from datetime import datetime
from pathlib import Path
from typing import Any

from flask import Flask, jsonify, request, send_from_directory

BASE_DIR = Path(__file__).resolve().parent
DB_FILE = BASE_DIR / "bank.db"

app = Flask(__name__, static_folder=".", static_url_path="")


def now() -> str:
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")


def db() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with db() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                full_name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                mobile TEXT NOT NULL,
                pan TEXT,
                aadhaar TEXT,
                password TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS accounts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                account_no TEXT UNIQUE NOT NULL,
                holder_name TEXT NOT NULL,
                account_type TEXT NOT NULL,
                branch TEXT NOT NULL,
                nominee TEXT,
                balance REAL NOT NULL,
                status TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS transactions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                account_no TEXT NOT NULL,
                txn_type TEXT NOT NULL,
                amount REAL NOT NULL,
                channel TEXT,
                remarks TEXT,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS loan_requests (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                applicant_name TEXT NOT NULL,
                loan_type TEXT NOT NULL,
                amount REAL NOT NULL,
                tenure INTEGER NOT NULL,
                income REAL NOT NULL,
                emi REAL NOT NULL,
                status TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS support_tickets (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                ticket_id TEXT UNIQUE NOT NULL,
                customer_name TEXT NOT NULL,
                topic TEXT NOT NULL,
                message TEXT NOT NULL,
                status TEXT NOT NULL,
                created_at TEXT NOT NULL
            );
            """
        )


@app.get("/")
def root() -> Any:
    return send_from_directory(BASE_DIR, "bank.html")


@app.get("/health")
def health() -> Any:
    return jsonify({"status": "ok", "service": "Athithya National Bank API", "time": now()})


@app.post("/api/register")
def register() -> Any:
    payload = request.get_json(force=True)
    required = ["full_name", "email", "mobile", "password"]
    if any(not payload.get(k) for k in required):
        return jsonify({"ok": False, "message": "Missing required registration fields."}), 400

    try:
        with db() as conn:
            conn.execute(
                "INSERT INTO users (full_name, email, mobile, pan, aadhaar, password, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
                (
                    payload["full_name"],
                    str(payload["email"]).lower(),
                    payload["mobile"],
                    payload.get("pan", ""),
                    payload.get("aadhaar", ""),
                    payload["password"],
                    now(),
                ),
            )
        return jsonify({"ok": True, "message": "User registered."})
    except sqlite3.IntegrityError:
        return jsonify({"ok": False, "message": "Email already exists."}), 409


@app.post("/api/login")
def login() -> Any:
    payload = request.get_json(force=True)
    email = str(payload.get("email", "")).lower()
    password = payload.get("password", "")

    with db() as conn:
        row = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()

    if row is None or row["password"] != password:
        return jsonify({"ok": False, "message": "Invalid credentials."}), 401

    return jsonify({"ok": True, "message": "Login success.", "user": {"id": row["id"], "full_name": row["full_name"], "email": row["email"]}})


@app.post("/api/accounts/create")
def create_account() -> Any:
    payload = request.get_json(force=True)
    account_no = f"ANB{datetime.now().strftime('%y%m%d%H%M%S')}"

    with db() as conn:
        conn.execute(
            "INSERT INTO accounts (account_no, holder_name, account_type, branch, nominee, balance, status, created_at) VALUES (?, ?, ?, ?, ?, ?, 'ACTIVE', ?)",
            (
                account_no,
                payload.get("holder_name", "Unknown"),
                payload.get("account_type", "Savings"),
                payload.get("branch", "Main Branch"),
                payload.get("nominee", ""),
                float(payload.get("initial_deposit", 0) or 0),
                now(),
            ),
        )
    return jsonify({"ok": True, "message": "Account created", "account_no": account_no})


@app.post("/api/accounts/close")
def close_account() -> Any:
    payload = request.get_json(force=True)
    account_no = payload.get("account_no", "")

    with db() as conn:
        row = conn.execute("SELECT * FROM accounts WHERE account_no = ?", (account_no,)).fetchone()
        if row is None:
            return jsonify({"ok": False, "message": "Account not found."}), 404
        if float(row["balance"]) > 0:
            return jsonify({"ok": False, "message": "Balance must be zero before closure."}), 400

        conn.execute("UPDATE accounts SET status = 'CLOSED' WHERE account_no = ?", (account_no,))

    return jsonify({"ok": True, "message": "Account closure requested."})


@app.post("/api/transactions")
def transaction() -> Any:
    payload = request.get_json(force=True)
    account_no = payload.get("account_no", "")
    txn_type = payload.get("txn_type", "DEPOSIT")
    amount = float(payload.get("amount", 0) or 0)
    channel = payload.get("channel", "Digital")
    remarks = payload.get("remarks", "")

    if amount <= 0:
        return jsonify({"ok": False, "message": "Amount must be positive."}), 400

    with db() as conn:
        acc = conn.execute("SELECT * FROM accounts WHERE account_no = ? AND status = 'ACTIVE'", (account_no,)).fetchone()
        if acc is None:
            return jsonify({"ok": False, "message": "Active account not found."}), 404

        balance = float(acc["balance"])
        if txn_type == "WITHDRAWAL" and amount > balance:
            return jsonify({"ok": False, "message": "Insufficient balance."}), 400

        new_balance = balance + amount if txn_type == "DEPOSIT" else balance - amount
        conn.execute("UPDATE accounts SET balance = ? WHERE account_no = ?", (new_balance, account_no))
        conn.execute(
            "INSERT INTO transactions (account_no, txn_type, amount, channel, remarks, created_at) VALUES (?, ?, ?, ?, ?, ?)",
            (account_no, txn_type, amount, channel, remarks, now()),
        )

    return jsonify({"ok": True, "message": "Transaction posted", "balance": new_balance})


@app.get("/api/transactions/<account_no>")
def account_transactions(account_no: str) -> Any:
    with db() as conn:
        rows = conn.execute(
            "SELECT * FROM transactions WHERE account_no = ? ORDER BY created_at DESC LIMIT 200",
            (account_no,),
        ).fetchall()

    return jsonify([dict(row) for row in rows])


@app.post("/api/loans")
def loans() -> Any:
    payload = request.get_json(force=True)

    with db() as conn:
        conn.execute(
            "INSERT INTO loan_requests (applicant_name, loan_type, amount, tenure, income, emi, status, created_at) VALUES (?, ?, ?, ?, ?, ?, 'UNDER_REVIEW', ?)",
            (
                payload.get("applicant_name", "Unknown"),
                payload.get("loan_type", "Personal Loan"),
                float(payload.get("amount", 0) or 0),
                int(payload.get("tenure", 12) or 12),
                float(payload.get("income", 0) or 0),
                float(payload.get("emi", 0) or 0),
                now(),
            ),
        )

    return jsonify({"ok": True, "message": "Loan request submitted."})


@app.post("/api/support")
def support() -> Any:
    payload = request.get_json(force=True)
    ticket_id = f"SUP{int(datetime.now().timestamp())}"

    with db() as conn:
        conn.execute(
            "INSERT INTO support_tickets (ticket_id, customer_name, topic, message, status, created_at) VALUES (?, ?, ?, ?, 'OPEN', ?)",
            (ticket_id, payload.get("customer_name", "Customer"), payload.get("topic", "General"), payload.get("message", ""), now()),
        )

    return jsonify({"ok": True, "ticket_id": ticket_id})


@app.get("/api/summary")
def summary() -> Any:
    with db() as conn:
        user_count = conn.execute("SELECT COUNT(*) AS c FROM users").fetchone()["c"]
        account_count = conn.execute("SELECT COUNT(*) AS c FROM accounts WHERE status = 'ACTIVE'").fetchone()["c"]
        txn_count = conn.execute("SELECT COUNT(*) AS c FROM transactions").fetchone()["c"]
        loan_count = conn.execute("SELECT COUNT(*) AS c FROM loan_requests").fetchone()["c"]

    return jsonify(
        {
            "users": user_count,
            "active_accounts": account_count,
            "transactions": txn_count,
            "loan_requests": loan_count,
            "timestamp": now(),
        }
    )


if __name__ == "__main__":
    init_db()
    app.run(host="127.0.0.1", port=5070, debug=True)
