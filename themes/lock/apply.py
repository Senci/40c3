"""Apply the 40C3 login/lock layout to the live Dux settings (backs up both files once as *.pre-40c3-lock).
Usage: python3 themes/lock/apply.py [--undo]"""
import json
import shutil
import subprocess
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
SETTINGS = Path.home() / ".config/dms/settings.json"
SESSION = Path.home() / ".local/state/dms/session.json"
WALL = Path.home() / "Pictures/wallpapers/40c3/40c3-lock-1920x1200.png"

if "--undo" in sys.argv:
    for f in (SETTINGS, SESSION):
        shutil.copy(f.with_name(f.name + ".pre-40c3-lock"), f)
    sys.exit(print("restored"))

exec((HERE / "layout.py").read_text())
for f in (SETTINGS, SESSION):
    b = f.with_name(f.name + ".pre-40c3-lock")
    if not b.exists():
        shutil.copy(f, b)
WALL.parent.mkdir(parents=True, exist_ok=True)
shutil.copy(HERE / "40c3-lock-1920x1200.png", WALL)
s, sess = json.loads(SETTINGS.read_text()), json.loads(SESSION.read_text())
apply_layout(s, sess, str(WALL))  # noqa: F821 (defined in layout.py)
# session first and give the running shell time to reload it, otherwise its next save
# (triggered by the settings change) writes the old in-memory positions back
SESSION.write_text(json.dumps(sess, indent=2))
time.sleep(3)
SETTINGS.write_text(json.dumps(s, indent=2))
# the running shell does not reload session.json on change -> restart it so the positions take effect
subprocess.run(["dms", "restart"], capture_output=True)
print("applied; wallpaper", WALL)
