---
title: Broadside, a two-phone naval game that works offline
description: An Android game where two phones play each other directly over Bluetooth or Wi-Fi. It doesn't need internet, an account or a server, and a match picks up where it left off if the connection drops.
tags: [project]
image: ../../assets/projects/broadside/match.png
imageAlt: The same match on two phones. One player is aiming at F2 and the other phone shows the crosshair on F2.
links:
  - label: Code on GitHub
    url: https://github.com/adamrb/broadside
---

Broadside is a sink-the-fleet game for two people in the same place. Each of you opens it on your own phone, and the phones talk directly to each other, so it works without internet or cell service. There's no account or server, and there's no computer opponent.

It's written in Kotlin with Jetpack Compose, runs on Android 12 and up and is MIT licensed. The screenshots are from two Android emulators playing each other.

## The game

Each player places five ships on a 10 by 10 grid: a carrier (5 squares), battleship (4), cruiser (3), submarine (3) and destroyer (2). You drag a ship to move it and tap it to turn it. The first player to hit all 17 squares wins, and the loser shoots first in the rematch.

![Placing the fleet, with the switch between Classic and Salvo](../../assets/projects/broadside/placing.png) ![The end of a match, won in 37 shots](../../assets/projects/broadside/victory.png)

While you wait for your turn, your phone shows which square the other player is aiming at.

The [rules, messages and game engine](https://github.com/adamrb/broadside/tree/main/app/src/main/kotlin/io/github/adamrb/broadside/game) are plain Kotlin with no Android code in them. The tests play two engines against each other, drop messages at random and rebuild the engines from their saved state partway through.

## Connecting the phones

There are two ways for the phones to connect, and the app searches with both at once:

- **[Nearby Connections](https://developers.google.com/nearby/connections/overview)** is part of Google Play services. It uses Bluetooth, BLE and Wi-Fi without needing a network, and it encrypts the connection. Both phones advertise and search at the same time (the `P2P_CLUSTER` strategy), so nobody has to host.
- **Wi-Fi** is for when both phones are on the same network or one is the other's hotspot. They find each other with DNS-SD (`_broadside._tcp`) and open a TCP socket on port 47800, or any free port if that one's taken. It isn't encrypted, and it doesn't need Google Play services.

If a phone shows up on both, the match goes over Wi-Fi. Some guest networks let phones see each other but block the connection, so if it can't connect within 5 seconds it uses Nearby Connections.

## Picking up a dropped match

If the connection drops, both phones search again on both links and continue with whichever one connects first. Each phone saves the match before it sends a message that depends on it, so you can also close the app and resume later.

![Looking for the other phone after Bluetooth was turned off](../../assets/projects/broadside/reconnecting.png) ![The home screen with an unfinished match to resume](../../assets/projects/broadside/resume.png)

When they reconnect, each phone sends every shot that has landed on its own board. That fills in any answer that got lost. A shot that never arrived counts as not fired. Whose turn it is comes from the number of turns each player has taken, so both phones get the same answer.

## Salvo

Salvo is a second set of rules. You get one shot for each ship you still have, pick all the squares and fire them together. The shots go out as one message and the results come back as one.

![A Salvo turn on both phones, with four squares aimed](../../assets/projects/broadside/match-salvo.png)

## Cheating

Your ships stay on your phone until the game ends, except for the ones that have been sunk. Your phone decides whether a shot was a hit, and it refuses shots out of turn, repeated squares and the wrong number of shots in Salvo.

The other phone is trusted to answer honestly. There's no cryptographic commitment to where the ships are, so someone who modified the app could report a hit as a miss.

## Trying it

There's no download yet, so you have to build it. The [README](https://github.com/adamrb/broadside#build-and-install) has the steps, and the same APK goes on both phones.

I've played it on two Pixels. The version on GitHub has fixes from after that and has only run on emulators so far. I haven't measured the Bluetooth range or the battery use.
