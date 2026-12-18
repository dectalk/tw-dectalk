// Name: KonTalk Text to Speech
// ID: nishiowoDectalk
// Description: Text to speech powered by KonTalk (previously SharpVox/DECtalk). Does not use an internet connection, so it works offline.
// By: NishiOwO
// License: BSD-3-Clause
// Context: Don't translate "KonTalk" - it's the name of the text-to-speech library.

// Repository is at https://github.com/dectalk/tw-dectalk

(async function (Scratch) {
  "use strict";

  if (!Scratch.extensions.unsandboxed) {
    throw new Error("KonTalk must be run unsandboxed");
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
      "https://raw.githubusercontent.com/dectalk/tw-dectalk/562199929b17fa5434b4b4492102e3970fe2217d/dist/kontalk.js",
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

  class KonTalk {
    getInfo() {
      const blockIconURI =
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADwAAAA8CAYAAAA6/NlyAAAACXBIWXMAAAsSAAALEgHS3X78AAAU5klEQVRoBe2aaYwl13Xff7Vvb996naV7ODMccoYyKZK2JJo2rDiJIRmBIyWAjCC2QyAGDBuIYyAIkC8CnA+OATuJPyQBgsRGgiBGEkMGEmehLMu0aEYkJZEmOSI5a8/0dE93v+63v9qrblD3cbqHkpl5w2E+RNYfM3hd91XdqvPu/57zP+eU8l+f+hH+IkH9i2Rsge8b/L2O76/w9zq+v8Lf6/j+Cn+v4/+bFf7JV18Q/3jzBfGgC6LfzwS/xQ0xub3BwrFjPJeuK/dz7YfFr6lT8acvfwNPh5/8xArc+rAzzTC3wf9K3xQ/87GQY50z7A1C/uClF8SO0uE5zv0/M/wfDLfE25euULdVambOp863mTygwXNTejG7Rq1zkl7skhsVnvvCp3ims8dXOpcfmGZ/Hn7lYEMa66gKQtf5y497LDz6o3/eqfeFuQz+vdae+OW/cYG9YcIkd8msOr3I4LN/9Rl+5sKQryxufKRG/52LL4nr125IQxQVVmsmv/Z3n+Xqb7z2wGyay+CFUs44NPFTlVGQo2smYaJwaS+hduJJ/vaFgH+rX3pgo/+JOBA/9eoLQuSJ3GuOCo4BS9Wc2plz97WSH4S5DK7nXXqRwpvvXuPq5jY7+32u3DqgXaux0/dpLK/x80+l/Pfl/Q9t9D/qXRbvvv4WBuCVPQzt6JGf//XPkIWVo4EHwD0N/k1tR/zgqSqVUpl2zePqxgH9wZSPnV3H8ipEwmKUupx75BxfeHjK82f1+zb6Zy9+TcSTLmurHvUS6CQkOZRMhWfPlaC+zP/4+199YDoXmMtLp9GI6WjCaDTi0obPZz/dYTSZ0uuHrLarqI7Jn117h8dPn+AL5k16x5el0eLL3PMhX+pcFD/daKMoBnujkKWmhq4ouKbgxz9W528+u4YQ3gOs6ftxzxUu0KnobB8M5N/1qsp/+vI3WVrscGJl8XC2xc4CW90px5YbeOqeHL/+hCLeuRB94IpvPzERC+0FVuoWNSvlobbGetuU1z59ps7nf/gUJ0+uEwvn8D4PirlWuN2okW8HXNsaEkcw3o34o5e+yTNPnGGp0SRJYqJUJfRj9lSdpXad//nyJZ589BzDvs/O07lYLiU4pSpCtaiXNCJ/RHBrSF2N0Z2Md4MhlqEyHOUkmc6n1lWOLbZRDZNELT2onYeYy2BTU3hirc43r/RIRMIrb0e89OYtOs0G9UYHQUIQxQwnPo7ugZrz1z/9GPvdEY3lEqW9HqaeoeaCPFOYDHQ8r8SZ9eM4jsP29iY7b+1wcqXBZ36wTaeiEaeg6TqKXWWa2ocP/KCYi9I74eyGT59dkvfzrPfftlKts7q88r7Bg/0BItqRYwsLTZrVI1o2G/XZPHdN9ANnFjmz2jqcY3X1uPy73Fzk1V/53Xv6gnkxl8Hv9E2Wjy2zdmyJG3sJYQa6qdMbjxj09lAUyBFkOaQCeoMRiprTbrZx1Jg8iRCKxrB/Cz0dsbPxBqaISad98rDHasuTP6JKxCPHWzQbLaI4RtFNNP2jW90C9zTY0TP+5PWb9KYakdD4uc+epVJWuXB6hY+ff4iFhTYiDZhMJmhOg0kQYmgCy9QReYqiavQnU1587QrtVodqrYKnZ0STXfxpgKZqqAo8fe446wseSTTF1AReuYRVaZLF8byLNxfuabBhGKgkfP3NjcMJnzxX461LN/nS868cjt3B/jCgVq7Jw9E0YOQfPXCp2pbjtnMUZgaDHoZZxvJq2Pb7nZNZ6qCrH+jkPxTu6bQU1eDCyRan1lfojSZMg5CVmoquezzx2MO8feUG8XRCFIVcuXGTY506V3YmVByVWn2VXneLLMn4gQuPkWQQjCc06gvEaS7nrjabhH6Cqmi49UVif4Sq62iGiaqrEE8/lGEfhHsabDkOXkll6od06lXWlsZ0Kh129g748gv/m2ms8ROfPM+Lr9/Atgz0oYLilKhWFvDTkNbiGp4Jk0GPRq1FbGtkGcRFfMtSoqmPYdpkuUrkh7i1NqrpoWoq+fA2mZp90LN/KNyT0n9r11a6w4SD3Q2CcY/15TZLrSZL7QYX1o/Jm/7HP3xdfp4+tcbxY6vf9SDhqCvHhoOZIDHcqjyuNxo4nks42sd0bGzXxSw10e0ymuGiGRahMHnmHx7/yHh9T4ML/P43J1y8vocmMulxfd/HDwOCVKXdbOE6Dqrl0qqWadVLNColyCLKjsHW5jX2Bj6NZgO3UidMNXoHfQrRGYyGKKpCqd5GVRVUwyIJJpiWgWJZKIZB7g8Yxx+dp57L4HKzQy8weO3qDpPJmINeFz9WsSwLIQSfemyNH76wTqfqYqsp7YqFa2hoChi6LuWh7wdESpkwt9DdEqVai/rKKTSnTqY7qMWqKzpeuU4cBOh5jGq6qI6Llkcf2SrPZfBzfVfZHsrFlhj7ARvb+1zfPpDH59ZWaLdmnvk78fDDjxwOXd+YJfWOY7PXndF8cLB/+P3dUJ2ZOClQr1sEvf7dX39ozGVwgSTLuLw15MU3Nvjya9ug2fzYx0/yV37oHBVXp1n2iEa7+P19XAPyZMp+t0sUBrJYcOPWNo5tc2tnh2q9gaoo3L55lUqljCJyDMtDs8v4/T5qltG78gYiCXCrbQy7LJ/B+ORQlH5oQ/7/sBbf00vfgWXoXN0LUUVCq2JiKDmDcViwkK2dPequQsNzKdUdbNPEJWWSR6RTn/2hz5WtIedbp7i6PeCRvS1cAva6Q2wlotZcIDjYo7vXxSpVcLs3UL0yIo6keMmCMYahsb5SYmuzT5LlaE9cEanqkis6mqbiWhp+ZqOJhHbNoTsIyP608l2SdG6D8yIpiEJp/6Mnm6wsNKSMLHB8aQFbS8mikNGgz/7ubUoGVLwy+zdeoxd9h/gGhv0DOvUWC2vniEY9goOb5ONdKD0mY7c9sjANFdWrMZ0GVOoN+nuzLXQHhXGuY2LoKmkOi1VdsqkwtiiGWc/6IgwCljoVbt4e0jAnaD+9cvLO9f9X/HEWfFEXPueOVfBsh4PBGNf1ePvKJgs1h36/T8kyEGmErqrs3N5hNPFR7TrnVirULLiynzPdu0Gy/RZrpx+VFRNdg3w6QIsmbN8ukg2FRqNDnmUydpfrLRSRkSUxB9u30ZWQLI0wdQVFEzJCIBRM08Q2MrIi9ldtdE1Q8mxMInr7+xhKSoQ3/wqbasJCvYTnlkiFTprnaJrCsxeOkaVTlhoeajJmOu1x8XqPl6/DVy/t88VPa/zCb6vsjyMeqit85vES1mKVzetXaR9/mGh6gFv2cMyUEysr/Jvn32R1YZ3f+ZPL/Idfeozx/p6krF2uUXYU/DRjkuyDZlEur8pswCtZ6LqKrqmYhiYjh6UJJoPbqIZOvW6gJBFhdDC/0ypw5kSHvd6AvYOZy97YnAmJazdvcXBwQHd/dvxBeHdf8Ad/diQVPcc9PHXQP6Lr829tynF/PGLz8qXDc+6GyHxEMsBzipVVMdRcfm1aJpalMxzPKjS1ko1rFqVBaLUX5qf0a8b4i+PhUMbaWtklmI45vtDk5tYOywsdtna6fOmlLu/eHBOFKestwY+dc/jP3wj53PmMF65DBIymgpVSxOmzjzCeTJn4MVEUsbJ2Fl3T+Y3fv8ybNxL+9XMPYeomo0jQaDZR8pQ8jeSnUAS6miOyAN0wZYWz+LTsEkalTZbn1MoOuprJ7eC6lkyCCibO5bT+mXZbWGjEcYrnNbh1e18m63vdHpZj88ffusbV2xGmpiO0nHLJIE0Tyobg5z5ps7TY5t+fyvntP9zijW0Qms6l2xMW6mXiMMQJQrz9CY1qnc993OMnnjqNYZj4sYIdZrjVMkpWaO+YaLKJiELSWOoUFFVgVzsYpTq5KKqSKZrrkIUpesWVBidxjOuaxHF+H5SOfUmLq5u7nFw5qkxs7cyEw1LL4fT6sjxnmmjsjXM2d2fX3MGTZyyePHVUcL5+u0+5cjRXgafOziod3e5s3hNnH8JorsnvoskBpt24M90hRr1d8sgnmw5Igil5GmIVSk/TUTUNy55JU8s05lthLQ9klaPsWEyTlK+/vS3HbLvKQq1Oq6yxu99jOhng1VoMQh9PVSk1qijlBt1JTNn1uLi1wyPHbLqDhP7bNwmEy62RQsnMcUp9TMtDt9v0fZ/m4jHQTAzTIk98dKeMW24Sj3dldNDNnMkkYNq/Sbl+ksSf4JTLqGRopk0cTCXNVdUgi0NEXkhhZz6Dg0jD0BXGqYahFdp4laRQUMEUQwdFxLIAt9WLGSYG9ZrNhYceZ+PdiwxVnVfe7fPjnziF5g25tNXDzw0Zw1faBn0/kZq8UHIbN6/TqDVJ4wRveR1TT4imY5lg5GkiS0lpFqAqgiwJEVmRYebSK5tFhSXLEYaBUHTsWh0RBajkpKqKoqWkWTofpbW7+h6LnY6kUqU6k3sFVhabHF9s8PSjs3RxpLW5vDWAyhIbyazK8eIr35LndqfvV4UnlmaU3hnMKiNeo4Vizry3u/ooZrmO6r6f9gWiYDaP4cyeY9LrEgVHEaCAbloyfBmGJSugujEnpUUuyLKMUr3KNExIkxSRjXB1EyEidvtjGtUSu6OQ0F7FLtWJGi0qzRr27gjPXmb3nVd458rWe7IvJ0hSPvZwhUs3tmhUq9RbDeqtGqkQNE8sc2VzwIWlUP5oGC56uY3p3GI6chgcDAjvVI6mY0lft1RBMQoDDeorHVS1kDA52XRIlAqEYiDUOQ1WC5rkGQmmdI3tpWWCwOfYYpO2m3N1q8/LV3zZD1JVwcFOlzg3eePqNvVmB7/oPyUgTJfuJAPTQddSbvQTHjl5gmmY8vp2jlY2WHQLSenQWXa4vtVjaWUVWzNAMUgCnzz1cezCmhw/gSBEhijbmpDHQwyvTDTcx212ZNlIL+pkhgFpQhoWFL9PlL0ZhVq1I0rfwdhPmAQRaQbj0ZB6tUYYRly5+C2CfBb84zQlnE5oLh9n6eTZO5dKfO3NW7y9NeHS7SNqeguzbXIHhjPbUgWSmbTHPdIvh0jDCVkSIER6OKbq5nxOS1N0hGlgFhp6FJFPBaIoWWgpcZwwnkakiaBUqWAZpvSSmqqSxyEaOefOnuXb3/42sV7Bn+yxfPIh+onNyxsBv/BTP8qv/ov/Qt0d8ebFd3F0jbJr0lxc5Gtf+qeoUkFlBPvXEIqKLmLyPMe0NIwgI0phOoFSJSOc7su000kDUt+RxUCleE5dl6VgRD6fwcW+0lWb4STA9BqyQF5MVAR0RVEoey6qqqOqKmmaIdKQsKjUoZDGMWEUc+H8eSZ+xNWrl+mNQs48dgGvXOPF6wnbO/tcDWMsAStNi/W1FvVKmb/0+V/kj37zZ4luvkrU2yD2+/h+lzwvqJxRbFmhIPdr8YNH0yG2t0AuFNnWKXJDw7ZRVFV68uKHum9Kp0kkA3pR2inSMts0SOIZt+IklCGjSCpcy6DiWix2miy266jRrGJx/sLHWTt9VAW5eRDwyFPPQDqj8fUdn69/a5P/9tW3JBUnN79BNNw6pKVuHNW037ttsT0PkftFWfg9rt+FXKSomj6fln6ZyRfTJCSLIyzHmyXl4QTdtGe/YiHOswSz0LUFfeRoThEoiyqHa+s0Ky5FTd1WAjS7hqEbGKpCq2JxzEtYbldIpwOGk1g6uMfPNvi9f/mrpFe/gqbZxH6PXCRE4QDdUEkzId//kDpAAVNHppooKSL15TVF18L0yuRpPHuiTMxH6YISumYgsoiofxtUHc20iEWG6VZlA9uUBb1Uhi/HLCSdSxKOENFA1qurmkq1ZVItubxzo8swzMimGWFo0GzYfPL8Mp//kTVEJji3WqdUKpG/9jsc9LdoexVENiEKBtLIIMxlgVBoRYcRLBvyFNnb0gvTREI22cEotWRqqZeb8sfOxP1QOi9ynSMU2tWwXbJgiK7N9LFj2VKvFijeGqhXXRYbHu3aLEc5f2LWQbRNTbJEiJzRaMje3j697vbh5IsnTlI++IY8blVmNew4Hsnj5C76Fij6Undg2Uc6XbVnRcXJ3jZ+d5vIH0vVNVe29PeytvLPtW1RpGiFrFNIcaoNUr9Hudoiz0NpbJGOWZaKrYNtunQaListj088fkrG8fFoRHOny1979nRBeBm+fut3X6Vqw2pTUDVSTp1eQ7v8vxBhX55TxB5VpLheG3+yK1PBXFHQTQ0lTil+6ySSjhgFIbeVEAFKHmNaZXTbnq2y7VGcPJfBBVTNlB65mNS2LbkvLMNCV3J53GmXqXg6jYrNaqtMo1FQPZFhKklTSo7H7nSX1dUV2U/K44hBf5df/+XPyDnVNEYnI9m/TJz5slJRODKha4T+gQxJhXqKk0K7C5kXa7olhZBmTOUeLTqRChqK4qApRe82JA9zjIqJCIYIo/Avc+KX0tZd5AH3vQ5g2T1qdJ85PtPNnusQF52JIGLvoEcYhIzGY3mnSuWo3nwHeXokDgpY1dm7IyKeyGPdmNG6EDT6TL9IaGYLw2ximFUswyPLZvNYZp0oHssuSRGKCoUV+2PC0XD+FS7wi/mS8u9aiSgS8SLHXG2WyYXKaq0ozQrG01AKh6IhXi3ZGJrKYDyh4rnkGpRrdZnuFSzR3TJt2yETCrpukEUTNC1HsSsQDcmzmBxl5oQUpei7SadUELe4vviXh1topouhaIUfxaCO5dRlAU9THRS5/QSKTDNN0iSZf4XvIMg03FIh9BfJVJcw1zEdD9utUKuVidJMtjqL3nBvOKLdaEvqHXT3cbwaim5J4TLo7qJoFnEUo2iG9PrFWwK6V2RLFaxKW9I1EbkcT6IATSucnZgJjbSodhTGF6vqU6iRJJsSR3386T5ROCTwB7LaSRrJ8pDh2Pdv8M/3VeXzm5HSH4cMpzHVypGQbbc7dFp1Wo3vbrusnDjJrVuzV2GLSoRbrpFGIa5Xkv6hgGbNqPudiIIuhuOSREet00qpRBIWTqqEaZTlytabp7CsEiVvlk4a5qzBnrwnRHL/Pil9Nz53tSf39FcrnpgEOUvtitynRTei2DdFEu7YLtVag8l4gOO4eK5LkhTFuCLjK5MFE/luSOFI0rygbyEmVIRmy9chdKvGqPuWDGFFjayoWWkC2V+OlCnVWlMmB0WKmhRpYthHVW1SVceyy2R5LJ2bdLgil77i/wDK0BTRj9OIowAAAABJRU5ErkJggg==";

      return {
        id: "nishiowoDectalk",
        name: Scratch.translate("KonTalk Text to Speech"),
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

  Scratch.extensions.register(new KonTalk());
})(Scratch);
