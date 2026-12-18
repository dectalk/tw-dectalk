// Name: DECtalk Text to Speech
// ID: nishiowoDectalk
// Description: Text to speech powered by DECtalk. Does not use an internet connection, so it works offline. English only.
// By: NishiOwO
// License: BSD-3-Clause
// Context: Don't translate "DECtalk" - it's the name of the text-to-speech library.

// Repository is at https://github.com/dectalk/tw-dectalk

(async function (Scratch) {
  "use strict";

  if (!Scratch.extensions.unsandboxed) {
    throw new Error("DECtalk must be run unsandboxed");
  }

  let Module, speak, speak_init;
  let g_buffer = {};
  let g_sources = [];
  let embedded = false;
  var TTS;

  /* DO NOT REMOVE THE COMMENT BELOW!!! */
  /* EMBED TTS.JS HERE */

  let tts;
  if (embedded) {
    tts = TTS;
  } else {
    tts = await Scratch.external.evalAndReturn(
      "https://raw.githubusercontent.com/dectalk/tw-dectalk/562199929b17fa5434b4b4492102e3970fe2217d/dist/dectalk.js",
      "TTS"
    );
  }

  // @ts-ignore
  window.onTTSAudioCallback = function (tts, buffer, length, phoneme) {
    let arr_r = new Int16Array(Module.HEAP16.buffer, buffer, length);
    let arr = new Int16Array(length);

    for (let i = 0; i < arr.length; i++) arr[i] = arr_r[i];

    if (!g_buffer[tts]) g_buffer[tts] = [];
    g_buffer[tts].push(arr);
  };

  class DECtalk {
    getInfo() {
      const blockIconURI =
        "data:image/png;base64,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";

      return {
        id: "nishiowoDectalk",
        name: Scratch.translate("DECtalk Text to Speech"),
        blockIconURI: blockIconURI,
        color1: "#b3353f",
        blocks: [
          {
            opcode: "speakAndWait",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("speak [WORDS]"),
            arguments: {
              WORDS: {
                type: Scratch.ArgumentType.STRING,
                // Don't translate - the TTS library needs English to work well
                defaultValue: "Hello",
              },
            },
          },
          {
            opcode: "stopAll",
            blockType: Scratch.BlockType.COMMAND,
            text: Scratch.translate("stop all speaking"),
          },
        ],
      };
    }

    speakAndWait(args) {
      return new Promise(function (res, rej) {
        const audioContext = Scratch.vm.runtime.audioEngine.audioContext;
        const str = Module.stringToNewUTF8(Scratch.Cast.toString(args.WORDS));
        const tts = speak(str);
        Module._free(str);

        let b = 0;
        if (g_buffer[tts]) {
          for (let i = 0; i < g_buffer[tts].length; i++) {
            b += g_buffer[tts][i].length;
          }
        } else {
          res();
          return;
        }

        const audioBuffer = audioContext.createBuffer(1, b, 11025);
        const channelData = audioBuffer.getChannelData(0);

        b = 0;

        for (let i = 0; i < g_buffer[tts].length; i++) {
          for (let j = 0; j < g_buffer[tts][i].length; j++) {
            channelData[b + j] = g_buffer[tts][i][j] / 32767;
          }
          b += g_buffer[tts][i].length;
        }

        const currentSource = audioContext.createBufferSource();
        currentSource.buffer = audioBuffer;
        currentSource.connect(audioContext.destination);

        g_sources.push(currentSource);

        currentSource.onended = function () {
          g_sources = g_sources.filter((x) => x != currentSource);
          res();
        };

        currentSource.start();

        if (g_buffer[tts]) delete g_buffer[tts];
      });
    }

    stopAll() {
      for (let i of g_sources) {
        i.stop();
      }
      g_sources = [];
    }
  }

  Module = await tts();
  speak_init = Module.cwrap("speak_init", null, []);
  speak = Module.cwrap("speak", "number", ["number"]);

  speak_init();

  Scratch.extensions.register(new DECtalk());
})(Scratch);
