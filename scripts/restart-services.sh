#!/bin/bash
# Restart backend and frontend using remote scripts over verified SSH.
set -euo pipefail

: "${SERVER_HOME?Environment variable SERVER_HOME is required}"
: "${FRONTEND_HOME?Environment variable FRONTEND_HOME is required}"
: "${SERVER_SCRIPT?Environment variable SERVER_SCRIPT is required}"
: "${FRONTEND_SCRIPT?Environment variable FRONTEND_SCRIPT is required}"
: "${SSH_USER?Environment variable SSH_USER is required}"
: "${SSH_PRIVATE_KEY?Environment variable SSH_PRIVATE_KEY is required}"
: "${SSH_HOST?Environment variable SSH_HOST is required}"
: "${SSH_KNOWN_HOSTS?Environment variable SSH_KNOWN_HOSTS is required}"

ATTEMPT="${ATTEMPT:-1}"
key_file=$(mktemp)
known_hosts_file=$(mktemp)
trap 'rm -f "$key_file" "$known_hosts_file"' EXIT
printf '%s\n' "$SSH_PRIVATE_KEY" > "$key_file"
printf '%s\n' "$SSH_KNOWN_HOSTS" > "$known_hosts_file"
chmod 600 "$key_file" "$known_hosts_file"

ssh -i "$key_file"   -o IdentitiesOnly=yes   -o StrictHostKeyChecking=yes   -o UserKnownHostsFile="$known_hosts_file"   "$SSH_USER@$SSH_HOST" <<ENDSSH
set -e
(
  if ! flock -n 9; then
    echo "Another restart is in progress."
    exit 75
  fi
  cd "$SERVER_HOME"
  ./"$SERVER_SCRIPT"
  cd "$FRONTEND_HOME"
  ./"$FRONTEND_SCRIPT"
) 9>/tmp/restart-services.lock
ENDSSH
