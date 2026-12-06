# Student Management System – CI/CD Demo

Frontend-only application using HTML, CSS, JavaScript and browser localStorage.
No backend, MySQL, Spring Boot or Maven. Do not enter real/sensitive student data.

## Run locally
```bash
python3 -m http.server 8000
```
Open http://localhost:8000.

## Run with Docker Compose
```bash
cp .env.example .env
# Edit .env and set a strong Grafana password
docker compose up -d --build
docker compose ps
```
Website: http://localhost:8080
Prometheus: http://localhost:9090
Grafana: http://localhost:3000 (username admin; password from .env)

In Grafana add a Prometheus data source URL `http://prometheus:9090`.
Useful PromQL queries: `probe_success`, `container_cpu_usage_seconds_total`,
`container_memory_working_set_bytes`.

Stop with `docker compose down`. Avoid `docker compose down -v` unless you intend to delete monitoring data.

## Tests
```bash
python3 -m unittest discover -s tests -v
```

## Jenkins prerequisites
The Jenkins agent needs Git, Python 3, Docker CLI with Docker daemon access, Docker Compose,
curl, and the Pipeline, Git and Credentials Binding plugins.
Create a Jenkins Secret text credential with ID `sonar-token`.
Connect a Pipeline/Multibranch Pipeline job to this GitHub repository.
The Deploy stage is restricted to branch `main`. For a local-only Jenkins, use SCM polling;
a GitHub webhook needs Jenkins to be reachable by GitHub.

## SonarQube
Run SonarQube Community Build separately and make it reachable at `http://host.docker.internal:9000`
from the scanner container. The scanner command uses Docker's host-gateway mapping for Linux.
Create a project token and save it in Jenkins Credentials as Secret text ID `sonar-token`.
Update `SONAR_HOST_URL` in Jenkinsfile if your server uses another address.
A strict quality gate can be added after analysis if required by your rubric.

## Monitoring
Prometheus scrapes Blackbox Exporter for website HTTP availability and cAdvisor for Docker
container CPU and memory metrics. Grafana displays these metrics. This is external availability
and container monitoring, not application-internal instrumentation.

## Important limitations
Trivy fails the pipeline for unfixed HIGH/CRITICAL findings; review scan output if it blocks.
The local Compose deployment is a production-like college demonstration, not hardened public production.
Do not expose Jenkins/SonarQube/Prometheus/Grafana publicly without authentication, TLS and firewall rules.
Browser localStorage is not a secure shared student database.
