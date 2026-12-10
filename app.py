import os
from flask import Flask, render_template, jsonify

app = Flask(__name__)

VERSION = "3.0.0"
ENVIRONMENT = os.getenv("APP_ENV", "development").lower()


def is_healthy():
    return os.getenv("DEMO_FAILURE", "0") != "1"


def health_data():
    return {
        "status": "healthy" if is_healthy() else "unhealthy",
        "version": VERSION,
        "environment": ENVIRONMENT,
    }


@app.route("/")
def home():
    data = health_data()
    return render_template("index.html", version=VERSION,
                           healthy=data["status"] == "healthy",
                           environment=ENVIRONMENT, health_data=data)


@app.route("/health")
def health():
    data = health_data()
    return jsonify(data), 200 if data["status"] == "healthy" else 503


@app.route("/version")
@app.route("/api/version")
def version():
    return jsonify({"application": "DeployGuard", "version": VERSION})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000)

