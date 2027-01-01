---
title: Reading an EGO Nexus power station over Bluetooth
description: The screen on my EGO Nexus died and EGO discontinued the app for it, so I wrote an Android app that shows the charge, time left and watts on each AC outlet over Bluetooth.
tags: [project]
image: ../../assets/projects/nexus/nexus.jpg
imageAlt: An EGO Nexus power station with four batteries installed and more next to it
links:
  - label: Code on GitHub
    url: https://github.com/adamrb/nexus-monitor
---

I have an [EGO Nexus](https://egopowerplus.com/media/productattach/1/8/18-1112_ego_pst3040_manual_na_v1.pdf) (PST3040), a 2000 W power station that runs on the same batteries as EGO's lawn mowers. The screen on mine died, so there was no way to see how much charge was left or how much power it was using. EGO [discontinued the app](https://egopowerplus.com/faqs) that could read it at the end of 2024, and the Nexus can't be paired with the new one.

It still talks over Bluetooth, so I wrote an Android app that reads it. It's Kotlin and Jetpack Compose, runs on Android 12 and up and is MIT licensed. It doesn't need an account or internet access.

![The main screen, with the charge, time left and power going out](../../assets/projects/nexus/dashboard.png) ![Further down, with the power history, each battery and the outlets](../../assets/projects/nexus/batteries.png)

## The protocol

I worked out the protocol from EGO's retired Android app. The Nexus uses the Bluetooth LE service `fff0`. It sends data as notifications on `fff1` and takes commands on `fff2`. There's no pairing or encryption.

Each packet starts with `55 AA`, then a length, a type, a counter and the data, and ends with a CRC-8/MAXIM checksum. The app sends a greeting and then asks for the status. The reply is 127 bytes split across seven notifications, with the watts and amps for each AC outlet, whether USB is on, the charge, voltage, current and temperature of each battery, the time left and any faults. The whole thing is written up in the [protocol notes](https://github.com/adamrb/nexus-monitor/blob/main/docs/protocol.md).

The app only reads. It doesn't have any code to switch an outlet or change a setting.

## What it shows

The main screen has the charge across all four batteries, the time left and the watts on each AC outlet. It keeps three days of history and charts the last 1, 6 or 24 hours. It asks for a new reading once a second while it's open and every 10 seconds in the background, and it sends a notification at 30, 20, 10 and 5 percent or if the Nexus reports a fault. The Bluetooth side uses Nordic's [Android BLE Library](https://github.com/NordicSemiconductor/Android-BLE-Library).

![The Nexus running an egg cooker, with more batteries behind it](../../assets/projects/nexus/eggs.jpg)

There are two estimates for the time left. One is the Nexus's own, which goes by what it's powering right now. The other uses the average over the last 30 minutes, which works better for something like a refrigerator that switches on and off. It counts the 24 W that mine used on its own with the AC outlets on. With an 8 W load, the batteries were putting out 32 W.

## The simulator

The repo also has a [simulated Nexus](https://github.com/adamrb/nexus-monitor/blob/main/simulator/nexus_sim.py) written in Python with Google's [Bumble](https://github.com/google/bumble). It connects to the virtual Bluetooth in the Android emulator, and the app finds it and reads it like a real one. It can also show a low charge, a dropped connection or a frozen reading, which are hard to get from the real one on demand. The screenshots here are from the simulator.

## Trying it

I've only used it with my own Nexus. I haven't seen it report a fault, and I haven't checked that the USB status is right. The build on GitHub has been tested with the simulator and not with the Nexus yet, because I cleaned it up after I'd been using it.

This isn't made by or connected to EGO.
