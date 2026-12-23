# strip.sh video out.png fps cols width : contact sheet of a rendered slide
ffmpeg -v error -y -i "$1" -vf "fps=$3,scale=$5:-1,tile=$4x$6" -frames:v 1 "$2"
