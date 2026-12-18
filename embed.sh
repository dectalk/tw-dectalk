#!/bin/sh
IFS=""

cat dectalk.js | sed s/DECtalk/KonTalk/g | sed 's/powered by KonTalk/& (previously SharpVox\/DECtalk)/' | sed s/dectalk.js/kontalk.js/g | sed 's/ English only\.//' | sed 's/#b3353f/#3f35b3/' | sed 's%"data:image/png;.*"%"data:image/png;base64,'"`base64 -w0 fox.png`"'"%' > kontalk.js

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
		cat dist/kontalk.js
		echo "embedded = true;"
	else
		echo "$a"
	fi
done < kontalk.js > kontalk.offline.js
