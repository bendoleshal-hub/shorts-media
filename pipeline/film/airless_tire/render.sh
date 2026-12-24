rm -f seg*.mp4; for r in "1 0 11.2" "2 11.2 25.8" "3 25.8 38.6" "4 38.6 47.53333"; do set -- $r; python3 shoot.py video seg$1.mp4 $2 $3; done; echo RENDERED
