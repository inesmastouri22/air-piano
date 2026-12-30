# Air piano

Play piano in the air. A webcam follows your fingers, and famous melodies fall toward the keys as step-by-step lessons.

![Ode to Joy lesson with falling notes and a glowing key](docs/lesson.png)

## Run it

You need Python 3 (or any small web server) and a browser. Chrome works well.

```
git clone https://github.com/inesmastouri22/air-piano.git
cd air-piano
python3 -m http.server 8000
```

Open http://localhost:8000 and click **Turn on camera**.

## How to play

1. Point at a key with your index finger. The key gets a green outline.
2. Tap down quickly to play it.
3. Follow the glowing key. In Learn mode the lesson waits for you.

You can also tap with any finger, pinch, click the keys or notes, or use the keys A to L.

| Mode | What it does |
|---|---|
| Listen | Plays the part for you |
| Learn | Waits until you play the right note |
| Play along | Scores your timing |
| Free play | No lesson |

## Pieces

Jingle Bells, Ode to Joy, Twinkle Twinkle Little Star, Happy Birthday, Canon in D, Swan Lake, Greensleeves, Für Elise, Moonlight Sonata and In the Hall of the Mountain King. Each is a short excerpt, melody only, and some are moved to an easier key.

## How it works

1. **Tracking:** MediaPipe Hands finds 21 points on each hand (`js/tracker.js`).
2. **Smoothing:** a One Euro filter removes the shaking (`js/filter.js`).
3. **Aiming:** the nearest key centre is chosen. Black keys the piece doesn't use are skipped (`js/keyboard.js`).
4. **Tapping:** a quick move down plays the key that was under the finger before the move (`js/gestures.js`).

Everything runs in the browser. The camera picture is never uploaded.

## Tests

```
npm test
```

Needs Node 20 or newer. There is nothing to install.

## Limits

- Good light and a hand fully in the picture matter a lot.
- One camera cannot measure depth well, so a tap is a move down, not toward the screen.
- The tracking was tested with a still photo and simulated taps, not measured with many players.

## Credits

Hand tracking: [MediaPipe Hands](https://www.npmjs.com/package/@mediapipe/hands) by Google, Apache License 2.0. Smoothing: Casiez, Roussel and Vogel, "1€ Filter", CHI 2012.
