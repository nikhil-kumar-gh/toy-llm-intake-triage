#!/bin/bash

OUT="./docker-stats-$(date +%Y%m%d_%H%M%S).csv"
echo "timestamp,container,cpu,mem_usage,mem_pct,net_io" > "$OUT"

while true; do
  ts=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
  docker stats lang-graph-ts-ollama-1 --no-stream \
    --format '{{.Name}},{{.CPUPerc}},{{.MemUsage}},{{.MemPerc}},{{.NetIO}}' \
    | while IFS=, read -r name cpu mem mempct net; do
        [ -n "$name" ] && echo "${ts},${name},${cpu},${mem},${mempct},${net}"
      done >> "$OUT"
  sleep 1
done   
