## Overview

_Disclaimer: This repository is for education and experimental purposes only. Code and content is NOT ready for production usage, and may contain dated software, omissions, and errors. Maintenance is best-effort. Use at your own risk. Please consult specialists prior to using in real environments. Views are my own and do not represent my employer._

This repository contains a toy project making use of the Typescript LangChain SDK and the Ollama server to run an LLM-based application locally.

There are two portions:

1. Rough latency benchmarking ([code root](./lang-graph-experiment/src/benchmark/))
2. The application itself ([code root](./lang-graph-experiment/src/app/))

## Structure

- [./docker-compose.yaml](./docker-compose.yaml) - Main compose file for all services. Start here.
- [./services](./services/) - One directory for each Docker service defined in [./docker-compose.yaml](./docker-compose.yaml).
- [./lang-graph-experiment](./lang-graph-experiment/) - Ignore the name. This is the main source code for both the benchmarking and application code in Typescript.
  - [/src/benchmark](./lang-graph-experiment/src/benchmark/) - benchmark typescript code
  - [/src/app](./lang-graph-experiment/src/app/) - application typescript code
- [./pki](./pki/) - Public Key Infrastructure (pki) setup scripts and files to be used for LOCAL TESTING ONLY.
- [./benchmark](./benchmark/) - Benchmarking related scripts and artifacts
- [./.devcontainer](.devcontainer/) - This project makes use of dev containers, and this directory contains such configuration. NOTE: there are VSCode specific settings here; omit these if not necessary.

### Service Configuration

```text
                      ┌──────────────────────────┐
                      │         INTERNET         │
                      └───────┬──────────┬───────┘
                              │          │
   ═══════════════════════════╧══════════╧═══════════════
    NETWORK: client  (bridge, external access)
   ═════════════╤══════════════════════╤════════════════
                │                      │
                │ (default gw,         │ (pulls models)
                │  gw_priority: 1)     │
        ┌───────┴────────┐     ┌───────┴──────────┐
        │   client-box   │     │  ollama-install  │
        │  (profile:dev) │     │  (runs once,     │
        │  /workspace    │     │   then exits)    │
        │  CA cert path  │     │  builds image    │
        └───────┬────────┘     │  "ollama-server" │
                │              └───────┬──────────┘
                │                      │
                │                      ▼
                │              ╔═══════════════╗
                │              ║  ollama-disk  ║  (named volume,
                │              ║   (volume)    ║   model weights)
                │              ╚═══════╤═══════╝
                │                      │
   ═════════════╧═══════               │ mounted /root/.ollama
    NETWORK: edge                      │
    (internal, no internet)            │
   ═════════════╤═══════               │
                │ HTTPS :443           │
                ▼                      │
        ┌────────────────┐             │
        │     proxy      │             │
        │  nginx (TLS    │             │
        │  termination)  │             │
        │  healthcheck   │             │
        │  :8080/health  │             │
        └───────┬────────┘             │
                │                      │
   ═════════════╧══════════════════════╧════════════════
    NETWORK: backend  (internal, no internet)
   ═════════════╤════════════════════════════════════════
                │ HTTP :11434
                ▼
        ┌────────────────┐
        │     ollama     │
        │  Vulkan iGPU   │
        │  /dev/dri      │
        │  OLLAMA_NO_    │
        │  CLOUD=1       │
        └────────────────┘

  Startup order (depends_on):
  ollama-install ──(completed)──▶ ollama ──(healthy)──▶ proxy
```

This topology helps keep services isolated from the public internet as much as possible, and avoids unncessary port forwarding:

- `ollama` is the Ollama server. It's on its own internal backend network with no route to the internet.
- `proxy` is an Nginx proxy. It terminates TLS using a self signed certificate and key.
- `client-box` is able to hit the proxy endpoint at `https://proxy:443`. It has routes to the public internet, as it acts as a developer box (ex. npm registry hits). It is also for downloading models using `ollama pull`.
- `ollama-install` is a one-shot container that pulls model weights into the shared `ollama-disk` volume.

TCP over TLS (HTTPS) is used to communicate with the proxy. Certain routes are DENIED on the Ollama server. There is **no authentication or advanced authorization enabled at all**.

## Setup

### Prerequisites

Docker is the only main dependency.

There are also many `bash` shell scripts that execute host-side for benchmarking purposes; these have been tested on Debian 13 Linux. They **probably** work on MacOS, but no formal test has been performed.

### Create TLS Certificates for the Load Balancer

```bash
cd ./pki
./setup.sh
```

[`./pki/setup.sh`](./pki/setup.sh) runs the following scripts:

1. [`./pki/certificate-authority/cert-pk-generate-ca.sh`](./pki/certificate-authority/cert-pk-generate-ca.sh)
   - Create a private key for a local certificate authority (CA)
   - (As the CA) Generate a new self-signed certificate using the private key
2. [`./pki/proxy/cert-pk-generate-proxy.sh`](./pki/proxy/cert-pk-generate-proxy.sh)
   - Create a private key for the load balancer (LB)
   - (As the LB) Create a Certificate Signing Request (CSR) to the CA.
   - (As the CA) Approve the CSR. Generate a certificate using the CSR.

**DO NOT do this for any usecase other than toy projects. Private keys are secrets, and should be stored using a vetted secrets manager (ex. HashiCorp Vault, AWS Secrets Manager).** `.gitignore` files have been created to avoid committing using version control.

## Start and Stop

This runs the load balancer, api server, and database.

```bash
# We specify 'proxy' to avoid starting the 'client-box' service.
docker compose up --build --wait -d proxy && echo "Stack is ready."
```

This stops all of the services, excluding the `client-box`.

```bash
docker compose down
# To completely remove volumes
docker compose down -v
```

## Running the Application

Each subdirectory of [./lang-graph-experiment/src/app](./lang-graph-experiment/src/app/) is for one version of the application code. This is meant to highlight incremental changes over time while also being able to run previous iterations with minimal complexity.

The main [index.ts](./lang-graph-experiment/src/app/index.ts) routes to the correct verion supplied in the command line arguments.

```bash
cd ./lang-graph-experiment
pnpm run build
# To run v0
pnpm run dev v0
# To run v1
pnpm run dev v1
# To run v6
pnpm run dev v6
```

### Version Summary

| Version                                           | Changes from Previous Version                                                                                                                                                                                                                                                                                                       | Results and Analysis                                                                                                                                                                                                                                                            |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [v0](./lang-graph-experiment/src/app/v0/index.ts) | N/A                                                                                                                                                                                                                                                                                                                                 | [README.md](./lang-graph-experiment/src/app/v0/RESULTS.md) - Model making up plausible explanations with no system context. Tool call output serialization failures.                                                                                                            |
| [v1](./lang-graph-experiment/src/app/v1/index.ts) | Better prompting to reduce speculation. Structured output modifications to reduce likelihood of serialization failures.                                                                                                                                                                                                             | [README.md](./lang-graph-experiment/src/app/v1/RESULTS.md) - Tool Call input schema violations.                                                                                                                                                                                 |
| [v2](./lang-graph-experiment/src/app/v2/index.ts) | Improved tool descriptions about inputs and ouptuts. Ignoring extra inputs.                                                                                                                                                                                                                                                         | [README.md](./lang-graph-experiment/src/app/v2/RESULTS.md) - Hallucinated identifiers being passed to tools.                                                                                                                                                                    |
| [v3](./lang-graph-experiment/src/app/v3/index.ts) | Tool calls lookup whether an identifier exists in the database or not (`404_NOT_FOUND`).                                                                                                                                                                                                                                            | [README.md](./lang-graph-experiment/src/app/v3/RESULTS.md) - Hallucinated inputs persist. LLM is unable to distinguish cases of true 404 not found vs LLM hallucinated inputs.                                                                                                  |
| [v4](./lang-graph-experiment/src/app/v4/index.ts) | Maintain a cache of valid identifiers in the harness based on prior tool calls; feedback mechanism to the LLM. Distinguish between `404_NOT_FOUND` and (new) `400_HALLUCINATED_INPUT`                                                                                                                                               | [README.md](./lang-graph-experiment/src/app/v4/RESULTS.md) - Other identifiers still being misinterpreted as other identifiers (ie. intakeId confused with an orderId). Some redundant tool calling. Excessive prose in LLM output during final turn + intermediate iterations. |
| [v5](./lang-graph-experiment/src/app/v5/index.ts) | Distinguished all types of identifiers from each other. Updatd descriptions in tools with circumstances to NOT call certain tools. Adjusted prompt to reduce `AIMessage.content` verbosity. Replaced `AIMessage.content` with " " in subsequent iterations to reduce token output. Used Zod schema to further confine output shape. | [README.md](./lang-graph-experiment/src/app/v5/RESULTS.md) - made up tool names, tool calls for entities which we have already have in-memory in the harness.                                                                                                                   |
| [v6](./lang-graph-experiment/src/app/v6/index.ts) | Added allback code for incorrect tool names. Introduced an object-cache in harness to hopefully avoid duplicate code lookups : `200_ALREADY_REQUESTED`. Set max iterations and token output counts for latency and cost contro.                                                                                                     | [README.md](./lang-graph-experiment/src/app/v6/RESULTS.md) - still some input hallucination, desired tool calling chain was not exhibited. But reached a limit on my desire to iterate on this.                                                                                 |

## (Highly Informal) Inference Performance Measurement

### 1. System Measurements

**Docker Container**

```bash
./benchmark/docker-stats.sh
```

Press CTRL+C to stop metric collection.

**Ollama Server**

Run a script on the host OS to collect logs.

```bash
./benchmark/ollama-ps.sh
```

```bash
docker exec -it lang-graph-ts-ollama-1 bash -c '
LOG_FILE="/benchmark/ollama_metrics.log"
INTERVAL=1
while true; do
  echo "=== $(date "+%Y-%m-%d %H:%M:%S") ===" >> "$LOG_FILE"
  ollama ps >> "$LOG_FILE"
  echo "" >> "$LOG_FILE"
  sleep "$INTERVAL"
done'
```

Then view the logs on the host (bind-mounted):

```bash
cat ./benchmark/ollama_metrics.log
```

**(if present) AMD GPU**

```bash
radeontop -d ./benchmark/gpu-stats.csv -i 2
```

| Field  | Block           | What it tells you                                                    |
| ------ | --------------- | -------------------------------------------------------------------- |
| `gpu`  | Overall         | Aggregate GPU utilization                                            |
| `ee`   | Engine          | Compute engine (shader dispatch)                                     |
| `vgt`  | Vertex/Geometry | Vertex processing                                                    |
| `ta`   | Texture         | Texture units                                                        |
| `sx`   | Shader ALU      | Compute (this is what Ollama's Vulkan shaders hit)                   |
| `sh`   | Shader          | Shader (some gens split ALU from this)                               |
| `spi`  | Shader Pipe     | Shader pipe utilization                                              |
| `sc`   | Shader Cache    | Shader cache                                                         |
| `pa`   | Pixel           | Pixel/fragment                                                       |
| `db`   | Depth/Stencil   | Depth buffer                                                         |
| `cb`   | Color Buffer    | Color buffer                                                         |
| `vram` | VRAM            | **This is your system RAM** (APU has no discrete VRAM) — % used + MB |
| `gtt`  | GTT             | GTT-mapped system memory                                             |
| `mclk` | Memory Clock    | % of max + actual GHz                                                |
| `sclk` | Shader Clock    | % of max + actual GHz                                                |

### 2. Running the Tests

Assuming you've already ran `docker compose up --build -d --wait proxy`, restart the `ollama` container to clear the KV cache.

```bash
docker compose down
docker compose up -d ollama
```

Then inside the `client-box` container, run the following:

```bash
cd ./lang-graph-experiment
pnpm run build
pnpm run benchmark
```

A warm-up prompt should be sent, followed by 2 prompts that expect multiple tokens in the response.

```bash
oot@ee2e66192d30:/workspace/lang-graph-experiment# pnpm run build
$ tsc
root@ee2e66192d30:/workspace/lang-graph-experiment# pnpm run benchmark
$ node dist/benchmark/index.js
=====================================================================================
Starting Warming
[
  HumanMessage {
    "content": "What is the positive square root of 25? Give me just the answer, and no explanations.",
    "additional_kwargs": {},
    "response_metadata": {}
  }
]
=================================
STATS:
InputTokens (TOTAL): 33
InputTokens (CACHED): 0
InputTokens (UN-CACHED): 33
OutputTokens: 2
Generation (decode) [tokens/sec]: 13.542886937208404
Prefill Speed [tokens/sec]: 40.147792540540145
Total Latency (milliseconds/seconds): 10613.772056 ms / 10.613772056 sec
Load Latency (milliseconds/seconds): 9638.240386 ms / 9.638240386 sec
Processing Latency (uncached) (milliseconds): 821.963 ms / 0.821963 sec
Generation Latency (milliseconds): 147.679 ms / 0.147679 sec
=================================
5
=====================================================================================
Starting Benchmark
[
  HumanMessage {
    "content": "Recite the preamble to the US Constitution. Do nothing else.",
    "additional_kwargs": {},
    "response_metadata": {}
  },
  HumanMessage {
    "content": "The beginning should start 'We, the People of the United States'. The end should finish with 'this Constitution for the United States of America'",
    "additional_kwargs": {},
    "response_metadata": {}
  }
]
=================================
STATS:
InputTokens (TOTAL): 59
InputTokens (CACHED): 0
InputTokens (UN-CACHED): 59
OutputTokens: 67
Generation (decode) [tokens/sec]: 7.887975675837636
Prefill Speed [tokens/sec]: 85.6519858195153
Total Latency (milliseconds/seconds): 9227.473213 ms / 9.227473213 sec
Load Latency (milliseconds/seconds): 2.541212 ms / 0.002541212 sec
Processing Latency (uncached) (milliseconds): 688.834 ms / 0.688834 sec
Generation Latency (milliseconds): 8493.941 ms / 8.493941 sec
=================================
"We, the People of the United States, in Order to form a more perfect Union, establish Justice, insure domestic Tranquility, provide for the common defence, promote the general Welfare, and secure the Blessings of Liberty to ourselves and our Posterity, do ordain and establish this Constitution for the United States of America."
=================================
STATS:
InputTokens (TOTAL): 58
InputTokens (CACHED): 0
InputTokens (UN-CACHED): 58
OutputTokens: 67
Generation (decode) [tokens/sec]: 7.786292986583753
Prefill Speed [tokens/sec]: 93.96745161891337
Total Latency (milliseconds/seconds): 9288.05463 ms / 9.28805463 sec
Load Latency (milliseconds/seconds): 3.293382 ms / 0.003293382 sec
Processing Latency (uncached) (milliseconds): 617.235 ms / 0.617235 sec
Generation Latency (milliseconds): 8604.865 ms / 8.604865 sec
=================================
I pledge allegiance to the flag of the United States of America: that I will support and defend it against all enemies, both foreign and domestic; that I will faithfully obey its laws; and that I will dedicate my life to serving it. I do so as a citizen of the United States, with liberty and justice for all.
=====================================================================================
root@ee2e66192d30:/workspace/lang-graph-experiment#
```
