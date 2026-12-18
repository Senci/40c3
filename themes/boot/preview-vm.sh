#!/bin/sh
# Screenshot the 40C3 boot chain in a throwaway QEMU VM — no sudo, nothing on the real system changes.
# Boots Limine -> kernel -> initramfs with the Plymouth theme from plymouth/40c3, against a test LUKS2
# image (passphrase "model-citizen"). Writes screenshots/1-limine.png, 2-splash.png, 3-luks.png, 4-luks-capslock.png.
# Needs: qemu (KVM), edk2-ovmf, limine, mtools, socat, cryptsetup. Run build.py first.
set -eu
D=$(cd "$(dirname "$0")" && pwd)
W=${TMPDIR:-/tmp}/40c3-bootvm
K=${KERNEL:-$(ls /usr/lib/modules | grep -v lts | sort -V | tail -1)}
rm -rf "$W"; mkdir -p "$W/esp/EFI/BOOT" "$W/initcpio" "$D/screenshots"; cd "$W"

# initramfs: system hooks, but the plymouth hook takes the theme from this repo
cp -r /usr/lib/initcpio/* initcpio/
printf '[Daemon]\nTheme=40c3\nShowDelay=0\nUseSimpledrm=1\n' > plymouthd.conf
sed -i -e 's|^  local PLYMOUTH_THEME_NAME=.*|  local PLYMOUTH_THEME_NAME=40c3|' \
  -e "s|^  local PLYMOUTH_THEME_DIR=.*|  local PLYMOUTH_THEME_DIR=$D/plymouth/40c3|" \
  -e "s|^  local PLYMOUTH_IMAGE_DIR=.*|  local PLYMOUTH_IMAGE_DIR=$D/plymouth/40c3|" \
  -e "s|'/etc/plymouth/plymouthd.conf'||" \
  -e "s|^    add_full_dir \"\$PLYMOUTH_THEME_DIR\"|    for f in \"\$PLYMOUTH_THEME_DIR\"/*; do add_file \"\$f\" \"/usr/share/plymouth/themes/40c3/\${f##*/}\"; done; add_file $W/plymouthd.conf /etc/plymouth/plymouthd.conf|" \
  initcpio/install/plymouth
printf 'MODULES=(bochs virtio_blk virtio_pci dm_crypt)\nHOOKS=(base systemd modconf block keyboard sd-vconsole plymouth sd-encrypt filesystems)\n' > mk.conf
/usr/bin/mkinitcpio -c mk.conf -D "$W/initcpio" -k "$K" -g esp/initramfs.img >/dev/null 2>&1 || true
cp "/usr/lib/modules/$K/vmlinuz" esp/; cp /usr/share/limine/BOOTX64.EFI esp/EFI/BOOT/; cp "$D/limine-40c3.png" esp/

truncate -s 64M luks.img
printf model-citizen | cryptsetup luksFormat --type luks2 --pbkdf pbkdf2 --pbkdf-force-iterations 1000 --batch-mode luks.img -
U=$(cryptsetup luksUUID luks.img)
{
  sed -n '/^# --- 40C3/,/^# --- end 40C3/p' "$D/install.sh"
  cat <<EOF
timeout: 3
interface_resolution: 1920x1200
default_entry: 2

/+CachyOS
    //linux-cachyos
        protocol: linux
        path: boot():/vmlinuz
        cmdline: quiet splash rd.luks.uuid=$U root=/dev/mapper/luks-$U loglevel=3 rd.systemd.show_status=false
        module_path: boot():/initramfs.img
    //linux-cachyos-lts
        protocol: linux
        path: boot():/vmlinuz
        cmdline: quiet splash root=/dev/disk/by-uuid/00000000-0000-0000-0000-000000000000 loglevel=3 rd.systemd.show_status=false
        module_path: boot():/initramfs.img
    //Snapshots
        protocol: linux
        path: boot():/vmlinuz
EOF
} > esp/limine.conf

m() { echo "$1" | socat - UNIX-CONNECT:mon.sock >/dev/null; }
boot() { # $1 = limine entry
  rm -f esp.img mon.sock; truncate -s 100M esp.img; mformat -i esp.img -F ::
  sed "s/^default_entry: .*/default_entry: $1/" esp/limine.conf > esp/l && mv esp/l esp/limine.conf
  mcopy -s -i esp.img esp/* ::
  cp /usr/share/edk2/x64/OVMF_VARS.4m.fd vars.fd
  qemu-system-x86_64 -enable-kvm -cpu host -m 2048 -smp 2 -machine q35 \
    -drive if=pflash,format=raw,readonly=on,file=/usr/share/edk2/x64/OVMF_CODE.4m.fd -drive if=pflash,format=raw,file=vars.fd \
    -drive file=esp.img,format=raw,if=virtio -drive file=luks.img,format=raw,if=virtio \
    -device VGA,xres=1920,yres=1200,vgamem_mb=64 -display none -monitor unix:mon.sock,server,nowait -daemonize
}
S="$D/screenshots"
boot 3; sleep 2.2; m "screendump $S/1-limine.png -f png"; sleep 7; m "screendump $S/2-splash.png -f png"; m quit
boot 2; sleep 10; for k in m o d e l c i t; do m "sendkey $k"; sleep 0.1; done
sleep 1; m "screendump $S/3-luks.png -f png"; m "sendkey caps_lock"; sleep 1; m "screendump $S/4-luks-capslock.png -f png"; m quit
echo "screenshots in $S"
