
pipeline {
    agent any

    environment {
        APP_IMAGE = 'student-management:latest'
        SONAR_HOST_URL = 'http://host.docker.internal:9000'
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Validate and Test') {
            steps {
                bat '''
                    "C:\\Users\\Ganesha\\AppData\\Local\\Programs\\Python\\Python314\\python.exe" -m unittest discover -s tests -p "check_site.py" -v
                    if not exist index.html exit /b 1
                    if not exist style.css exit /b 1
                    if not exist app.js exit /b 1

                    echo Application files validated successfully.
                '''
            }
        }

        stage('SonarQube Analysis') {
            steps {
                withCredentials([
                    string(
                        credentialsId: 'sonar-token',
                        variable: 'SONAR_TOKEN'
                    )
                ]) {
                    bat '''
                        docker run --rm ^
                          --add-host=host.docker.internal:host-gateway ^
                          -e SONAR_HOST_URL=%SONAR_HOST_URL% ^
                          -e SONAR_TOKEN=%SONAR_TOKEN% ^
                          -v "%WORKSPACE%:/usr/src" ^
                          sonarsource/sonar-scanner-cli:latest ^
                          -Dsonar.projectBaseDir=/usr/src ^
                          -Dsonar.host.url=%SONAR_HOST_URL% ^
                          -Dsonar.token=%SONAR_TOKEN%
                    '''
                }
            }
        }

        stage('Trivy Source Scan') {
            steps {
                bat '''
                    docker run --rm ^
                      -v "%WORKSPACE%:/src" ^
                      aquasec/trivy:latest ^
                      fs --exit-code 1 --severity HIGH,CRITICAL ^
                      --ignore-unfixed /src
                '''
            }
        }

        stage('Build Docker Image') {
            steps {
                bat '''
                    docker build -t %APP_IMAGE% .
                '''
            }
        }

        stage('Trivy Image Scan') {
            steps {
                bat '''
                    docker save -o "%WORKSPACE%\\student-management-image.tar" %APP_IMAGE%

                    docker run --rm ^
                      -v "%WORKSPACE%:/work" ^
                      aquasec/trivy:latest ^
                      image --input /work/student-management-image.tar ^
                      --exit-code 1 ^
                      --severity HIGH,CRITICAL ^
                      --ignore-unfixed
                '''
            }
        }

        stage('Deploy') {
            when {
                branch 'main'
            }

            steps {
                bat '''
                    docker compose up -d --no-build app

                    for /L %%i in (1,1,20) do (
                        curl.exe --fail --silent http://localhost:8081/ >NUL

                        if not errorlevel 1 (
                            echo Deployment health check passed.
                            exit /b 0
                        )

                        timeout /t 3 /nobreak >NUL
                    )

                    echo Deployment health check failed.
                    exit /b 1
                '''
            }
        }
    }

    post {
        success {
            echo 'Pipeline completed successfully.'
        }

        failure {
            echo 'Pipeline failed. Review stage logs before deployment.'
        }
    }
}
