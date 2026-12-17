#!/bin/bash

cd ./certificate-authority
./cert-pk-generate-ca.sh
cd ../proxy
./cert-pk-generate-proxy.sh
