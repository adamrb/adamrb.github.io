---
title: Song recommendations for YARG
description: My fork of YARG, the open source Rock Band style game, recommends songs from what you play and how well you play them, and has a card screen for rating songs with the strum bar.
tags: [project]
featured: true
image: ../../assets/projects/yarg/for-you.png
imageAlt: YARG's music library with a For You row of eight songs and an At Your Level row below it
links:
  - label: Code on GitHub
    url: https://github.com/adamrb/YARG/tree/song-recommendations
  - label: Linux test build
    url: https://github.com/adamrb/YARG/releases/tag/smart-rec-v0.11
---

[YARG](https://github.com/YARC-Official/YARG) (Yet Another Rhythm Game) is an open source game in the style of Rock Band and Guitar Hero, written in C# with Unity and licensed under LGPL-3.0. I play it with a guitar controller on a Linux PC. My library has thousands of songs in it, and I was spending more time looking for the next one than playing.

YARG has a list of 10 recommended songs at the top of the music library. At most one is from the ten most played songs, one more is by one of those artists and the rest are [picked at random](https://github.com/YARC-Official/YARG/blob/275e9a13/Assets/Script/Menu/MusicLibrary/RecommendedSongs.cs). I made [a fork](https://github.com/adamrb/YARG/tree/song-recommendations) that picks them from your profile's own history.

The screenshots here are from a small test library with made-up scores.

## Four rows of recommendations

The list is now four rows:

- **For You** is the songs it thinks you'll like most, as long as it predicts 85% or better. One spot is for something it's less sure about.
- **At Your Level** is songs you should get 95% or better on.
- **Next Step Up** is 85% to 95%, easiest first.
- **Challenge** is 65% to 85%.

![The Next Step Up and Challenge rows in the music library](../../assets/projects/yarg/next-step-up.png)

The prediction comes from a [skill model](https://github.com/adamrb/YARG.Core/blob/smart-recommendations/YARG.Core/Song/Recommendations/SkillModel.cs). YARG rates each instrument in a song from 0 to 6 for intensity. The model adjusts that for the difficulty you play on and the song speed, then fits one skill number to your scores. Older scores count for less, about half as much after 60 days. If you've already played a song on that instrument and difficulty, your last result is 60% of the prediction.

An artist only shows up once across all four rows, and there are limits on how many songs come from one genre. Anything you've played in the last two days is left out. Selecting any row's header picks new songs for all four.

## Learning what you like

Each profile gets its own [preference model](https://github.com/adamrb/YARG.Core/blob/smart-recommendations/YARG.Core/Song/Recommendations/PreferenceModel.cs), a logistic regression with L2 regularization that's trained in the game. It learns weights for artists, genres, decades, charters and sources from the songs you've played or rated, plus a sample of songs you haven't touched as weak negatives.

Coming back to a song on another day is the strongest signal. The first play is worth 0.4 and each return is worth 1, up to four of them, or 1.5 if you scored under 85% the time before. A favorite is worth 1.5. Quitting in the first half of a song takes off 0.6, and quitting later takes off 0.2. A low score by itself doesn't count against a song.

YARG didn't save when you quit a song, so my fork does. Quits and ratings go in their [own SQLite database](https://github.com/adamrb/YARG/blob/song-recommendations/Assets/Script/Recommendations/RecommendationStore.cs), separate from YARG's scores.

## Rating songs with the strum bar

Song Swipe is a way to rate songs without playing them. It shows one song at a time on a card and plays its preview. Strum down to like it and up to pass. Yellow adds it to your favorites, green plays it now and orange is undo.

![A Song Swipe card for My Friends Over You by New Found Glory, labeled "Fans of Sum 41 play this", with Pass and Like buttons on either side](../../assets/projects/yarg/song-swipe.png)

The cards rotate between songs the model thinks you'll like, songs it isn't sure about and songs it expects you to pass on. It retrains in the background as you answer. A pass hides the song from the recommendations until you play it or change your rating.

You can go back over your ratings on a review screen, which puts the likely mistakes first. It splits your ratings into five groups, trains a model without each group and sorts the ratings by how much they disagree with it.

![The review screen, showing a song that was liked, with the heading "Likely mistakes first"](../../assets/projects/yarg/review-ratings.png)

## Mapping songs by who listens to them

If you've never played or rated two rock bands, their genre and artist weights say about the same thing. To tell their songs apart, the game ships with a map of 87,293 songs, where songs that the same people listen to are close together. That's also where the "Fans of Sum 41 play this" label comes from.

I built the map from the [ListenBrainz](https://listenbrainz.org/) statistics dump, which is public domain (CC0) and has the top tracks for about 64,000 people. A [Python script](https://github.com/adamrb/YARG/blob/song-recommendations/Tools/SongMap/build_song_map.py) turns it into a matrix of users and tracks and factors it with alternating least squares, using the [implicit](https://github.com/benfred/implicit) library. Each song ends up as 32 numbers. The file is 7 MB compressed, and everything runs offline.

The preference model learns a direction on that map along with the other weights. It also learns from whether a song is on the map at all. I liked 73% of the songs I rated that were on it, and 6% of the ones where it didn't have the song or the artist.

I left every tenth ListenBrainz user out of the map and used them to test it. The model gets a few of a person's songs and has to find the rest of them in my library. The four rows hold up to 24 songs, so I measured recall in the top 24. It's 0.31 when the model's given five songs and 0.37 when it's given 20. On 150 of my own ratings the cross-validated AUC is 0.85, so it ranks a song I liked above one I passed on 85% of the time.

## Trying it

There's a [Linux test build](https://github.com/adamrb/YARG/releases/tag/smart-rec-v0.11) on my fork. It keeps its settings and scores in a separate folder from the regular game. The model itself is plain C# in [YARG.Core](https://github.com/adamrb/YARG.Core/tree/smart-recommendations/YARG.Core/Song/Recommendations) with unit tests, and it doesn't depend on Unity.

I haven't opened a pull request with YARG yet. The code is one commit on top of their dev branch, on the [song-recommendations branch](https://github.com/adamrb/YARG/tree/song-recommendations).
