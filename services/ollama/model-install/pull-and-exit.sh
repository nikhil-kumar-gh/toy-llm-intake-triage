#!/bin/sh

set -e

ollama serve > /dev/null 2>&1 &
SERVER_PID=$!

# In order to pull images, the server needs to be active
# https://github.com/ollama/ollama/issues/11666
# Wiating until server is ready.
for i in $(seq 1 30); do
  # curl -s http://localhost:11434/api/version > /dev/null 2>&1 && break
    ollama list > /dev/null 2>&1 && break
    echo "Waiting for server to be active... Iteration $i"
    sleep 1
done

while IFS="" read -r line || [ -n "$line" ]
do
    echo "Pulling $line..."
    ollama pull "$line"
    echo "Pulled $line!"
done < /model-install/models.txt

kill $SERVER_PID
echo "Done"