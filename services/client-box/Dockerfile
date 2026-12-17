FROM dhi.io/node:26-debian-dev@sha256:c0b8b83b08654bad93a1cc97124ed2eca1bce5b9efd53f7101cc4ae12bc68545

RUN apt-get update && apt-get install -y --no-install-recommends \
    wget curl ca-certificates gnupg \
    git \
    zip unzip gzip \
    ripgrep fzf jq \
    bash \
    && rm -rf /var/lib/apt/lists/* \
    && apt-get purge -y apt dpkg 2>/dev/null || true

# This is needed to do basic things. Binary cache was never created on a docker hardened image.
RUN ldconfig

# https://github.com/pnpm/pnpm/pkgs/container/pnpm/versions

COPY --from=ghcr.io/pnpm/pnpm:12.16.0@sha256:2f0991afb39c4f0346c08a9473cf6fc1f7c3d3057679cdcef622db29a5617675 /opt/pnpm /opt/pnpm
RUN mkdir -p /usr/local/bin && \
    for bin in pnpm pn pnpx pnx; do ln -s "/opt/pnpm/$bin" "/usr/local/bin/$bin"; done

ENV SHELL=/bin/bash

# ─── Workspace ────────────────────────────────────────────────────────────────
WORKDIR /workspace

CMD ["sleep", "infinity"]
