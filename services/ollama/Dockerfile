# https://hub.docker.com/layers/ollama/ollama/0.40.20/images/sha256-3c6df8382d646040d929f4cf11538e67e6e53f31f0a1cdfdf1c4dcbaa2b7aaf8
FROM ollama/ollama:0.40.20@sha256:3c6df8382d646040d929f4cf11538e67e6e53f31f0a1cdfdf1c4dcbaa2b7aaf8 AS ollama-full

FROM ollama-full AS ollama-stripped
RUN rm -rf \
    /usr/lib/ollama/cuda_v* \
    /usr/lib/ollama/mlx_cuda* \
    /usr/lib/ollama/rocm* \
    /usr/lib/ollama/cuda_jetpack*

# https://hub.docker.com/layers/library/debian/trixie-slim/images/sha256-ab3b3c8c5159eebfca4376430132d53c4d425f869c765ecbe47177a030da575d
FROM debian:trixie-slim@sha256:ab3b3c8c5159eebfca4376430132d53c4d425f869c765ecbe47177a030da575d

# Minimal runtime deps for Vulkan
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    libvulkan1 \
    mesa-vulkan-drivers \
    && rm -rf /var/lib/apt/lists/*

# Copy the Ollama binary
COPY --from=ollama-stripped /usr/bin/ollama /usr/bin/ollama
COPY --from=ollama-stripped /usr/lib/ollama /usr/lib/ollama

EXPOSE 11434
ENTRYPOINT ["ollama"]
CMD ["serve"]
