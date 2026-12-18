#!/bin/sh
# Install the 40C3 boot look: Plymouth splash + LUKS prompt, Limine boot-menu colours, login-screen wrapper.
#   sudo themes/boot/install.sh          install (backs up everything it touches as *.pre-40c3)
#   themes/boot/preview-vm.sh             screenshot everything in a throwaway VM first (no sudo)
#   sudo themes/boot/install.sh --undo   restore the backups and rebuild the initramfs
set -eu
[ "$(id -u)" = 0 ] || { echo "run with sudo"; exit 1; }
D=$(cd "$(dirname "$0")" && pwd)
LIMINE=/boot/limine.conf

case "${1:-}" in
--test)
  plymouthd --no-daemon --debug-file=/tmp/plymouth-40c3.log &
  sleep 1; plymouth show-splash; sleep 5
  plymouth ask-for-password --prompt="Please enter passphrase for disk 40c3-test" >/dev/null || true
  plymouth quit; exit 0 ;;
--undo)
  [ -f /etc/plymouth/plymouthd.conf.pre-40c3 ] && cp /etc/plymouth/plymouthd.conf.pre-40c3 /etc/plymouth/plymouthd.conf
  [ -f $LIMINE.pre-40c3 ] && cp $LIMINE.pre-40c3 $LIMINE
  [ -f /etc/greetd/config.toml.pre-40c3 ] && cp /etc/greetd/config.toml.pre-40c3 /etc/greetd/config.toml
  limine-mkinitcpio; exit 0 ;;
esac

# Plymouth (boot splash + LUKS passphrase prompt; the plymouth hook runs before sd-encrypt)
rm -rf /usr/share/plymouth/themes/40c3
cp -r "$D/plymouth/40c3" /usr/share/plymouth/themes/40c3
[ -f /etc/plymouth/plymouthd.conf.pre-40c3 ] || cp /etc/plymouth/plymouthd.conf /etc/plymouth/plymouthd.conf.pre-40c3
plymouth-set-default-theme 40c3

# Limine boot menu: palette, wallpaper, branding (global options at the top of limine.conf)
install -m644 "$D/limine-40c3.png" /boot/limine-40c3.png
[ -f $LIMINE.pre-40c3 ] || cp $LIMINE $LIMINE.pre-40c3
KEYS='wallpaper|wallpaper_style|backdrop|interface_branding|interface_branding_colou?r|interface_help_colou?r|term_palette|term_palette_bright|term_background|term_foreground|term_background_bright|term_foreground_bright|term_margin'
{
  cat <<'EOF'
# --- 40C3 Model Citizens (themes/boot/install.sh) ---
wallpaper: boot():/limine-40c3.png
wallpaper_style: stretched
backdrop: 031202
interface_branding: 40C3 :: MODEL_CITIZENS
interface_branding_colour: 75B54B
interface_help_colour: 7EAE83
term_background: ff031202
term_foreground: DFEED5
term_background_bright: 3B5831
term_foreground_bright: DFEED5
term_palette: 3B5831;EB6F83;75B54B;F28931;999FCD;B78FBF;13AEA3;B69D93
term_palette_bright: 7EAE83;EB5D9D;A6D883;FAB93E;B8BDE0;CFAFD6;4FD1C5;DFEED5
# --- end 40C3 ---
EOF
  # drop old copies of these global keys (only before the first entry) and our previous block
  awk -v k="^($KEYS):" '
    /^# --- 40C3/ {skip=1} skip {if (/^# --- end 40C3/) skip=0; next}
    /^\// {entries=1}
    !entries && $0 ~ k {next}
    {print}' $LIMINE
} > $LIMINE.new
mv $LIMINE.new $LIMINE

# Login screen: run the Dux greeter through the 40C3 wrapper (crisp panel wallpaper, see themes/lock/)
install -m755 "$D/../lock/dms-greeter-40c3" /usr/local/bin/dms-greeter-40c3
[ -f /etc/greetd/config.toml.pre-40c3 ] || cp /etc/greetd/config.toml /etc/greetd/config.toml.pre-40c3
sed -i 's#^command = "/usr/bin/dms-greeter #command = "/usr/local/bin/dms-greeter-40c3 #' /etc/greetd/config.toml

limine-mkinitcpio  # rebuilds initramfs and updates Limine entries (plain mkinitcpio -P prompts on CachyOS)
echo "done: reboot to see Limine + Plymouth. undo: sudo $0 --undo"
