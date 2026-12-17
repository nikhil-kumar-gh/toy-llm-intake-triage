#!/bin/bash

KEY_PREFIX="./keys"
CERT_PREFIX="./certs"
PK_PATH="$KEY_PREFIX/key.pem"
CSR_PATH="$CERT_PREFIX/csr.pem"
CERT_PATH="$CERT_PREFIX/cert.pem"

# Certificate Authority
CA_PREFIX="../certificate-authority"
CA_CERTS_PREFIX="$CA_PREFIX/certs"
CA_KEYS_PREFIX="$CA_PREFIX/keys"
CA_CERT_PATH="$CA_CERTS_PREFIX/ca.crt"
CA_PK_PATH="$CA_KEYS_PREFIX/ca.key"

# https://www.digicert.com/faq/public-trust-and-certificates/what-is-a-multi-domain-san-certificate

rm -f $PK_PATH
rm -f $CSR_PATH
rm -f $CERT_PATH

echo "[DATABASE] [BEGIN] Generating a private key to [$PK_PATH]"

# Create a new private key
openssl genpkey \
    -algorithm RSA \
    -out "$PK_PATH"

# Owner read-only, no one can write it. Must regenerate it.
chmod 400 "$PK_PATH"

echo "[DATABASE] [END] Generated a private key to [$PK_PATH]"

# Create a new Certificate Signing Request (CSR) to the Certificate Authority (CA)
# to apply for a ditigal identity certificate
# https://en.wikipedia.org/wiki/Certificate_signing_request
# Can be parsed with:
#    $ openssl asn1parse -in your_request.p10 -inform PEM -i
# NOTE: apparently commonName is no longer used? https://www.whoisxmlapi.com/blog/ssl-subject-alternative-names
#   -subj "/O=ecommerce-co/CN=ecommerce-co.local" \
#   -subj "/O=ecommerce-co" \

echo "[DATABASE] [BEGIN] Generating a Certificate Signing Request to Certificate Authority to [$CSR_PATH]"

openssl req \
    -new \
    -key "$PK_PATH" \
    -subj "/O=llm-testing-org" \
    -addext "subjectAltName=DNS:ollama.local,DNS:proxy,IP:127.0.0.1" \
    -out "$CSR_PATH"

# Owner can read-write, everyone else can only read
chmod 644 "$CSR_PATH"

echo "[DATABASE] [END] Generated a Certificate Signing Request to Certificate Authority to [$CSR_PATH]"

# Finally, generate a certificate from the certificate signing request.
# -req -> a PKCS#10 certificate request is expected, which must be correctly self-signed
# -in -> certificate request must be read from this file
# -CA -> specifies the "CA" certificate to be used for signing.
#        Behaves like a 'micro CA'
# -CAkey -> set CA private key to sign the certificate with
# -CAcreateserial -> CA serial number file created if it doesn't exist
# -digest -> hashing algorithm used to sign the certificate
# -extfile -> very important; without this, the extensions will NOT be copied over
#             from the CSR.
#             You could also use "-copy extensions" to copy all extensions
#             in the CSR. In practice, this could be a security risk, as it enables
#             overly permissive CSRs. There are further hardening steps one can take
#             in the -extfile.

echo "[CERTIFICATE AUTHORITY] [BEGIN] Approving Certificate Signing Request [$CSR_PATH] to generate Certificate at [$CERT_PATH]"

openssl x509 \
    -req \
    -in "$CSR_PATH" \
    -CA "$CA_CERT_PATH" \
    -CAkey "$CA_PK_PATH" \
    -CAcreateserial \
    -days 365 \
    -sha256 \
    -extfile ./proxy-ext.cnf \
    -out "$CERT_PATH"

# Owner can read-write, everyone else can only read
chmod 644 "$CERT_PATH"

echo "[CERTIFICATE AUTHORITY] [END] Approved Certificate Signing Request [$CSR_PATH] to generate Certificate at [$CERT_PATH]"
