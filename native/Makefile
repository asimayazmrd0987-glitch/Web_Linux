ISO = out/asim-os-0.1.0-amd64.iso
.PHONY: doctor iso verify vm test
doctor:
	@bash live.sh doctor
iso:
	@bash live.sh build
verify:
	@cd out && sha256sum -c $(notdir $(ISO)).sha256
	@xorriso -indev $(ISO) -report_el_torito plain 2>&1 | grep UEFI
vm: verify
	cp /usr/share/OVMF/OVMF_VARS_4M.fd out/vars.fd
	qemu-system-x86_64 -machine q35 -accel tcg -m 4096 -smp 2 -nic none -drive if=pflash,format=raw,readonly=on,file=/usr/share/OVMF/OVMF_CODE_4M.fd -drive if=pflash,format=raw,file=out/vars.fd -cdrom $(ISO) -boot d
test:
	python3 -m unittest discover -s tests
	bash -n live.sh
	test -s packages.list
	test -s ../Web_Based_Ubuntu_Linux/app/public/dusk.svg
	bash -n tools/profile.sh
	! bash tools/profile.sh live | grep -qw calamares
	bash tools/profile.sh installer-vm | grep -qw calamares
	! bash tools/profile.sh invalid >/dev/null 2>&1
