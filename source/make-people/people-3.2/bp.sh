# all people, three at a time; then one short run that puts them together
cd /tmp/mk2; [ $# = 0 ] && set -- newton,gauss,euler,khwarizmi,pythagoras anupam,ramanujan,boy,brahmagupta,aryabhata euclid,noether,girl,archimedes
for i; do echo $i; done | PART=1 xargs -P 3 -I{} python3 build.py {} 2>&1 | grep -v "^points\|^brow"; python3 build.py none | tail -1
