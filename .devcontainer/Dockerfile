FROM mcr.microsoft.com/devcontainers/javascript-node:5-24-bookworm
USER root
RUN apt-get update && apt-get install -y --no-install-recommends curl git jq tmux ca-certificates && rm -rf /var/lib/apt/lists/*
USER node
# Codespaces are disposable: each build takes the newest release and a running workspace stays on it.
ENV PATH="/home/node/.local/bin:${PATH}" DISABLE_AUTOUPDATER=1
ARG CLAUDE_CHANNEL=latest
RUN curl -fsSL --retry 3 https://claude.ai/install.sh -o /tmp/install-claude.sh \
    && (bash /tmp/install-claude.sh "$CLAUDE_CHANNEL" || bash /tmp/install-claude.sh "$CLAUDE_CHANNEL") \
    && rm /tmp/install-claude.sh \
    && claude --version
