pipeline {
    agent any

    options {
        disableConcurrentBuilds()
        skipDefaultCheckout(true)
    }

    triggers {
        pollSCM('H/2 * * * *')
    }

    parameters {
        booleanParam(
            name: 'SIMULATE_FAILURE',
            defaultValue: false,
            description: 'Simulate an unhealthy deployment'
        )
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build Docker Image') {
            steps {
                sh 'docker build -t deployguard:${BUILD_NUMBER} .'
            }
        }

        stage('Automated Testing') {
            steps {
                sh '''
                    docker run --rm deployguard:${BUILD_NUMBER} \
                        python -m pytest -v
                '''
            }
        }

        stage('Deploy and Verify') {
            steps {
                sh '''
                    sh scripts/deploy.sh \
                        deployguard:${BUILD_NUMBER} \
                        "${SIMULATE_FAILURE:-false}"
                '''
            }
        }
    }

    post {
        success {
            echo 'Deployment successful!'
        }

        failure {
            echo 'Pipeline failed. Check deployment and rollback logs.'
        }

        always {
            echo 'DeployGuard pipeline execution completed.'
        }
    }
}