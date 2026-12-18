# Shared by backup.sh and restore.sh: find the stack's containers.
#
# Uses the container engine directly rather than `podman compose exec`: podman-compose
# 1.0.x echoes the full command (secrets included) onto stdout, which would end up in
# the backup, and re-reads .env for the container's environment.
ENGINE=${ENGINE:-podman}
# Compose names the project after the folder holding docker-compose.yml unless told otherwise.
PROJECT=${COMPOSE_PROJECT_NAME:-$(basename "$PWD" | tr '[:upper:]' '[:lower:]')}

container() {
  id=$($ENGINE ps -q --filter "label=com.docker.compose.project=$PROJECT" --filter "label=com.docker.compose.service=$1")
  [ -n "$id" ] || { echo "No running $1 container for compose project \"$PROJECT\" (set COMPOSE_PROJECT_NAME?)" >&2; exit 1; }
  echo "$id"
}
