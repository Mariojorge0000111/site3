#!/bin/bash
# usage: live.sh path "string"
for i in $(seq 1 30); do
  if curl -sL "https://cadeirinhabebe.com.br$1?cb=$RANDOM" | grep -q -- "$2"; then echo "LIVE ok ($i)"; exit 0; fi
  sleep 10
done
echo "NOT LIVE"; exit 1
