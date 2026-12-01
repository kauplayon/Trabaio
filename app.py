import os
from flask import Flask, jsonify

app = Flask(__name__)

@app.get("/")
def index():
    return jsonify({
        "service": "SUA VOZ IMPORTA API",
        "status": "online",
        "message": "Backend inicial ativo. Recebimento de relatos ainda desativado."
    })

@app.get("/health")
def health():
    return jsonify({"status": "healthy"}), 200

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 10000)))
