#!/usr/bin/env bash
# Creates (or reuses) the Ed25519 key that proves to the MCP Registry that we own focsd.dev.
#
# - Private key: ~/.config/focsd/mcp-registry-ed25519.pem (mode 600, never committed), and the
#   MCP_REGISTRY_PRIVATE_KEY repository secret that the Release workflow uses.
# - Public key: apps/docs/public/.well-known/mcp-registry-auth, served at
#   https://focsd.dev/.well-known/mcp-registry-auth. Commit that file.
#
# Run from the repository root. Needs openssl and an authenticated gh. Rerun to rotate: delete the
# .pem first.
set -euo pipefail

key_dir="$HOME/.config/focsd"
key="$key_dir/mcp-registry-ed25519.pem"
repo="SunTribe1/focsd"
public_file="apps/docs/public/.well-known/mcp-registry-auth"

mkdir -p "$key_dir"
chmod 700 "$key_dir"
if [ ! -f "$key" ]; then
  (umask 077 && openssl genpkey -algorithm Ed25519 -out "$key")
  echo "Created $key"
else
  echo "Reusing $key"
fi

public="$(openssl pkey -in "$key" -pubout -outform DER | tail -c 32 | base64)"
mkdir -p "$(dirname "$public_file")"
printf 'v=MCPv1; k=ed25519; p=%s\n' "$public" > "$public_file"
echo "Wrote $public_file"

openssl pkey -in "$key" -outform DER | tail -c 32 | xxd -p -c 64 | gh secret set MCP_REGISTRY_PRIVATE_KEY -R "$repo"
echo "Set the MCP_REGISTRY_PRIVATE_KEY secret on $repo"
