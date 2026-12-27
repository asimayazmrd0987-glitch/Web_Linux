#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
source /etc/os-release
echo "Builder: $PRETTY_NAME, $(uname -m)"
df -h .
ok=1
for cmd in lb debootstrap xorriso mksquashfs; do
  command -v "$cmd" || { echo "Missing $cmd"; ok=0; }
done
[[ $ID == debian && $VERSION_CODENAME == trixie && $(uname -m) == x86_64 && $ok == 1 ]] || exit 1
[[ ${1:-} == doctor ]] && exit 0
[[ ${1:-} == build && $EUID == 0 && ${ASIM_BUILDER:-} == disposable ]] || {
  echo "Run only inside a dedicated disposable Debian build VM. See README."
  exit 1
}
profile=${ASIM_PROFILE:-live}
[[ "$profile" == live || "$profile" == installer-vm ]] || exit 2
root=$PWD
mkdir -p out
build=$(mktemp -d "$root/out/live.XXXXXXXX")
exec > >(tee "$build/build.log") 2>&1
cd "$build"
lb config --mode debian --distribution trixie --architectures amd64 \
  --binary-images iso-hybrid --bootloaders "syslinux grub-efi" \
  --debian-installer none --iso-application "Asim OS" --iso-volume ASIM_LIVE \
  --bootappend-live "boot=live components username=asim hostname=asim"
bash "$root/tools/profile.sh" "$profile" > config/package-lists/asim.list.chroot
install -Dm755 "$root/tools/hardware.py" config/includes.chroot/usr/local/bin/asim-hardware
install -Dm644 "$root/tools/asim-hardware.desktop" config/includes.chroot/usr/share/applications/asim-hardware.desktop
skel=config/includes.chroot/etc/skel
mkdir -p "$skel/Desktop" "$skel/.config"
cp "$root"/../Web_Based_Ubuntu_Linux/app/public/dusk.svg "$skel/Desktop/Asim.svg"
cat > "$skel/Desktop/Welcome.txt" <<'WELCOME'
Welcome to the Asim OS live preview
This KDE desktop runs from temporary storage. Copy work elsewhere before shutdown.
Use the application menu to open Kate for notes, Dolphin for files or Konsole for a shell.
The network control is in the panel. No installation is required.
WELCOME
printf '[Desktop Entry]\nName=Welcome to Asim OS\nType=Application\nExec=kate /home/asim/Desktop/Welcome.txt\n' > welcome.desktop
mkdir -p "$skel/.config/autostart"
cp welcome.desktop "$skel/.config/autostart/"
lb build
name=asim-os-0.1.0-amd64.iso
if [[ $profile == installer-vm ]]; then name=asim-os-installer-vm-amd64.iso; fi
cp live-image-amd64.hybrid.iso "../$name"
cp live-image-amd64.packages "../$name.packages"
cd ..
sha256sum "$name" "$name.packages" > "$name.sha256"
