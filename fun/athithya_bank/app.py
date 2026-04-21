from __future__ import annotations

import os
import sqlite3
import uuid
from datetime import datetime
from pathlib import Path
from typing import Any

from flask import Flask, g, redirect, render_template, request, session, url_for, flash
from werkzeug.security import check_password_hash, generate_password_hash

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "athithya_bank.db"

app = Flask(__name__)
app.config["SECRET_KEY"] = os.environ.get("ATHITHYA_BANK_SECRET", "athithya-bank-dev-secret")


def get_db() -> sqlite3.Connection:
    if "db" not in g:
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        g.db = conn
    return g.db


@app.teardown_appcontext
def close_db(_error: Exception | None) -> None:
    db = g.pop("db", None)
    if db is not None:
        db.close()


def init_db() -> None:
    db = get_db()
    db.executescript(
        """
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            phone TEXT,
            password_hash TEXT NOT NULL,
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS accounts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            account_no TEXT UNIQUE NOT NULL,
            account_type TEXT NOT NULL,
            branch TEXT NOT NULL,
            balance REAL NOT NULL DEFAULT 0,
            status TEXT NOT NULL DEFAULT 'ACTIVE',
            created_at TEXT NOT NULL,
            FOREIGN KEY(user_id) REFERENCES users(id)
        );

        CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            account_id INTEGER NOT NULL,
            txn_type TEXT NOT NULL,
            amount REAL NOT NULL,
            note TEXT,
            reference TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY(account_id) REFERENCES accounts(id)
        );

        CREATE TABLE IF NOT EXISTS cards (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            account_id INTEGER NOT NULL,
            card_type TEXT NOT NULL,
            status TEXT NOT NULL,
            credit_limit REAL,
            created_at TEXT NOT NULL,
            FOREIGN KEY(account_id) REFERENCES accounts(id)
        );

        CREATE TABLE IF NOT EXISTS loans (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            loan_type TEXT NOT NULL,
            amount REAL NOT NULL,
            tenure_months INTEGER NOT NULL,
            status TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY(user_id) REFERENCES users(id)
        );

        CREATE TABLE IF NOT EXISTS insurances (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            insurance_type TEXT NOT NULL,
            sum_assured REAL NOT NULL,
            premium REAL NOT NULL,
            status TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY(user_id) REFERENCES users(id)
        );

        CREATE TABLE IF NOT EXISTS investments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            investment_type TEXT NOT NULL,
            symbol TEXT,
            amount REAL NOT NULL,
            units REAL,
            status TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY(user_id) REFERENCES users(id)
        );

        CREATE TABLE IF NOT EXISTS support_tickets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            topic TEXT NOT NULL,
            message TEXT NOT NULL,
            status TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY(user_id) REFERENCES users(id)
        );
        """
    )
    db.commit()


def now() -> str:
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")


def current_user() -> sqlite3.Row | None:
    user_id = session.get("user_id")
    if not user_id:
        return None
    db = get_db()
    return db.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()


def require_login() -> sqlite3.Row:
    user = current_user()
    if user is None:
        raise PermissionError("login_required")
    return user


def create_account_number() -> str:
    stamp = datetime.now().strftime("%y%m%d")
    suffix = str(uuid.uuid4().int)[-8:]
    return f"ATH{stamp}{suffix}"


def owned_account_ids(user_id: int) -> list[int]:
    db = get_db()
    rows = db.execute("SELECT id FROM accounts WHERE user_id = ? AND status = 'ACTIVE'", (user_id,)).fetchall()
    return [int(row["id"]) for row in rows]


@app.route("/")
def home() -> str:
    schemes = [
        "ATHITHYA FESTIVE FD - 8.55% p.a. for 450 days",
        "YOUTH DIGITAL SAVINGS - Zero balance + premium app controls",
        "FAST HOME LOAN - Instant eligibility and doorstep processing",
        "SENIOR CITIZEN CARE DEPOSIT - Extra 0.75% interest",
        "SME GROWTH CREDIT LINE - Working capital in 48 hours",
    ]
    notices = [
        "Net banking maintenance on Sundays between 2:00 AM and 3:00 AM.",
        "Never share OTP, PIN, CVV, or internet banking password.",
        "ATM cash withdrawal limit revised to INR 50,000 per day for premium debit cards.",
        "UPI auto-pay now available for all savings and current account customers.",
    ]
    return render_template("home.html", schemes=schemes, notices=notices, user=current_user())


@app.route("/register", methods=["GET", "POST"])
def register() -> str:
    if request.method == "POST":
        full_name = request.form.get("full_name", "").strip()
        email = request.form.get("email", "").strip().lower()
        phone = request.form.get("phone", "").strip()
        password = request.form.get("password", "")

        if not full_name or not email or not password:
            flash("Full name, email, and password are required.", "error")
            return render_template("register.html", user=current_user())

        db = get_db()
        existing = db.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
        if existing:
            flash("An account with this email already exists.", "error")
            return render_template("register.html", user=current_user())

        db.execute(
            "INSERT INTO users (full_name, email, phone, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
            (full_name, email, phone, generate_password_hash(password), now()),
        )
        db.commit()
        flash("Registration complete. Please log in.", "success")
        return redirect(url_for("login"))

    return render_template("register.html", user=current_user())


@app.route("/login", methods=["GET", "POST"])
def login() -> str:
    if request.method == "POST":
        email = request.form.get("email", "").strip().lower()
        password = request.form.get("password", "")

        db = get_db()
        user = db.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
        if user is None or not check_password_hash(user["password_hash"], password):
            flash("Invalid email or password.", "error")
            return render_template("login.html", user=current_user())

        session["user_id"] = user["id"]
        flash("Logged in successfully.", "success")
        return redirect(url_for("dashboard"))

    return render_template("login.html", user=current_user())


@app.route("/logout")
def logout() -> Any:
    session.clear()
    flash("Logged out.", "success")
    return redirect(url_for("home"))


@app.route("/dashboard")
def dashboard() -> str:
    try:
        user = require_login()
    except PermissionError:
        return redirect(url_for("login"))

    db = get_db()
    accounts = db.execute(
        "SELECT * FROM accounts WHERE user_id = ? ORDER BY created_at DESC",
        (user["id"],),
    ).fetchall()

    total_balance = sum(float(acc["balance"]) for acc in accounts)
    account_ids = [acc["id"] for acc in accounts]
    recent_txns = []
    if account_ids:
        placeholders = ",".join("?" for _ in account_ids)
        recent_txns = db.execute(
            f"""
            SELECT t.*, a.account_no
            FROM transactions t
            JOIN accounts a ON a.id = t.account_id
            WHERE t.account_id IN ({placeholders})
            ORDER BY t.created_at DESC
            LIMIT 12
            """,
            account_ids,
        ).fetchall()

    stats = {
        "account_count": len(accounts),
        "total_balance": total_balance,
        "loan_count": db.execute("SELECT COUNT(*) AS c FROM loans WHERE user_id = ?", (user["id"],)).fetchone()["c"],
        "investment_count": db.execute("SELECT COUNT(*) AS c FROM investments WHERE user_id = ?", (user["id"],)).fetchone()["c"],
    }

    return render_template("dashboard.html", user=user, accounts=accounts, stats=stats, recent_txns=recent_txns)


@app.route("/accounts", methods=["GET", "POST"])
def accounts() -> str:
    try:
        user = require_login()
    except PermissionError:
        return redirect(url_for("login"))

    db = get_db()

    if request.method == "POST":
        action = request.form.get("action")

        if action == "create":
            account_type = request.form.get("account_type", "Savings")
            branch = request.form.get("branch", "Main Branch")
            initial_deposit = float(request.form.get("initial_deposit", 0) or 0)
            account_no = create_account_number()

            db.execute(
                """
                INSERT INTO accounts (user_id, account_no, account_type, branch, balance, status, created_at)
                VALUES (?, ?, ?, ?, ?, 'ACTIVE', ?)
                """,
                (user["id"], account_no, account_type, branch, initial_deposit, now()),
            )
            account_id = db.execute("SELECT last_insert_rowid() AS id").fetchone()["id"]
            if initial_deposit > 0:
                db.execute(
                    "INSERT INTO transactions (account_id, txn_type, amount, note, reference, created_at) VALUES (?, 'DEPOSIT', ?, ?, ?, ?)",
                    (account_id, initial_deposit, "Initial funding", f"TXN-{uuid.uuid4().hex[:8].upper()}", now()),
                )
            db.commit()
            flash("Bank account created successfully.", "success")

        elif action == "delete":
            account_id = int(request.form.get("account_id", 0) or 0)
            account = db.execute(
                "SELECT * FROM accounts WHERE id = ? AND user_id = ? AND status = 'ACTIVE'",
                (account_id, user["id"]),
            ).fetchone()
            if account is None:
                flash("Account not found.", "error")
            elif float(account["balance"]) > 0:
                flash("Account with non-zero balance cannot be deleted.", "error")
            else:
                db.execute("UPDATE accounts SET status = 'CLOSED' WHERE id = ?", (account_id,))
                db.commit()
                flash("Bank account closed.", "success")

        return redirect(url_for("accounts"))

    accounts_list = db.execute(
        "SELECT * FROM accounts WHERE user_id = ? ORDER BY created_at DESC",
        (user["id"],),
    ).fetchall()

    return render_template("accounts.html", user=user, accounts=accounts_list)


@app.route("/transactions", methods=["GET", "POST"])
def transactions() -> str:
    try:
        user = require_login()
    except PermissionError:
        return redirect(url_for("login"))

    db = get_db()
    accounts_list = db.execute(
        "SELECT * FROM accounts WHERE user_id = ? AND status = 'ACTIVE' ORDER BY created_at DESC",
        (user["id"],),
    ).fetchall()

    if request.method == "POST":
        account_id = int(request.form.get("account_id", 0) or 0)
        txn_type = request.form.get("txn_type", "DEPOSIT")
        amount = float(request.form.get("amount", 0) or 0)
        note = request.form.get("note", "").strip()

        account = db.execute(
            "SELECT * FROM accounts WHERE id = ? AND user_id = ? AND status = 'ACTIVE'",
            (account_id, user["id"]),
        ).fetchone()

        if account is None:
            flash("Invalid account selected.", "error")
            return redirect(url_for("transactions"))

        if amount <= 0:
            flash("Amount must be greater than zero.", "error")
            return redirect(url_for("transactions"))

        balance = float(account["balance"])

        if txn_type == "WITHDRAWAL" and amount > balance:
            flash("Insufficient balance for withdrawal.", "error")
            return redirect(url_for("transactions"))

        new_balance = balance + amount if txn_type == "DEPOSIT" else balance - amount
        db.execute("UPDATE accounts SET balance = ? WHERE id = ?", (new_balance, account_id))
        db.execute(
            "INSERT INTO transactions (account_id, txn_type, amount, note, reference, created_at) VALUES (?, ?, ?, ?, ?, ?)",
            (account_id, txn_type, amount, note or "Self transaction", f"TXN-{uuid.uuid4().hex[:10].upper()}", now()),
        )
        db.commit()
        flash(f"{txn_type.title()} processed successfully.", "success")
        return redirect(url_for("transactions"))

    account_ids = [row["id"] for row in accounts_list]
    txns = []
    if account_ids:
        placeholders = ",".join("?" for _ in account_ids)
        txns = db.execute(
            f"""
            SELECT t.*, a.account_no
            FROM transactions t
            JOIN accounts a ON a.id = t.account_id
            WHERE t.account_id IN ({placeholders})
            ORDER BY t.created_at DESC
            LIMIT 50
            """,
            account_ids,
        ).fetchall()

    return render_template("transactions.html", user=user, accounts=accounts_list, transactions=txns)


@app.route("/cards", methods=["GET", "POST"])
def cards() -> str:
    try:
        user = require_login()
    except PermissionError:
        return redirect(url_for("login"))

    db = get_db()
    accounts_list = db.execute(
        "SELECT * FROM accounts WHERE user_id = ? AND status = 'ACTIVE'",
        (user["id"],),
    ).fetchall()

    if request.method == "POST":
        account_id = int(request.form.get("account_id", 0) or 0)
        card_type = request.form.get("card_type", "DEBIT")
        action = request.form.get("action", "apply")

        account = db.execute(
            "SELECT * FROM accounts WHERE id = ? AND user_id = ? AND status = 'ACTIVE'",
            (account_id, user["id"]),
        ).fetchone()

        if account is None:
            flash("Invalid account.", "error")
            return redirect(url_for("cards"))

        if action == "apply":
            credit_limit = float(request.form.get("credit_limit", 0) or 0) if card_type == "CREDIT" else None
            db.execute(
                "INSERT INTO cards (account_id, card_type, status, credit_limit, created_at) VALUES (?, ?, 'PENDING', ?, ?)",
                (account_id, card_type, credit_limit, now()),
            )
            db.commit()
            flash("Card request submitted.", "success")
        elif action == "block":
            card_id = int(request.form.get("card_id", 0) or 0)
            db.execute(
                "UPDATE cards SET status = 'BLOCKED' WHERE id = ? AND account_id = ?",
                (card_id, account_id),
            )
            db.commit()
            flash("Card blocked.", "success")

        return redirect(url_for("cards"))

    cards_list = db.execute(
        """
        SELECT c.*, a.account_no
        FROM cards c
        JOIN accounts a ON a.id = c.account_id
        WHERE a.user_id = ?
        ORDER BY c.created_at DESC
        """,
        (user["id"],),
    ).fetchall()

    return render_template("cards.html", user=user, accounts=accounts_list, cards=cards_list)


@app.route("/loans", methods=["GET", "POST"])
def loans() -> str:
    try:
        user = require_login()
    except PermissionError:
        return redirect(url_for("login"))

    db = get_db()

    if request.method == "POST":
        loan_type = request.form.get("loan_type", "Personal Loan")
        amount = float(request.form.get("amount", 0) or 0)
        tenure = int(request.form.get("tenure_months", 12) or 12)
        db.execute(
            "INSERT INTO loans (user_id, loan_type, amount, tenure_months, status, created_at) VALUES (?, ?, ?, ?, 'UNDER_REVIEW', ?)",
            (user["id"], loan_type, amount, tenure, now()),
        )
        db.commit()
        flash("Loan request submitted.", "success")
        return redirect(url_for("loans"))

    loans_list = db.execute(
        "SELECT * FROM loans WHERE user_id = ? ORDER BY created_at DESC",
        (user["id"],),
    ).fetchall()

    return render_template("loans.html", user=user, loans=loans_list)


@app.route("/insurance", methods=["GET", "POST"])
def insurance() -> str:
    try:
        user = require_login()
    except PermissionError:
        return redirect(url_for("login"))

    db = get_db()

    if request.method == "POST":
        insurance_type = request.form.get("insurance_type", "Life Insurance")
        sum_assured = float(request.form.get("sum_assured", 0) or 0)
        premium = float(request.form.get("premium", 0) or 0)

        db.execute(
            "INSERT INTO insurances (user_id, insurance_type, sum_assured, premium, status, created_at) VALUES (?, ?, ?, ?, 'APPLIED', ?)",
            (user["id"], insurance_type, sum_assured, premium, now()),
        )
        db.commit()
        flash("Insurance policy request submitted.", "success")
        return redirect(url_for("insurance"))

    policies = db.execute(
        "SELECT * FROM insurances WHERE user_id = ? ORDER BY created_at DESC",
        (user["id"],),
    ).fetchall()

    return render_template("insurance.html", user=user, policies=policies)


@app.route("/investments", methods=["GET", "POST"])
def investments() -> str:
    try:
        user = require_login()
    except PermissionError:
        return redirect(url_for("login"))

    db = get_db()

    if request.method == "POST":
        investment_type = request.form.get("investment_type", "Mutual Fund")
        symbol = request.form.get("symbol", "").strip().upper()
        amount = float(request.form.get("amount", 0) or 0)
        units = float(request.form.get("units", 0) or 0)

        db.execute(
            "INSERT INTO investments (user_id, investment_type, symbol, amount, units, status, created_at) VALUES (?, ?, ?, ?, ?, 'ACTIVE', ?)",
            (user["id"], investment_type, symbol, amount, units, now()),
        )
        db.commit()
        flash("Investment order recorded.", "success")
        return redirect(url_for("investments"))

    data = db.execute(
        "SELECT * FROM investments WHERE user_id = ? ORDER BY created_at DESC",
        (user["id"],),
    ).fetchall()

    return render_template("investments.html", user=user, investments=data)


@app.route("/schemes")
def schemes() -> str:
    products = {
        "Savings & Deposits": [
            "Prime Savings Account",
            "Zero Balance Digital Account",
            "Senior Citizen Savings Plus",
            "Recurring Deposit Growth Plan",
            "Tax Saver Fixed Deposit",
        ],
        "Loans & Credit": [
            "Personal Loan Express",
            "Home Loan Smart Rate",
            "Vehicle Loan Flexi EMI",
            "Business Loan Turbo",
            "Education Loan Global",
        ],
        "Insurance & Protection": [
            "Life Secure Shield",
            "Health Protect Max",
            "Motor Guard Plus",
            "Term Cover Instant",
            "Travel Insurance 360",
        ],
        "Wealth & Markets": [
            "Mutual Fund SIP Studio",
            "Direct Equity Gateway",
            "Government Bond Desk",
            "Retirement Pension Basket",
            "Gold Accumulation Plan",
        ],
    }
    return render_template("schemes.html", user=current_user(), products=products)


@app.route("/support", methods=["GET", "POST"])
def support() -> str:
    try:
        user = require_login()
    except PermissionError:
        return redirect(url_for("login"))

    db = get_db()

    if request.method == "POST":
        topic = request.form.get("topic", "General Query")
        message = request.form.get("message", "").strip()
        if not message:
            flash("Message cannot be empty.", "error")
            return redirect(url_for("support"))

        db.execute(
            "INSERT INTO support_tickets (user_id, topic, message, status, created_at) VALUES (?, ?, ?, 'OPEN', ?)",
            (user["id"], topic, message, now()),
        )
        db.commit()
        flash("Support ticket created.", "success")
        return redirect(url_for("support"))

    tickets = db.execute(
        "SELECT * FROM support_tickets WHERE user_id = ? ORDER BY created_at DESC",
        (user["id"],),
    ).fetchall()

    return render_template("support.html", user=user, tickets=tickets)


@app.errorhandler(PermissionError)
def handle_permission(_error: PermissionError) -> Any:
    flash("Please log in to continue.", "error")
    return redirect(url_for("login"))


@app.context_processor
def inject_globals() -> dict[str, Any]:
    return {"app_name": "Athithya Enormous Bank"}


with app.app_context():
    init_db()


if __name__ == "__main__":
    app.run(debug=True, port=5050)
