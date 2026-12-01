import os

import psycopg
from flask import Flask, jsonify

app = Flask(__name__)


@app.get("/")
def index():
    return jsonify({
        "service": "SUA VOZ IMPORTA API",
        "status": "online",
        "message": "Backend ativo. O recebimento de relatos permanece desativado."
    })


@app.get("/health")
def health():
    return jsonify({"status": "healthy"}), 200


@app.get("/health/db")
def database_health():
    """Checks database connectivity without returning data or credentials."""
    database_url = os.environ.get("DATABASE_URL")
    if not database_url:
        return jsonify({
            "status": "unavailable",
            "database": "not_configured"
        }), 503

    try:
        with psycopg.connect(database_url, connect_timeout=5) as connection:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
                cursor.fetchone()
        return jsonify({
            "status": "healthy",
            "database": "connected"
        }), 200
    except Exception:
        # Never expose connection strings, hostnames, or database errors publicly.
        app.logger.warning("Database connectivity check failed.")
        return jsonify({
            "status": "unavailable",
            "database": "connection_failed"
        }), 503


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 10000)))
