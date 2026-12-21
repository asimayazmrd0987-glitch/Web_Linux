importScripts("libv86.js");
let machine,
  queue = [],
  frame,
  buffer = "";
const pending = [[], [], [], []];
function flush() {
  frame = 0;
  for (const port of [0, 2])
    if (pending[port].length)
      postMessage({ port, bytes: new Uint8Array(pending[port].splice(0)) });
}
onmessage = ({ data: d }) => {
  if (d.start) {
    machine = new V86({
      wasm_path: "v86.wasm",
      bios: { url: "seabios.bin" },
      vga_bios: { url: "vgabios.bin" },
      bzimage: { url: "vmlinuz-virt" },
      initrd: { url: "rootfs.gz" },
      cmdline:
        "console=ttyS0,115200n8 quiet loglevel=0 noapic nolapic acpi=off random.trust_cpu=on",
      memory_size: 192 * 1024 * 1024,
      autostart: true,
      uart1: true,
      uart2: true,
      disable_keyboard: true,
      disable_mouse: true,
      disable_speaker: true,
    });
    for (const port of [0, 2])
      machine.add_listener("serial" + port + "-output-byte", (b) => {
        pending[port].push(b);
        if (!frame) frame = setTimeout(flush, 12);
      });
    machine.add_listener("serial1-output-byte", (b) => {
      if (b === 10) {
        postMessage({ line: buffer.trim() });
        buffer = "";
      } else if (buffer.length < 1200000) buffer += String.fromCharCode(b);
    });
  } else if (d.bytes) machine.serial_send_bytes(d.port, d.bytes);
};
