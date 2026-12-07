#!/bin/sh

set -eu

IMAGE="$1"
SIMULATE_FAILURE="${2:-false}"

APP="deployguard-app"
BACKUP="deployguard-previous"

FAILURE=0
HAS_BACKUP=0

if [ "$SIMULATE_FAILURE" = "true" ]; then
    FAILURE=1
fi

check_health() {
    for attempt in $(seq 1 15); do

        if docker exec "$APP" python -c \
            "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/health', timeout=2)" \
            >/dev/null 2>&1; then

            echo "Health check passed."
            return 0
        fi

        echo "Health check attempt $attempt failed."
        sleep 2
    done

    return 1
}

echo "Preparing deployment: $IMAGE"

if docker container inspect "$BACKUP" >/dev/null 2>&1; then
    echo "Previous backup exists. Inspect it before deploying."
    exit 1
fi

if docker container inspect "$APP" >/dev/null 2>&1; then

    echo "Preserving previous application container."

    docker stop "$APP"
    docker rename "$APP" "$BACKUP"

    HAS_BACKUP=1
fi

echo "Deploying new application container."

if docker run -d \
    --name "$APP" \
    -p 127.0.0.1:8000:8000 \
    -e DEMO_FAILURE="$FAILURE" \
    "$IMAGE" && check_health; then

    echo "Deployment successful."

    if [ "$HAS_BACKUP" -eq 1 ]; then
        docker rm "$BACKUP"
    fi

    exit 0
fi

echo "Deployment failed."
echo "Initiating automatic rollback."

docker logs --tail 20 "$APP" || true
docker rm -f "$APP" || true

if [ "$HAS_BACKUP" -eq 1 ]; then

    docker rename "$BACKUP" "$APP"
    docker start "$APP"

    if check_health; then
        echo "ROLLBACK SUCCESSFUL."
        echo "Previous application restored."
    else
        echo "ROLLBACK FAILED. Manual investigation required."
    fi

else
    echo "No previous deployment available."
fi

exit 1