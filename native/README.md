# Asim OS native development

This is the experimental Debian 13 (trixie) amd64 live-build recipe for milestone 0.1. The existing web application runs independently. This directory contains no installer and does not include a tested ISO. See [SPEC.md](SPEC.md) for the full development brief.

## Isolated build

On Windows, use a fresh Debian 13 amd64 builder VM with at least 4 GB RAM and 40 GB free space. Keep host disks and shared folders detached. Clone this branch inside the VM. Run these commands from the repository root in the guest. APT needs network access.

```sh
sudo apt update
sudo apt install make live-build debootstrap xorriso squashfs-tools grub-efi-amd64-bin grub-pc-bin isolinux syslinux-common mtools dosfstools qemu-system-x86 ovmf
cd native
make doctor
make test
sudo env ASIM_BUILDER=disposable make iso
make verify
make vm
```

The builder creates a fresh directory per build and keeps build logs there. Reclaim space by discarding the disposable builder after exporting the image, manifest and SHA256SUMS. The recipe uses current package versions in trixie. It does not yet reproduce identical bytes across archive updates.

The QEMU test uses emulated UEFI, a copy of the firmware variables, no network and no hard disk. If the builder lacks graphics, copy the verified image to Windows. Compare the PowerShell result from `Get-FileHash .\asim-os-0.1.0-amd64.iso -Algorithm SHA256` with SHA256SUMS. In VirtualBox create a separate 64-bit Debian VM with EFI enabled, two CPUs, 4 GB memory and no hard disk. Attach the ISO as an optical disk and start it. Do not attach a physical drive.

## Acceptance checklist

Record firmware, image hash, boot log and screenshots. Verify the UEFI boot menu, Plasma live login, welcome note, typing and saving in Kate, reopening in Dolphin, screen reader, keyboard navigation, audio, shutdown and second boot. Verify temporary files disappear. Test networking separately with a NAT adapter. Check signatures and Secure Boot separately before any hardware recommendation. A package list check and an EFI boot entry alone cannot prove successful boot.
