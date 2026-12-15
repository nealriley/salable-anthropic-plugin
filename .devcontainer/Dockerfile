FROM mcr.microsoft.com/devcontainers/javascript-node:5-24-bookworm
USER root
RUN apt-get update && apt-get install -y --no-install-recommends curl git jq ca-certificates && rm -rf /var/lib/apt/lists/*
USER node
