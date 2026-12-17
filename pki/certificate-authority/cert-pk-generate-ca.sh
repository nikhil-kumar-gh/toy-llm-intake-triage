#!/bin/bash

KEY_PREFIX="./keys"
CERT_PREFIX="./certs"
PK_PATH="$KEY_PREFIX/ca.key"
CERT_PATH="$CERT_PREFIX/ca.crt"

echo "[CERTIFICATE AUTHORITY] [BEGIN] Generating a private key to [$PK_PATH]"

# Generate a private key using the RSA algorithm
# -algorithm (RSA, RSA-PSS, EC, ED25519, ED448)
openssl genpkey \
    -algorithm RSA \
    -out "$PK_PATH"

# Owner read-only, no one can write it. Must regenerate it.
chmod 400 "$PK_PATH"

echo "[CERTIFICATE AUTHORITY] [END] Generated a private key to [$PK_PATH]"

# PKCS#10 certificate request and certificate generation
# Creates and processes certificate requests
# Can also create self-signed certificates for use as root CAs
# -x509 -> new certificate generation (implies -new)
# -new -> generates new certificate request
# -key -> specifies existing private key to use to sign the certificate
# -days -> for -x509, days from today to certify the certificate for
# -digest -> hashing algorithm to use to sign the certificate
#            $ openssl dgst --list
# -subj -> subject name for request
#          format: "/type0=value0/type1=value1"
#          /O=ecommerce-api -> organization (cosmetic)
#          /CN=ecommerce-api-ca -> commonName (semi-functional)

echo "[CERTIFICATE AUTHORITY] [BEGIN] Creating a CA certificate at [$CERT_PATH]"

openssl req \
  -x509 \
  -new \
  -key "$PK_PATH" \
  -days 365 \
  -sha256 \
  -subj "/O=llm-testing-org/CN=llm-testing-org-ca" \
  -out "$CERT_PATH"

# Owner can read-write, everyone else can only read
chmod 644 "$CERT_PATH"

echo "[CERTIFICATE AUTHORITY] [END] Created a CA certificate at [$CERT_PATH]"
