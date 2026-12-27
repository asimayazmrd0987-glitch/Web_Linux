#!/bin/bash
# Emit package names only. The default image stays live-only.
set -euo pipefail
cd "$(dirname "$0")/.."
cat packages.list
case "${1:-live}" in
  live) ;;
  installer-vm)
    echo "calamares calamares-settings-debian partitionmanager cryptsetup-initramfs"
    ;;
  *) echo "Expected live or installer-vm" >&2; exit 2 ;;
esac
