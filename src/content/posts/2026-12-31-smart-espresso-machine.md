---
title: Adding an e-ink display and Home Assistant to my Rocket R58
description: I put an ESP32 in the display cable on my espresso machine and built a tablet app that shows pressure, flow and weight as I pull a shot.
tags: [project]
featured: true
image: ../../assets/projects/espresso/machine-and-tablet.jpg
imageAlt: An e-ink tablet showing brew and steam temperatures, standing next to a chrome Rocket espresso machine with a scale on its drip tray
links:
  - label: Bridge code on GitHub
    url: https://github.com/adamrb/rocket-bridge
  - label: Circuit board design
    url: https://github.com/adamrb/rocket-bridge/tree/master/hardware/bridge-board
  - label: Tablet app
    url: https://github.com/adamrb/espresso-deck
  - label: Pressure gauge integration
    url: https://github.com/adamrb/ha-bookoo-em
---

I bought my [Rocket R58 Cinquantotto](https://www.seattlecoffeegear.com/pages/product-resources/rocket-espresso-r58-cinquantotto-espresso-machine-product-guide) in 2021 and had it on a smart plug. All I could do from Home Assistant was turn it on and off. The settings were only on the little touch screen that sits next to the machine, and the weight was on my [Acaia Lunar](https://acaia.co/products/lunar_2021), down under the cup.

![The Rocket with its stock touch screen on a small stand next to it, showing the brew and steam boiler temperatures](../../assets/projects/espresso/stock-display.jpg)

![A shot in a glass cup on the black Acaia scale, on the drip tray of the Rocket](../../assets/projects/espresso/before.jpg)

I wanted to change the settings from Home Assistant and see everything about a shot on one screen while I was pulling it.

## Putting an ESP32 in the display cable

The cable that goes to the machine's screen has USB connectors on it, but the Rocket uses it for 5 V power and serial at 115200 baud. The screen is a DWIN touch display that runs their DGUS II protocol, with a Modbus CRC-16 on each message. The board in the machine sends on D+ at 5 V and the screen sends on D- at 3.3 V. About every 160 milliseconds the board polls the screen to see if a button's been pressed. The messages are documented in the [protocol notes](https://github.com/adamrb/rocket-bridge/blob/master/docs/protocol.md).

I put an ESP32-S3 in the middle of that cable, running [ESPHome](https://github.com/esphome/esphome). It reads what the board sends, and if I want to press a button it sends back the reply the screen would've sent if I'd pressed it. The rest of the time the stock screen is connected straight through, and if I unplug it the ESP32 answers for it. Both data lines go through ADuM1201 digital isolators, so the ESP32 doesn't share power or ground with the machine. I didn't have to open up the machine and the Rocket's firmware still enforces its own limits.

![The bridge behind the machine, with loose jumper wires running between the ESP32, two isolator boards and the USB connectors](../../assets/projects/espresso/bridge-installed.jpg) ![The same parts on the counter, an ESP32 dev board and adapters joined by a tangle of colored jumper wires](../../assets/projects/espresso/jumper-wires.jpg)

It was about $50 in parts: an [ESP32 dev board](https://www.amazon.com/dp/B0CKXJLP4B), two [isolator boards](https://www.amazon.com/dp/B0725BJMTQ), a [voltage regulator](https://www.amazon.com/dp/B089MZM12H), [USB connectors](https://www.amazon.com/dp/B0F5M93Y3X) and a lot of [jumper wires](https://www.amazon.com/dp/B01EV70C78). The code, parts list and [wiring diagram](https://github.com/adamrb/rocket-bridge/blob/master/docs/wiring.png) are in the [rocket-bridge repo](https://github.com/adamrb/rocket-bridge).

## Controlling it from Home Assistant

With the bridge in place I can see both boiler temperatures, whether the heater's on, the status of the water tank and the shot timer in Home Assistant. I can adjust the temperature, turn the steam boiler on and off and control eco mode and power.

![Home Assistant dashboard with the machine's boiler temperatures, warm-up graph, heater, pump and controls](../../assets/projects/espresso/home-assistant.png)

Home Assistant turns the machine on as part of our good morning routine and shuts it off 20 minutes after the last shot. I estimate that saves about 250 kWh a year compared to the fixed schedule I had it on before. The [dashboard and automations](https://github.com/adamrb/rocket-bridge/blob/master/docs/dashboard.md) are in the repo too.

## Adding the e-ink tablet

For the screen I bought a [Bigme B6](https://www.amazon.com/dp/B0HKFZF3MV), a small color e-ink Android tablet. I unlocked it with [mtkclient](https://github.com/bkerler/mtkclient), rooted it with [Magisk](https://github.com/topjohnwu/Magisk) and set it up to boot straight into my [espresso app](https://github.com/adamrb/espresso-deck). I can update the app over Wi-Fi and leave the tablet at the machine.

![The tablet next to the machine while it's off, showing the time, the last shot and a Turn on button](../../assets/projects/espresso/tablet-idle.jpg) ![The tablet during a shot, showing weight, time, flow rate, ratio and a graph](../../assets/projects/espresso/tablet-shot.jpg)

When the machine's off, the tablet shows the time, my last shot and a button to turn it on. During a shot it shows the weight, time and flow rate with a live graph. It's on its stand in these photos, but now it's attached to the front of the stock screen with command strips.

The app is a Python server and a web page, and the tablet shows the page full screen in a small Android app. The weight comes from the Acaia over Bluetooth. The ESP32 runs ESPHome's [Bluetooth proxy](https://esphome.io/components/bluetooth_proxy/), so Home Assistant connects to the scale through it. Home Assistant tares the scale as soon as the shot timer starts.

## Replacing the jumper wires with a board

I had a custom board made to replace all of the jumper wires. It uses an ESP32-S3-WROOM-1 module and one six-channel ISO7762 isolator in place of the two ADuM1201 boards. It has sockets for the machine and the stock display, USB-C power in and a USB-C port that charges the tablet. The stock display keeps working if the ESP32 fails.

![The custom green circuit board, with labeled sockets for the machine, display, tablet, power and sensors](../../assets/projects/espresso/custom-board.jpg)

AI coding agents wrote the code and laid out the board in KiCad. I decided how I wanted it to work, wired it up and did the testing at the machine. I didn't want to solder the whole board so I ordered it fully assembled from [PCBWay](https://www.pcbway.com/) for about $160 including shipping and duty. The [board design and case](https://github.com/adamrb/rocket-bridge/tree/master/hardware/bridge-board) are in the repo, along with its [firmware](https://github.com/adamrb/rocket-bridge/blob/master/rocket-bridge-revd.yaml), what it cost and how to order one.

## Adding a pressure gauge

I have a [LUCCA flow control paddle](https://clivecoffee.com/products/lucca-e61-flow-control) on the group, and I turn it by hand during the shot. It sets how fast water gets to the coffee, and the pressure I get depends on that and how much the puck pushes back. I decide how long to preinfuse and when to open it up to build pressure, and I typically ease it back down toward the end.

I added a [Bookoo Bluetooth pressure gauge](https://www.amazon.com/dp/B0DP4PRLNS) so the tablet can show and record the pressure along with the weight and flow rate. It connects to Home Assistant with an [integration](https://github.com/adamrb/ha-bookoo-em) I put on GitHub.

## Following a pressure profile

A pressure profile sets the pressure to aim for at each point in the shot. The tablet has a library of them, like the one on a Decent.

![The profile library on the tablet, with a small pressure curve for the coach's choice and each profile, including Londinium, Cremina and Best overall](../../assets/projects/espresso/deck-profiles.png) ![The Best overall profile, which goes from 4 bar at the first drip to 8.4 bar and eases down to 6.8](../../assets/projects/espresso/deck-profile.png)

There are 13 profiles, taken from the ones in [Decent's app](https://github.com/decentespresso/de1app). A Decent runs the profile for you. On mine the tablet draws the curve and I follow it with the paddle. Some of Decent's profiles go by flow instead of pressure, so those are only roughly the same. Decent's app is licensed under GPLv3 and mine is MIT, so I left their profiles out of the repo. The version of the tablet app on GitHub comes with eight simpler ones instead.

I can pick a profile or let the AI coach, which runs on Claude, choose one and adjust it for the coffee. For the bag of Gesha I'm on now, it started with Best overall and lowered it to 2 bar until the first drip, a climb to 7 bar and then a slow decline.

![The shot screen at 30 seconds, holding 7.1 bar with 19.4 grams in the cup](../../assets/projects/espresso/deck-live-30.png) ![The shot screen at 40 seconds, showing 6.2 bar, 39.4 grams, 1.9 grams per second and a graph of the shot against its target pressure](../../assets/projects/espresso/deck-live.png)

The dashed line is the profile and the orange line is my shot. The boxes show where the pressure should be now and in 3 seconds, so I have time to react. The chart counts from the first drip, because how long preinfusion takes changes from shot to shot.

My first shot with it was 18 g in at 203°F and 48.4 g out in 45 seconds. It was at about 2 bar at the first drip, 20 seconds in, went up to 7.1 bar and came down to 4.7 by the end.

## Rating shots and deciding what to change

When the shot's done I can rate it Bad, Average, Good or Amazing and add tasting notes. The coach takes the full curve, the profile I was following and my rating for every shot on the bag, and suggests one change for the next one. I can tap Ignore if I don't want to try it.

![The rating screen after the shot, with Bad, Average, Good and Amazing buttons and a list of tasting notes](../../assets/projects/espresso/deck-rating.png) ![The tablet's home screen with a suggestion to grind finer to 1.8 and keep the same 7 bar curve, next to an Ignore button](../../assets/projects/espresso/deck-suggestion.png)

It compares how each shot ramped up against the others from the same bag. I also gave it espresso research on flow profiling, temperature and grind, including how Decent and [Gaggiuino](https://github.com/Zer0-bit/gaggiuino) machines do it. The [notes and sources](https://github.com/adamrb/espresso-deck/blob/main/server/knowledge/espresso.md) are in the repo.

## What's left

The water level on the tablet is an estimate. I figure I get about 11 shots out of a tank and I tap the gauge to mark it full when I refill it. That doesn't account for steam or hot water. I've bought a [laser distance sensor](https://www.amazon.com/dp/B07XXTMRR2) that plugs into the board, but the tank slides into the machine with very little clearance on the sides, so it'll have to go on the lid.

I'd also like a sensor on the flow control paddle so I can track where it is during a shot, and maybe a motor to turn it. This is a render of the sensor design. I haven't printed it yet.

![A render of the group head with a thin sensor ring fitted under the flow control paddle](../../assets/projects/espresso/paddle-render.jpg)

I've only tested this on my R58. It connects to the electronics in an appliance that runs on wall power and could affect the warranty. The code is all on GitHub under the MIT license. The bridge and the board are in [rocket-bridge](https://github.com/adamrb/rocket-bridge), the tablet app is in [espresso-deck](https://github.com/adamrb/espresso-deck) and the pressure gauge is in [ha-bookoo-em](https://github.com/adamrb/ha-bookoo-em). You can try the tablet app in a browser with made-up shots, without a machine.
