#!/bin/sh
set -eu
export DISPLAY=:99
Xvfb "$DISPLAY" -screen 0 1440x900x24 -nolisten tcp -ac &
for i in $(seq 1 50); do [ -S /tmp/.X11-unix/X99 ] && break; sleep .2; done
test -S /tmp/.X11-unix/X99
exec chromium --no-sandbox --remote-debugging-address=127.0.0.1 --remote-debugging-port=9222 --user-data-dir=/tmp/chrome-profile --no-first-run about:blank
