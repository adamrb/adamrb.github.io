---
title: A bark detector that closes the blinds
description: ESPHome firmware for a $32 ESP32-S3 stick that recognizes barking on the device, so Home Assistant can close the blinds when our dogs start barking at something outside.
tags: [project]
featured: true
image: ../../assets/projects/bark-detector/dogs.jpg
imageAlt: Our two dogs sitting on the living room rug and looking up
links:
  - label: Code on GitHub
    url: https://github.com/adamrb/bark-detector
updated: 2026-12-31
---

Our dogs bark at whatever they can see out the living room window. This closes the blinds when they start and opens them again 3 minutes after the last bark.

It runs on an [M5Stack StickS3](https://www.amazon.com/dp/B0GWHN8HK3), a $32 stick with an ESP32-S3, a microphone, a small screen and 8 MB each of flash and PSRAM. It runs [ESPHome](https://github.com/esphome/esphome) and it's also a [Bluetooth proxy](https://esphome.io/components/bluetooth_proxy/) for Home Assistant. The barking is recognized on the stick, and unless you turn on clip saving the audio doesn't leave it.

## Recognizing a bark

Talking and coughing near the microphone are as loud as a bark across the room, so a volume threshold isn't enough. I trained a model with [microWakeWord](https://github.com/OHF-Voice/micro-wake-word), which is normally used for wake words like "Okay Nabu". ESPHome can already run those models, and this one's wake word is a bark.

The microphone goes through an ES8311 codec at 16 kHz. ESPHome turns the audio into a 40-band spectrogram and the model scores it every 30 ms. The model is a 61 KB int8 streaming MixedNet. It's trained on barks from [FSD50K](https://zenodo.org/records/4060432), [UrbanSound8K](https://urbansounddataset.weebly.com/urbansound8k.html), [ESC-50](https://github.com/karolpiczak/ESC-50), [AudioSet](https://research.google.com/audioset/) and [DogSpeak](https://huggingface.co/datasets/ArlingtonCL2/DogSpeak_Dataset), with speech, music and household noise as the sounds to ignore.

A bark counts when the average of the last three scores is over 97%. ESPHome's wake word component waits a full second before it can trigger again, which is too long for a dog, so my copy of it waits 0.3 seconds. The stick reports at most one bark a second.

The screen shows whether it's listening, how many times they've barked today, a graph of the sound level and how long until the blinds open again. These pictures are the stick's display code running on a computer with example data.

![The status screen, with the bark count and a graph of the sound level](../../assets/projects/bark-detector/screen-status.png) ![The screen when it hears a bark](../../assets/projects/bark-detector/screen-woof.png)

## Detecting a barking fit

The blinds close on a barking fit and not on each bark. Barks that come quickly run together and the score doesn't drop between them, so counting them doesn't work well either. A fit is either of these:

- In the last 5 seconds, one peak over 97% and a total of at least 1.6 seconds over 50%.
- In the last 8 seconds, at least three separate spikes over 60%.

The 97% and the number of spikes are settings in Home Assistant, so I can change them without reflashing the stick.

## Closing the blinds

The stick sends Home Assistant one event for a bark and another for a fit. The [automation](https://github.com/adamrb/bark-detector/blob/main/home-assistant/bark_blinds.yaml) closes the blinds on a fit and starts a 3 minute timer. Any bark while the timer's running starts it over. When it runs out the blinds go back to where they were.

## How much it catches

It misses a lot of barking. On 226 YouTube clips of barking fits, timed by people for AudioSet, it catches 40% with the first rule and 46% when I add the second one set to six spikes in 10 seconds. Out of 6,056 clips without a dog, four set it off with the first rule and 10 with both.

![Chart of the share of barking caught on YouTube clips and in our house, for three settings, with 95% intervals](../../assets/projects/bark-detector/caught.png)

It does better at our house. I have the stick save short clips to my own computer, and I played those back through the model with different settings. With three spikes it caught 13 of the 20 barking sessions I had then, and it took about 2 seconds. Since I changed it to three there have been 59 more and it catches 46 of those. In 522 sessions without a dog it went off once. Those numbers are a little high, because a session only exists if the stick noticed a sound.

I haven't tested three spikes on the YouTube clips.

## Building one

The [repo](https://github.com/adamrb/bark-detector) has the firmware, the model, the Home Assistant automation and the training scripts. The code is GPLv3 or later and includes a modified copy of an ESPHome component. The model is CC BY-NC-SA 4.0, which is the license on the DogSpeak recordings. It should work on other ESP32-S3 boards with PSRAM and a microphone if you change the pins and the codec, power and screen setup, but I've only used the StickS3.

The firmware in the repo is a cleaned-up copy of what's on my stick. It builds, but I haven't run that copy on a stick yet.
