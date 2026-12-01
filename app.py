import hmac
import os
import secrets
from datetime import timedelta

import psycopg
from flask import Flask, jsonify, request, session, redirect
from werkzeug.security import check_password_hash

app = Flask(__name__)
app.secret_key = os.environ.get("FLASK_SECRET_KEY", "")
app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SECURE=True,
    SESSION_COOKIE_SAMESITE="Lax",
    PERMANENT_SESSION_LIFETIME=timedelta(minutes=30),
    MAX_CONTENT_LENGTH=16 * 1024,
)

SITE_ORIGIN = os.environ.get("SITE_ORIGIN", "https://sua-voz-importa.onrender.com").rstrip("/")
REPORTS_ENABLED = os.environ.get("REPORTS_ENABLED", "false").lower() == "true"


@app.after_request
def security_headers(response):
    origin = request.headers.get("Origin", "")
    if origin == SITE_ORIGIN:
        response.headers["Access-Control-Allow-Origin"] = SITE_ORIGIN
        response.headers["Access-Control-Allow-Credentials"] = "true"
        response.headers["Vary"] = "Origin"
    response.headers["Access-Control-Allow-Methods"] = "POST, OPTIONS"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "same-origin"
    response.headers["Cache-Control"] = "no-store"
    return response


def db():
    url = os.environ.get("DATABASE_URL")
    if not url:
        raise RuntimeError("database not configured")
    return psycopg.connect(url, connect_timeout=8)


def admin_ready():
    return bool(app.secret_key and os.environ.get("ADMIN_PASSWORD_HASH"))


def admin_required():
    return session.get("admin_authenticated") is True


def csrf_ok():
    sent = request.headers.get("X-CSRF-Token", "")
    saved = session.get("csrf_token", "")
    return bool(sent and saved and hmac.compare_digest(sent, saved))


@app.get("/")
def index():
    return jsonify({
        "service": "SUA VOZ IMPORTA API",
        "status": "online",
        "reports_enabled": REPORTS_ENABLED,
        "admin_configured": admin_ready()
    })


@app.get("/health")
def health():
    return jsonify({"status": "healthy"}), 200


@app.get("/health/db")
def database_health():
    try:
        with db() as connection:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
                cursor.fetchone()
        return jsonify({"status": "healthy", "database": "connected"}), 200
    except Exception:
        app.logger.warning("Database connectivity check failed.")
        return jsonify({"status": "unavailable", "database": "connection_failed"}), 503


@app.route("/api/reports", methods=["POST", "OPTIONS"])
def create_report():
    if request.method == "OPTIONS":
        return ("", 204)
    if request.headers.get("Origin") != SITE_ORIGIN:
        return jsonify({"error": "Origem não autorizada."}), 403
    if not REPORTS_ENABLED:
        return jsonify({"error": "Canal ainda não foi ativado pela escola. Procure a gestão diretamente."}), 503
    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()[:80] or None
    description = str(data.get("description", "")).strip()
    support = str(data.get("support", "")).strip()[:120]
    if len(description) < 10 or len(description) > 1500 or not support:
        return jsonify({"error": "Confira a descrição e o tipo de apoio solicitado."}), 400
    try:
        with db() as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    """INSERT INTO public.bullying_reports
                       (student_name, description, support_requested)
                       VALUES (%s, %s, %s) RETURNING id""",
                    (name, description, support),
                )
                report_id = cursor.fetchone()[0]
        return jsonify({"ok": True, "message": "Relato recebido pela equipe responsável.", "id": report_id}), 201
    except Exception:
        app.logger.warning("Report could not be saved.")
        return jsonify({"error": "Não foi possível registrar agora. Procure a gestão diretamente."}), 503


@app.get("/admin")
def admin_page():
    return """<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>ADM | SUA VOZ IMPORTA</title><style>
    *{box-sizing:border-box}body{margin:0;background:#100b17;color:#f4edf9;font:16px Arial,sans-serif;padding:28px}
    main{max-width:1000px;margin:5vh auto;background:#21152e;border:1px solid #765596;border-radius:16px;padding:28px}
    h1{color:#c5a2ff}input,button,select{padding:12px;border-radius:8px;border:1px solid #765596;font:inherit}
    input{background:#120d1b;color:white;width:100%;margin:8px 0 14px}button{background:#8954d6;color:white;cursor:pointer}
    .muted{color:#c9bdd4}.report{border:1px solid #59436d;padding:16px;border-radius:10px;margin:12px 0;overflow-wrap:anywhere}
    .hidden{display:none}.row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.row select{background:#120d1b;color:white}
    </style><main><p class="muted">SUA VOZ IMPORTA / ÁREA RESTRITA</p><h1>Painel da gestão</h1>
    <p class="muted">Acesso destinado exclusivamente ao diretor ou profissional formalmente indicado pela escola. Trate os relatos com confidencialidade e compartilhe somente o mínimo necessário para proteção e acompanhamento.</p>
    <section id="login"><label for="password">Senha administrativa</label><input id="password" type="password" autocomplete="current-password"><button id="loginBtn">Entrar</button><p id="loginMsg" role="status"></p></section>
    <section id="panel" class="hidden"><div class="row"><button id="refresh">Atualizar relatos</button><button id="logout">Sair</button></div><p id="panelMsg" class="muted"></p><div id="reports"></div></section>
    </main><script>
    let csrf="";
    const msg=document.getElementById("loginMsg"),panelMsg=document.getElementById("panelMsg");
    async function api(path,opts={}){const r=await fetch(path,{credentials:"same-origin",headers:{"Content-Type":"application/json",...(csrf?{"X-CSRF-Token":csrf}:{})},...opts});const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||"Falha na solicitação");return d}
    async function load(){try{const d=await api("/api/admin/reports");document.getElementById("login").classList.add("hidden");document.getElementById("panel").classList.remove("hidden");const root=document.getElementById("reports");root.innerHTML="";panelMsg.textContent=d.reports.length+" relato(s).";for(const x of d.reports){const el=document.createElement("article");el.className="report";const h=document.createElement("h3");h.textContent="Relato #"+x.id+" — "+(x.student_name||"Sem identificação");const p=document.createElement("p");p.textContent=x.description;const s=document.createElement("p");s.textContent="Apoio solicitado: "+x.support_requested+" | Recebido: "+x.created_at;const row=document.createElement("div");row.className="row";const select=document.createElement("select");["Pendente","Em acompanhamento","Concluído"].forEach(v=>{const o=document.createElement("option");o.value=v;o.textContent=v;o.selected=v===x.status;select.append(o)});const b=document.createElement("button");b.textContent="Salvar status";b.onclick=async()=>{try{await api("/api/admin/reports/"+x.id,{method:"PATCH",body:JSON.stringify({status:select.value})});panelMsg.textContent="Status atualizado."; }catch(e){panelMsg.textContent=e.message}};row.append(select,b);el.append(h,p,s,row);root.append(el)}}catch(e){panelMsg.textContent=e.message}}
    document.getElementById("loginBtn").onclick=async()=>{try{const d=await api("/api/admin/login",{method:"POST",body:JSON.stringify({password:document.getElementById("password").value})});csrf=d.csrf_token;msg.textContent="Acesso autorizado.";await load()}catch(e){msg.textContent=e.message}};
    document.getElementById("refresh").onclick=load;document.getElementById("logout").onclick=async()=>{try{await api("/api/admin/logout",{method:"POST",body:"{}"})}finally{location.reload()}};
    </script></html>"""


@app.post("/api/admin/login")
def admin_login():
    if not admin_ready():
        return jsonify({"error": "Acesso administrativo ainda não configurado pela escola."}), 503
    if request.headers.get("Origin") not in (None, request.host_url.rstrip("/")):
        return jsonify({"error": "Origem não autorizada."}), 403
    password = str((request.get_json(silent=True) or {}).get("password", ""))
    if not check_password_hash(os.environ["ADMIN_PASSWORD_HASH"], password):
        return jsonify({"error": "Credenciais inválidas."}), 401
    session.clear()
    session["admin_authenticated"] = True
    session["csrf_token"] = secrets.token_urlsafe(32)
    session.permanent = True
    return jsonify({"ok": True, "csrf_token": session["csrf_token"]})


@app.get("/api/admin/reports")
def list_reports():
    if not admin_required():
        return jsonify({"error": "Faça login para continuar."}), 401
    if not csrf_ok():
        return jsonify({"error": "Sessão inválida. Entre novamente."}), 403
    try:
        with db() as connection:
            with connection.cursor() as cursor:
                cursor.execute("""SELECT id, student_name, description, support_requested,
                                  status, created_at FROM public.bullying_reports
                                  ORDER BY created_at DESC LIMIT 200""")
                rows = cursor.fetchall()
        reports = [{
            "id": r[0], "student_name": r[1], "description": r[2],
            "support_requested": r[3], "status": r[4],
            "created_at": r[5].isoformat()
        } for r in rows]
        return jsonify({"reports": reports})
    except Exception:
        app.logger.warning("Admin report listing failed.")
        return jsonify({"error": "Não foi possível consultar os relatos."}), 503


@app.patch("/api/admin/reports/<int:report_id>")
def update_report(report_id):
    if not admin_required():
        return jsonify({"error": "Faça login para continuar."}), 401
    if not csrf_ok():
        return jsonify({"error": "Sessão inválida. Entre novamente."}), 403
    status = str((request.get_json(silent=True) or {}).get("status", ""))
    if status not in ("Pendente", "Em acompanhamento", "Concluído"):
        return jsonify({"error": "Status inválido."}), 400
    try:
        with db() as connection:
            with connection.cursor() as cursor:
                cursor.execute("UPDATE public.bullying_reports SET status=%s WHERE id=%s RETURNING id", (status, report_id))
                if cursor.fetchone() is None:
                    return jsonify({"error": "Relato não encontrado."}), 404
        return jsonify({"ok": True})
    except Exception:
        app.logger.warning("Admin report update failed.")
        return jsonify({"error": "Não foi possível atualizar o status."}), 503


@app.post("/api/admin/logout")
def admin_logout():
    if not admin_required():
        return jsonify({"ok": True})
    if not csrf_ok():
        return jsonify({"error": "Sessão inválida."}), 403
    session.clear()
    return jsonify({"ok": True})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 10000)))
