import os
from flask import Flask, render_template, jsonify

app = Flask(__name__)

VERSION = "3.0.0"


def is_healthy():
    return os.getenv("DEMO_FAILURE", "0") != "1"


@app.route("/")
def home():
    return render_template(
        "index.html",
        version=VERSION,
        healthy=is_healthy()
    )


@app.route("/health")
def health():
    if not is_healthy():
        return jsonify({
            "status": "unhealthy",
            "version": VERSION
        }), 503

    return jsonify({
        "status": "healthy",
        "version": VERSION
    }), 200


@app.route("/api/version")
def version():
    return jsonify({
        "application": "DeployGuard",
        "version": VERSION
    })


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000)