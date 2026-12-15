FROM mcr.microsoft.com/devcontainers/javascript-node:5-24-bookworm
USER root
RUN apt-get update && apt-get install -y --no-install-recommends curl git jq ca-certificates && rm -rf /var/lib/apt/lists/*
USER node
ENV PATH="/home/node/.local/bin:${PATH}" DISABLE_AUTOUPDATER=1
ARG CLAUDE_VERSION=2.1.339
RUN curl -fsSL --retry 3 https://claude.ai/install.sh -o /tmp/install-claude.sh \
    && (bash /tmp/install-claude.sh "$CLAUDE_VERSION" || bash /tmp/install-claude.sh "$CLAUDE_VERSION") \
    && rm /tmp/install-claude.sh \
    && test "$(claude --version | cut -d' ' -f1)" = "$CLAUDE_VERSION"
