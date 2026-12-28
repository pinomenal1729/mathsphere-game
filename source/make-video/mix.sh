# voice + soft bell pad; mp4 (H.264) and webm (VP9) from the pictures
l=$1;L=$2;D=/tmp/vf/full;O=/tmp/ms2/video;mkdir -p $O
F="sine=f=130.8:d=$L[a];sine=f=196:d=$L[b];sine=f=261.6:d=$L[c];sine=f=329.6:d=$L[d];[a][b][c][d]amix=4,tremolo=f=0.12:d=0.6,lowpass=f=900,volume=0.05,afade=t=in:d=1.5,afade=t=out:st=$(python3 -c "print($L-2)"):d=2[p];[0:a]apad,loudnorm=I=-17:TP=-1.5[v];[v][p]amix=2:normalize=0:duration=shortest[o]"
ffmpeg -loglevel error -y -i /tmp/vo/tour/$l.wav -filter_complex "$F" -map "[o]" -t $L -ar 44100 -ac 1 /tmp/vf/$l.wav
V="fade=t=in:d=0.4,fade=t=out:st=$(python3 -c "print($L-.5)"):d=0.5"
[ "$3" = webm ] || ffmpeg -loglevel error -y -framerate 20 -i $D/$l-%05d.jpg -i /tmp/vf/$l.wav -vf "$V,format=yuv420p" -c:v libx264 -preset medium -profile:v main -level 3.1 -crf 30 -maxrate 1000k -bufsize 4000k -g 60 -c:a aac -b:a 64k -movflags +faststart -shortest $O/tour-$l.mp4 &
[ "$3" = mp4 ] || ffmpeg -loglevel error -y -framerate 20 -i $D/$l-%05d.jpg -i /tmp/vf/$l.wav -vf "$V,format=yuv420p" -c:v libvpx-vp9 -crf 42 -b:v 700k -maxrate 1100k -deadline good -cpu-used 5 -row-mt 1 -c:a libopus -b:a 40k -shortest $O/tour-$l.webm &
wait;ls -la $O
