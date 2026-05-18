#!/usr/bin/env bash
set -e

# Usage: sudo bash prepare-remote.sh <deploy_user>
# Example: sudo bash prepare-remote.sh deploy

DEPLOY_USER=${1:-deploy}

echo "Preparando servidor para Docker e deploy..."

apt-get update
apt-get install -y apt-transport-https ca-certificates curl gnupg lsb-release

curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu \
  $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null

apt-get update
apt-get install -y docker-ce docker-ce-cli containerd.io

# Docker Compose plugin
apt-get install -y docker-compose-plugin

# Create deploy user if not exists
if ! id -u "$DEPLOY_USER" >/dev/null 2>&1; then
  echo "Criando usuário $DEPLOY_USER"
  adduser --disabled-password --gecos "" "$DEPLOY_USER"
fi

usermod -aG docker "$DEPLOY_USER"

mkdir -p /home/$DEPLOY_USER/app
chown -R $DEPLOY_USER:$DEPLOY_USER /home/$DEPLOY_USER/app

echo "Docker instalado e usuário $DEPLOY_USER criado."
echo "Execute como root: 'bash prepare-remote.sh deploy' e depois faça logout/login do usuário deploy para aplicar grupos.'"
