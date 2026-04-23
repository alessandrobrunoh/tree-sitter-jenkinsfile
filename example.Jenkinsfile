pipeline {
    agent any

    parameters {
        string(name: 'IMAGE_TAG_SRV', defaultValue: 'latest', description: 'Tag for the curricula-srv image')
        string(name: 'IMAGE_TAG_GUI', defaultValue: 'latest', description: 'Tag for the curricula-gui image')
    }

    environment {
        IMAGE_NAME_GUI = 'nexus.brainydevs.it/curricula-gui'
        IMAGE_NAME_SRV = 'nexus.brainydevs.it/curricula-srv'
        IMAGE_NAME_POSTGRES = 'docker.io/postgres'
        NEXUS_CREDENTIALS = 'brainy-nexus-credentials'
        NEXUS_REPO_URL = 'nexus.brainydevs.it'
        IMAGE_TAG_SRV = "${params.IMAGE_TAG_SRV}"
        IMAGE_TAG_GUI = "${params.IMAGE_TAG_GUI}"
        IMAGE_TAG_NGINX = 'latest'
        IMAGE_NAME_NGINX = 'docker.io/nginx'
        IMAGE_NAME_MAILHOG = 'docker.io/mailhog/mailhog'
        IMAGE_TAG_MAILHOG = 'latest'
        IMAGE_TAG_POSTGRES = 'latest'
        IMAGE_NAME_MINIO = 'quay.io/minio/minio'
        IMAGE_TAG_MINIO = 'latest'
        APP_DIR = '/opt/brainylabs/curricula'
        REMOTE_HOST = 'ygg-n01-vm05.brainydevs.it'
        JDBC_URL = 'jdbc:postgresql://localhost:5432/curricula'
        STORAGE_DIR = '/srv/shared_data_dev_01'
    }

    stages {
        stage('Prepare Files') {
            steps {
                withCredentials([
                    usernamePassword(credentialsId: 'curricula-dev-database-credentials', usernameVariable: 'DB_USER', passwordVariable: 'DB_PASS'),
                    string(credentialsId: 'curricula-dev-google-api-key', variable: 'GOOGLE_API_KEY')
                ]) {
                    sh """
                        envsubst < curricula/dev/curricula-srv.env.template > curricula-srv.env
                        envsubst < curricula/dev/curricula-srv.container.template > curricula-srv.container
                        envsubst < curricula/dev/curricula-gui.container.template > curricula-gui.container
                        envsubst < curricula/dev/curricula-nginx.container.template > curricula-nginx.container
                        envsubst < curricula/dev/curricula-mailhog.container.template > curricula-mailhog.container
                        envsubst < curricula/dev/curricula-minio.container.template > curricula-minio.container
                        envsubst < curricula/dev/curricula.pod.template > curricula.pod
                        envsubst < curricula/dev/curricula-postgres.env.template > curricula-postgres.env
                        envsubst < curricula/dev/curricula-postgres.container.template > curricula-postgres.container
                    """
                }
            }
        }

        stage('Prepare Remote Directory') {
            steps {
                sshagent(credentials: ['ci-service-user']) {
                    sh """
                        ssh -o StrictHostKeyChecking=no ci@${REMOTE_HOST} '
                            sudo mkdir -p ${APP_DIR}/templates
                        '
                    """
                }
            }
        }

        stage('Copy Files to Remote Directory') {
            steps {
                sshagent(credentials: ['ci-service-user']) {
                    sh """
                        scp -o StrictHostKeyChecking=no curricula-srv.env ci@${REMOTE_HOST}:/tmp/
                        scp -o StrictHostKeyChecking=no curricula-srv.container ci@${REMOTE_HOST}:/tmp/
                        scp -o StrictHostKeyChecking=no curricula-gui.container ci@${REMOTE_HOST}:/tmp/
                        scp -o StrictHostKeyChecking=no curricula-nginx.container ci@${REMOTE_HOST}:/tmp/
                        scp -o StrictHostKeyChecking=no curricula-mailhog.container ci@${REMOTE_HOST}:/tmp/
                        scp -o StrictHostKeyChecking=no curricula-minio.container ci@${REMOTE_HOST}:/tmp/
                        scp -o StrictHostKeyChecking=no curricula-postgres.env ci@${REMOTE_HOST}:/tmp/
                        scp -o StrictHostKeyChecking=no curricula-postgres.container ci@${REMOTE_HOST}:/tmp/
                        scp -o StrictHostKeyChecking=no curricula.pod ci@${REMOTE_HOST}:/tmp/
                        scp -o StrictHostKeyChecking=no -r curricula/dev/templates ci@${REMOTE_HOST}:/tmp/
                        ssh ci@${REMOTE_HOST} '
                            sudo mv /tmp/curricula-srv.env ${APP_DIR}/curricula-srv.env
                            sudo mv /tmp/curricula-srv.container ${APP_DIR}/curricula-srv.container
                            sudo mv /tmp/curricula-gui.container ${APP_DIR}/curricula-gui.container
                            sudo mv /tmp/curricula-nginx.container ${APP_DIR}/curricula-nginx.container
                            sudo mv /tmp/curricula-mailhog.container ${APP_DIR}/curricula-mailhog.container
                            sudo mv /tmp/curricula-minio.container ${APP_DIR}/curricula-minio.container
                            sudo mv /tmp/curricula-postgres.env ${APP_DIR}/curricula-postgres.env
                            sudo mv /tmp/curricula-postgres.container ${APP_DIR}/curricula-postgres.container
                            sudo mv /tmp/curricula.pod ${APP_DIR}/curricula.pod
                            sudo mv /tmp/templates/* ${APP_DIR}/templates/
                            sudo chown root:root -R ${APP_DIR}
                            sudo chmod 600 ${APP_DIR}/*
                            sudo chmod 755 ${APP_DIR}/templates
                            sudo chmod 600 ${APP_DIR}/templates/*
                        '
                    """
                }
            }
        }

        stage('Check for Symlinks') {
            steps {
                sshagent(credentials: ['ci-service-user']) {
                    sh """
                        ssh ci@${REMOTE_HOST} '
                            sudo mkdir -p /etc/containers/systemd
                            sudo ln -sf ${APP_DIR}/curricula-srv.container /etc/containers/systemd/curricula-srv.container
                            sudo ln -sf ${APP_DIR}/curricula-gui.container /etc/containers/systemd/curricula-gui.container
                            sudo ln -sf ${APP_DIR}/curricula-nginx.container /etc/containers/systemd/curricula-nginx.container
                            sudo ln -sf ${APP_DIR}/curricula-mailhog.container /etc/containers/systemd/curricula-mailhog.container
                            sudo ln -sf ${APP_DIR}/curricula-minio.container /etc/containers/systemd/curricula-minio.container
                            sudo ln -sf ${APP_DIR}/curricula-postgres.container /etc/containers/systemd/curricula-postgres.container
                            sudo ln -sf ${APP_DIR}/curricula.pod /etc/containers/systemd/curricula.pod
                        '
                    """
                }
            }
        }

        stage('Reload Daemon Files') {
            steps {
                sshagent(credentials: ['ci-service-user']) {
                    sh """
                        ssh ci@${REMOTE_HOST} '
                            sudo systemctl daemon-reload
                        '
                    """
                }
            }
        }

        stage('Pull Containers') {
            steps {
                withCredentials([usernamePassword(credentialsId: "${NEXUS_CREDENTIALS}", usernameVariable: 'NEXUS_USER', passwordVariable: 'NEXUS_PASS')]) {
                    sshagent(credentials: ['ci-service-user']) {
                        sh """
                            ssh ci@${REMOTE_HOST} '
                                echo "$NEXUS_PASS" | sudo podman login ${NEXUS_REPO_URL} -u "$NEXUS_USER" --password-stdin
                                sudo podman pull ${IMAGE_NAME_SRV}:${IMAGE_TAG_SRV}
                                sudo podman pull ${IMAGE_NAME_GUI}:${IMAGE_TAG_GUI}
                                sudo podman pull ${IMAGE_NAME_MAILHOG}:${IMAGE_TAG_MAILHOG}
                                sudo podman pull ${IMAGE_NAME_MINIO}:${IMAGE_TAG_MINIO}
                                sudo podman pull ${IMAGE_NAME_POSTGRES}:${IMAGE_TAG_POSTGRES}
                                sudo podman logout ${NEXUS_REPO_URL}
                            '
                        """
                    }
                }
            }
        }

        stage('Restart Service') {
            steps {
                sshagent(credentials: ['ci-service-user']) {
                    sh """
                        ssh ci@${REMOTE_HOST} '
                            sudo systemctl restart curricula-pod.service
                        '
                    """
                }
            }
        }
    }
}
