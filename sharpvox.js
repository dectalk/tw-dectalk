// Name: SharpVox Text to Speech
// ID: nishiowoDectalk
// Description: Text to speech powered by SharpVox (previously DECtalk). Does not use an internet connection, so it works offline.
// By: NishiOwO
// License: BSD-3-Clause
// Context: Don't translate "SharpVox" - it's the name of the text-to-speech library.

// Repository is at https://github.com/dectalk/tw-dectalk

(async function (Scratch) {
  "use strict";

  if (!Scratch.extensions.unsandboxed) {
    throw new Error("SharpVox must be run unsandboxed");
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
      "https://raw.githubusercontent.com/dectalk/tw-dectalk/3fca8c8e397c5574b0df9e7f7f1b58df0896e49d/dist/sharpvox.js",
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

  class SharpVox {
    getInfo() {
      const blockIconURI =
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADwAAAA8CAIAAAC1nk4lAAAAIGNIUk0AAHomAACAhAAA+gAAAIDoAAB1MAAA6mAAADqYAAAXcJy6UTwAAAAGYktHRAD/AP8A/6C9p5MAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAAldEVYdGRhdGU6Y3JlYXRlADIwMjYtMTEtMjhUMTc6MTQ6MzErMDA6MDBrJhwnAAAAJXRFWHRkYXRlOm1vZGlmeQAyMDI2LTExLTI4VDE3OjE0OjMxKzAwOjAwGnukmwAAACh0RVh0ZGF0ZTp0aW1lc3RhbXAAMjAyNi0xMi0xN1QwMjo0NTozNiswMDowMOhalMQAABIdSURBVGje7Zl5rGZnWcCfdz37+b5zvuUu370z997ZemcrLW2RFgsRkCBtiJRASqIRScQQiGEJYjQuEBNBEaOJJhqjiYkoqECIRrpgK6VKSxfa6TLTOzN3Zu767cvZz7v4x9y20yp32mGMmPT96znnXZ7fec7zvO95noPefOM34f9bw//XAK9B/zi316Bfg34N+segvQb96tv9D9+eXbj96kNz+FixeXtAP3J1cQX+nfsfvt2hcPsbW692Lt2926W/cue12XzzYHuY3fvg7VuoOYC//NGJ26OPP3NqJTBxlatbjjbuXnt10y9j6Wl5ptpc6Be2Yv6H7rzlTc32dc0P/4jEm72PPnNqxcJIU/rT1zlTR97yalcgC60P/LC+xfqnP3nbzKkOksQCbiNCbzoyd8Ra3U7v24p+5sqIn37qPVvtvgLgBO2tW3/7mVt/7kvvf7WL7GbpKVdNMp4IPE4VJTwr0al2Wd17w88fS0P6S69Wk9S/9t2Hb9eqpAAWBovBTEVVDy5fwZPvBh2oTj9HT548c/rCxlZ3sLLWa1SrW4MknF388I3i8OxnXrmaQf/DJx8/wQAcz2Fk5+ZdX3iXzPyrCY3Jp96wr+K7XqPqnF7tDYbxtYeWDMfPtTEW9vLh5TuviY8f+qNXouPEU+8uos7inBO4QKEsFbgc3brsQjD71k+8/gqgd9s9RD6Ox9F4PD61mtz21uY4ivuDbK5RwRb/wZlnrzuw905+/h17/gAAfv/uT/2wRW5ufvB42ECItcfZTI1QhGyu335t8L5bF7V2roD4Mu7R9OlGbwgAQQV/5e5HZqabe1vTF7umm1PrnXh+NnRwGwDuuP6Ltx373f++wgeu/+2pxlQrMKqG2N8gSw0OADcdDN77k/sWFpYKbV0Z9G6WboRVtZGeWR8VOUy2828/+Mibrj84E9bKssgFzpKijelMI/jX75264cjyaJCEN31u1i0tt6KxEbgkT8bn1kYBLqglT6Yjg+HRWJWS3rKE56cbmPESu1cfmhN0/WLwyEq/1OVDz+QPPrnWrIVB2NRQpnkxihKLOoDVe956vNsZh7Ou2+5zKrHSSqJoSB3HPbi0x7KsjY0LWye2Flrhu97QaPqkEEAoRWYlFubVd4+tzASAmw7NAIBjvHjfrwRzsy+evb3uUOdbADA1VatVdt54LQwAwHl+2usOTh+cq1+U5+b2AIBXm37/J+euPvSzAz47P7s4P3OuXWYSKKf9yXjYbyMECrRUIDT0h2OEVaPWsHChylwjMhqsUTHeWn2C60LEA5X15+qOYwCG/PCeei2s50WBKCf0Cs28G7RF5b8/fr4fk1yTD952yPfwsQOt1x/dPzXV0CKNoohYYZRmjGiDU60EwmQQxQ88ttKoNytV36Eyj7aTOCWYYAQ3Le9ZmnLKPOZEO55r+DVZFFcfmjGGofzPJ1cvXt6wXD1x6vzX7nro0jHdUVr1qgAwjtNxsgPhVhoAYFo729lw2GfcM5yqab4YdtxtUqyvGPqHBiLC7NhCfd9Sqz+O4jRrVTGlzvXHr3lm5VwRR3merZw7P98MVrYi38LVYK7fWZelfN2x46WEdBKFwVQhFMKsUqtlSYkRsYPpIhljSgnjmGIo4qsPbViW4+I4yZpBZXFm0vSbW+3e3ff/R1yQd9589IHHz5kGoyOELLfiTyUiq08vOhyiYT+s1guTSAlFkYMUeZwwbkqF8ySzqw3MHUywGm1KLK++e2xt/0ZnVPa2V9NJf2m2MVOvzTTCY0vzAPDlex4HgAP7FvfMvyT8s3EHAEbDNgAwuwIAQRhajp2Nu9wyTdvmbo2aHmE2YUam+dc/85WrDA0AX38keupsm2ipyjxJkiRLU4EbtbptWdiw6xWvHrih74LMPYutXzjTHiZhLbT9IBOk3xsAgnQ8Qhi5QQNjhJlRphE3GDIMxJhKhpPif2Gf9mrNfsoeO70VRZNev5MU2DAMrfUtxxd/8thSs2KbWDR8w2aEIGCULiwsJUmaIy9TBrVdt1oPWvuIFUhqYbsCiDpeUKQpVQXmNrZsovIrM/Zu0IPBb26MduRJkq5udM9u9ABgebHVqFdfNviaaw5fFM6ungMAyzLbnQ4ADHvdl6u0gotCEBhpf3AF0LtlLgCAyq9qWbT7oydWh2E1fMPR+YN7W1XX8G1r1F0rk7hWdYssnoxGtmXkAp0/v+r5Yaff3b9/adjtZJN+vdlUUlqVhka0nIwppaONM6bnc9sjCCeD3kHjG29r/dNb5v7lvrVXmg1dJrE1GD3dzrAu6z5nSA0nGaKwvtUObBQ6thtYJuc2iEjlIk66o2RlfXS0vu/0xvBwe92GtN0ZmSiv1qbSXrvT7hiub3fOYcfTRa6VkOmEMbLUctcvDEqpfvX6XxbYVogSgm2DJNIkumxUrc4w/fx3P/sqoBV1IM8A4MhCrTUVCg0AsGdmyiRC5tl4OOhub7oMfMfrnnusnxuXzh0Nes2gPrW4nI/7ae+8mmyDe7zfWTfHBmcYO9U4Tv0gHLR7L753XdoWZxQLBdMVmpWoM0wB4V+/9bNZms40/fObo5BHl3GPQt5LdbI87zum1RtObNt5ZuXCVNUaDAauwbTIKcZbm1vjKMFmsNzyqwasdFXcPldunFg8cMRwfEpAxUOSRxubWwAoDJtKymjY94I60lKWRW9jk6JMipxThIi2LQs04pybTEqR1SsmJdp1TA55v9tlSOTgXAaao29O+6Re8THmQsiw6h6eq4JM6xWHiCiLek+cWrvnqeJP7h0c84Yf/fven9/XWTmzOV/nS9NWPJ4wO8wmCTYcjqVrmV++9+n2gP3WV59+30/MCKm1KLhhyainRZxEbQTCcWuYEMc1bYsYnBqMIgRIq3jcRVTbFrJJSVR0+QrTwb3Ndn/Y7o0AYPVCGwDOnF/r9Xqdbvt/HH+yq//5BztHtGPZF4XhYMcH7jpxAQCSyfjCc6deNlHLRJdDx+ImwwwrAOAGNww6mgwBoOqaNmcAUG9MXcbSFvvWZDRqVuyqZ6fxZM9U7fz61uxUc32r87UHOyfPT/JMLNX1Ty1bX/1+dsdRef9ZyAHGsW65+YFDhydRHCVFnuetxUOU0C9+/bknz5V/8aH9nPJxrsNaDSmhRI6U0EhTrLRMKeOMAGXcMF3mN6RSVc+iWCItbdtgjEkR7xaIlHxSAykK4Tjh2mb34Fy93ekblnnfo2dOb+acUE2U5zIhSo/pD95szkw3/maf+qt71p/YAE3oqc1oKvCKLLPSzOlGYSW44/XOO288wBhPCmRm0q54SOYgizy6oPNMFIAoIKzNSpO5gdJAQRDbkpmgvo20LIvCtnlRqMu5R5EAwOkL2wutnbxjfasLADN168DSLADEJWlP1IXt5IUZNxw0bti3U9o4uznw/PoLXTce2gMAnU4XAPYe2s9qiwCQRz1uhpfqHPe3VZ7IeFimsRKZwQghFBNimCYAGJzt5h4MvlEI7Vo0E3Bue7i23Rnm3HM93/OyPC+LjNt+XAiORLNZdSpTaSENw/63E73lObM30tuD6MJAbkeiG4u6g03LEwWkuaw16tS0LdcmpkmQkkkERQRYY0rzTMhybBguoYbp2IxobpqiLAjGlFHQErQ2LXs390hzwiiaCMIIXViYK7M0S2NGAelioRWu94tRyYKqeWz/dasnnxph+tDJwdvfuI84o1Pr/UQxoaHVYIOkNAyjlHL1/NmwWhNF6cwucVrm8QRhpESJEAiZYqRlmWkJUiitNedUS6UZ04ia1UDnKQYlMEZECCl2cw/yfAFrutkEAL/iXbxsTdf2TIc3HZkHgDFpPLc+BH9mtWwAwAMPPQoAnfjFrGTvTB0AtoYFADhhHXEbAOy5I9wLsF2/VF2eagBglgcAUb+Tpy9mCZQbQAzGDEIpZWw3S2ulpZRuUImzUpRCy7FNudb59mASVtztcZaZc6Yb5GHdr1XN7bFjzm4/+9CzK+uNqtUZqrQU117jnzq3HlYqQT0M6lWhdW3v7MqF4bGZDPwZYDb1Gtxai8fWsDfMLuZr8aRIY9v1ETOAsKDVxBgQKBmPcqE1YhrvCo0Z00qWwAHRxsxsmibz07WGrU6vD763kpQKMNa9rU6h+BOnN4JaM9HGuATN7U4kgVuUiHOD8vDC3jgTj28o4rFp2+DMas5aZ9f7M605kzBArEwTJRLLxIBUUkKaAcXKNCJVjJjj5aOuXWtiRKjpAmMgSpGlr+ifi+d4AFCvepfenCRllOZCwmQ8CirVLMtXnno0VQwACiGyOKrN7plZOPTC+O88ufbMenRq8/lzZ2r+xYi3mheFMgMAsO2XaBdZJMtUa7FjSsp3szRBVHPGTas3zlWsNSAgoijKSZyLUru+bzBOuEkwVkVGQC0fOvT0008X1E+i9uzC/kFpfm81/cjPvuVzf/oPgT1+8qmTFiWezWvT09/52pcwVgAy7Z7RCFNdKKW4QVgqcwFxBK4vs7iLEbJEKhILU4oAAaUYAWi1a9VUa4rNUZRyJ0SUI0BlUSCEPMfGmGKMhZBaZJmUAEgURZYXx44ejZL89Onn+uPs4PFjjld94Gy5sdU9nRWGhlbNWFqsB773tvd+9Nt/+Av5+Yfz/mqRDJKkoxSkmWQGaAQYgyh1Ho9MZ0pphJVGAMw0EcZaa6XUbvs0QvdghDClGmFuOkopgoFRmqYxpbwUOcEYE2RQYhms4numwXQR55q15hYt1yeMc8McZdL1K5tnTlAEo6hsd8Ynz3ZqoXfHshCjddBKlpkGlOeFkFDkAAikAMaAYOAoI9ynzMSEEMoQQkoLTHY9XAjcJcpMFrlhOVoJmUWUmwiAcQay5IwzSjEgAAVaWqZpm7Tm21iDiVJiVhllDKO6b8w75WzDF/FwFBXjEq47FP7jn31OnL6XELNI+kqXeTakDAupEQZGASHgFCgBQEKLhBBTFgV3PCUKBKCk3s09EMaUMC3zfLAJmBJuFFpyu0IR4oahtZBSWpxiYpfZWOdD02AVgit1XnHtZ891RpmUscwyVgvNm4/OvvfNi1rq5bnAdV312F/3BusNx9cyytMhwpBmiiDQBAgFwwQlQCqggECXMtpibp0QTL0a1iD1Zb89VH6JmDDTlumIEgIAlmEanF38YRBU7OnQaVQpABzdawGAyYlWQms1Ho/a7W6/s3Fxkem9C17v+wBQ9ysAUBRjACjLS/ZZtCMY5s7Rhs0qAETtjaSzkScTDLsHovw8I59ASmCkEQirEoqk71XqSmWWYVIsDQObFExuN0O7VXfeeN0+reRkPK5tdd596wEFICT88d89XDFhrqYrTOw7sEie+5bOBgoAygxrYTuNJNpmBBRClBNUCEKgzIFSQKA541qnSBXc8KhpEoKp6QAhl8kRMeEIIQTaNA0lCoMZFCnTNJoNz3do6JtzdS8MKxSVBuOlEK7lbMfbc3OtSq2minw42P7Cx9+FQGNRUJBl97lCJphRELGmJEt6GmGMoSgBaY2UINQARAmLEQDBBAFByCJIgchUppjPdTrSjF7GPXLxey/ItuUAgGfvlM0P7mkAgGNbRZamad7u9bM0G08mAOD7wUtcTIgXZKMyDQC6iACAsgoACAmUPR/6vM54jfGKwRwpBQAYPMiLiSpzpZTI0iKZZOPRZTIXABD6HWHtUYKRZTutmRqhtNX0fBsooRwjKQWnhCDcG418xyGYcNNwvQoGRA3Ldn0NmBCsyoxgqZWCYiyirpI5AVBalkUuhNAaaX3x8SYElxQhQjWnrmk3GKMmtzECTBgxXGaYWulXdIynkthuGNSnJbYzRbnlmLZfrXq5kITxcZz2R+NG2CDU6HW6llNF1ECUDzvbiBhFXiDCCDc0ItSpI+4bfgMQLbXSiJR5SgjRSmMMQgDCCIEASECpUsZFPkjibp6N0mQoywJErkTOLPMVQU8Gn1698LHBJBvFRcXf+TJoNJrNelAPX1Ifa+1dWFtbAwBCqO1VRZ7ZjosJBwBiVF7ue2mHWXaZ79R8fdctM82Zy5lnWEFQ22cYruvUAYBxFwDKMgMAlYzoK4G+2M6e/kUAqPhfiVI10/DHk8lwkimlNKKWaVeqYTQZWpbt2HZZCiWA2Z5MIwUaAwiFKGiEsSZmEqfUqI47J7QSQpRKA9EgJeQorlRrWgut8zKeFNkAY1NgapieVAVSAhOOtFJC/BdNafOK6xIrpQAAAABJRU5ErkJggg==";

      return {
        id: "nishiowoDectalk",
        name: Scratch.translate("SharpVox Text to Speech"),
        blockIconURI: blockIconURI,
        color1: "#3f35b3",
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

  Scratch.extensions.register(new SharpVox());
})(Scratch);
