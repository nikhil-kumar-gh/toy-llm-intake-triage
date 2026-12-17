#!/bin/bash

docker exec -it lang-graph-ts-ollama-1 bash -c '
LOG_FILE="/benchmark/ollama_metrics.log"
INTERVAL=1
while true; do
  echo "=== $(date "+%Y-%m-%d %H:%M:%S") ===" >> "$LOG_FILE"
  ollama ps >> "$LOG_FILE"
  echo "" >> "$LOG_FILE"
  sleep "$INTERVAL"
done'
