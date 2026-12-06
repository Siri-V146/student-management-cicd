pipeline {
  agent any
  environment {
    APP_IMAGE = 'student-management:latest'
    SONAR_HOST_URL = 'http://host.docker.internal:9000'
  }
  stages {
    stage('Checkout') {
      steps { checkout scm }
    }
    stage('Validate and Test') {
      steps {
        sh '''
          python3 -m unittest discover -s tests -v
          test -s index.html
          test -s style.css
          test -s app.js
        '''
      }
    }
    stage('SonarQube Analysis') {
      steps {
        withCredentials([string(credentialsId: 'sonar-token', variable: 'SONAR_TOKEN')]) {
          sh '''
            docker run --rm --add-host=host.docker.internal:host-gateway               -e SONAR_HOST_URL="$SONAR_HOST_URL" -e SONAR_TOKEN="$SONAR_TOKEN"               -v "$WORKSPACE:/usr/src" sonarsource/sonar-scanner-cli:latest               -Dsonar.projectBaseDir=/usr/src -Dsonar.host.url="$SONAR_HOST_URL"               -Dsonar.token="$SONAR_TOKEN"
          '''
        }
      }
    }
    stage('Trivy Source Scan') {
      steps {
        sh '''
          docker run --rm -v "$WORKSPACE:/src" aquasec/trivy:latest             fs --exit-code 1 --severity HIGH,CRITICAL --ignore-unfixed /src
        '''
      }
    }
    stage('Build Docker Image') {
      steps { sh 'docker build -t "$APP_IMAGE" .' }
    }
    stage('Trivy Image Scan') {
      steps {
        sh '''
          docker run --rm -v /var/run/docker.sock:/var/run/docker.sock             aquasec/trivy:latest image --exit-code 1 --severity HIGH,CRITICAL             --ignore-unfixed "$APP_IMAGE"
        '''
      }
    }
    stage('Deploy') {
      when { branch 'main' }
      steps {
        sh '''
          docker compose up -d --no-build app
          for attempt in $(seq 1 20); do
            if curl --fail --silent http://localhost:8080/ >/dev/null; then
              echo "Deployment health check passed"
              exit 0
            fi
            sleep 3
          done
          echo "Deployment health check failed"
          exit 1
        '''
      }
    }
  }
  post {
    success { echo 'Pipeline completed successfully.' }
    failure { echo 'Pipeline failed. Review stage logs before deployment.' }
  }
}
