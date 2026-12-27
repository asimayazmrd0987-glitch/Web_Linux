# Asim OS native development

This is the experimental Debian 13 (trixie) amd64 live-build recipe for milestone 0.1. The existing web application runs independently. The default recipe produces a live-only image. A separate experimental installer profile is for disposable VM testing. Neither has been boot-tested. See [SPEC.md](SPEC.md) for the full development brief.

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

The builder creates a fresh directory per build and keeps build logs there. Reclaim space by discarding the disposable builder after exporting the image, manifest and the .iso.sha256 file. The recipe uses current package versions in trixie. It does not yet reproduce identical bytes across archive updates.

The QEMU test uses emulated UEFI, a copy of the firmware variables, no network and no hard disk. If the builder lacks graphics, copy the verified image to Windows. Compare the PowerShell result from `Get-FileHash .\asim-os-0.1.0-amd64.iso -Algorithm SHA256` with the .iso.sha256 file. In VirtualBox create a separate 64-bit Debian VM with EFI enabled, two CPUs, 4 GB memory and no hard disk. Attach the ISO as an optical disk and start it. Do not attach a physical drive.

## Acceptance checklist

Record firmware, image hash, boot log and screenshots. Verify the UEFI boot menu, Plasma live login, welcome note, typing and saving in Kate, reopening in Dolphin, screen reader, keyboard navigation, audio, shutdown and second boot. Verify temporary files disappear. Test networking separately with a NAT adapter. Check signatures and Secure Boot separately before any hardware recommendation. A package list check and an EFI boot entry alone cannot prove successful boot.

## Native features and limitations

Use the Asim Mobile Broadband launcher or run `asim-hardware`. It checks the services, radio, candidate device ports and registration state and gives read-only guidance. It never changes APN settings or enters a SIM PIN. A disabled service can prevent diagnosis. Run `make test` to check the fixture cases and profile selection without root.

The image includes Discover with Flatpak and firmware backends, Timeshift, Btrfs and encryption tools, UFW, AppArmor tools, VPN support and extra font coverage. Package inclusion alone does not enable firewall rules, add app remotes, set up snapshots or prove rollback, disk encryption or Secure Boot. Verify these in the guest before relying on them.

## Experimental installer profile

Only after the live-only image boots, run the following in a fresh disposable builder VM.

```sh
sudo env ASIM_BUILDER=disposable ASIM_PROFILE=installer-vm make iso
make verify ISO=out/asim-os-installer-vm-amd64.iso
```

This selects Debian's Calamares installer and Debian settings. Test only in an isolated UEFI VM with an empty disposable virtual disk and no physical disk passthrough. Confirm the destination, installation completion, shutdown, removal of installation media, login and guest data persistence after reboot. The installer integration, target bootloader and removal of live-session defaults remain unverified. Do not install on your laptop. The live and installer profiles have separate checksum files.
