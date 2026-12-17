#!/bin/sh
IFS=""

cat dectalk.js | sed s/DECtalk/SharpVox/g | sed 's/powered by SharpVox/& (previously DECtalk)/' | sed s/dectalk.js/sharpvox.js/g | sed 's/ English only\.//' | sed 's/#b3353f/#3f35b3/' | sed 's%"data:image/png;.*"%"data:image/png;base64,'"`base64 -w0 fox.png`"'"%' > sharpvox.js

while read a; do
	if echo "$a" | grep 'EMBED TTS\.JS HERE' >/dev/null; then
		cat dist/dectalk.js
		echo "embedded = true;"
	else
		echo "$a"
	fi
done < dectalk.js > dectalk.offline.js
while read a; do
	if echo "$a" | grep 'EMBED TTS\.JS HERE' >/dev/null; then
		cat dist/sharpvox.js
		echo "embedded = true;"
	else
		echo "$a"
	fi
done < sharpvox.js > sharpvox.offline.js
