# DeployGuard

### Automated CI/CD Pipeline with Health Monitoring and Automatic Rollback

**Course:** CSV210 — DevOps and AI  
**Developer:** Campborn Huembi

## Project Overview

DeployGuard is a DevOps automation project designed to improve software deployment reliability through continuous integration, continuous deployment, automated testing, application health verification and automatic rollback.

The system integrates GitHub, Jenkins, Docker, Python Flask and Pytest to automate the software delivery lifecycle and minimise manual intervention.

## Problem Statement

Manual software deployment is time-consuming, prone to human error and can introduce application failures. DeployGuard addresses these challenges by automating deployment and implementing a recovery mechanism that restores the previous application container when a new deployment fails health verification.

## Objectives

- Automate software builds and deployments.
- Implement continuous integration and continuous deployment.
- Perform automated software testing.
- Monitor application health during deployment.
- Prevent unsuccessful deployments from replacing stable versions permanently.
- Implement automatic rollback and recovery.

## Technologies Used

- Python — Application development
- Flask — Web framework
- HTML and CSS — Dashboard interface
- Git and GitHub — Version control
- Docker — Containerization
- Jenkins — CI/CD automation
- Pytest — Automated testing
- Shell scripting — Deployment and rollback automation

## System Workflow

1. The developer updates the source code.
2. Changes are committed and pushed to GitHub.
3. Jenkins detects repository changes through SCM polling.
4. Jenkins retrieves the latest source code.
5. Docker builds a new application image.
6. Pytest executes automated tests.
7. The previous application container is preserved.
8. The new application is deployed.
9. Health checks verify the deployment.
10. If verification fails, the previous application container is restored.

## Installation and Execution

Clone this repository and navigate into the project directory.

Create a Python virtual environment:

```
python3 -m venv .venv
source .venv/bin/activate
```

Install dependencies:

```
python -m pip install -r requirements.txt
```

Run the application:

```
python app.py
```

## Docker Deployment

Build the Docker image:

```
docker build -t deployguard:1.0.0 .
```

Run the container:

```
docker run -d --name deployguard-app -p 127.0.0.1:8000:8000 deployguard:1.0.0
```

## Automated Testing

Execute:

```
python -m pytest -v
```

The test suite verifies the homepage, health endpoint, version endpoint, simulated application failure and invalid endpoint handling.

## Application Endpoints

- Dashboard: [http://localhost:8000](http://localhost:8000)
- Health API: [http://localhost:8000/health](http://localhost:8000/health)
- Version API: [http://localhost:8000/api/version](http://localhost:8000/api/version)

## Jenkins Configuration

A running Jenkins installation with Docker CLI and Docker engine access is required.

Create a Jenkins Pipeline project and configure Pipeline script from SCM using this GitHub repository, the main branch and Jenkinsfile as the script path.

Execute an initial successful build to establish a stable deployment.

## Automatic Rollback

The Jenkins pipeline provides a SIMULATE_FAILURE parameter that intentionally causes the newly deployed application to report an unhealthy status.

When a deployment fails its health checks, the deployment script attempts to remove the faulty container and restore the previous container.

## Innovation

DeployGuard enhances traditional CI/CD automation by incorporating application health validation and rule-based automated recovery.

## Limitations

- The application operates in a local development environment.
- Deployment may introduce brief service interruptions.
- Recovery requires an existing previous container.
- The rollback mechanism uses rule-based automation rather than machine learning.
- Docker socket access is intended for a trusted local demonstration environment.

## Future Enhancements

- Prometheus and Grafana monitoring.
- AI-powered anomaly detection.
- Cloud infrastructure deployment.
- Automated security scanning.
- Zero-downtime deployment strategies.

## AI Usage Disclosure

ChatGPT was used to assist with project planning, code development, troubleshooting, documentation and understanding DevOps concepts.

## Conclusion

DeployGuard demonstrates the integration of modern DevOps tools to automate software delivery, improve deployment reliability and support recovery from application failures.
