<p align="center">
  <img src="docs/assets/readme-banner.svg" alt="ASV — A Silent Voice. Silent speech recognition from jaw-muscle EMG." width="100%">
</p>

<p align="center">
  <img alt="Firmware" src="https://img.shields.io/badge/FIRMWARE-ESP32_·_860_SPS-525252?style=for-the-badge&labelColor=000000">
  <img alt="Backend" src="https://img.shields.io/badge/BACKEND-FastAPI-525252?style=for-the-badge&labelColor=000000">
  <img alt="Frontend" src="https://img.shields.io/badge/FRONTEND-Next.js_16-525252?style=for-the-badge&labelColor=000000">
  <img alt="Model" src="https://img.shields.io/badge/MODEL-SVM_·_5_words-525252?style=for-the-badge&labelColor=000000">
  <img alt="Tests" src="https://img.shields.io/badge/TESTS-46_passing-525252?style=for-the-badge&labelColor=000000">
</p>

<p align="center">
  <code>— SILENT SPEECH RECOGNITION</code>&nbsp;&nbsp;·&nbsp;&nbsp;<code>JAW EMG → WORD</code>&nbsp;&nbsp;·&nbsp;&nbsp;<code>RESEARCH PROTOTYPE</code>
</p>

---

**ASV (A Silent Voice)** recognises words that you mouth without making any sound.
Surface electrodes on the jaw pick up muscle activity while you silently articulate a
word. An ESP32 samples that signal at 860 Hz and a trained classifier turns it into
text. The aim is a communication aid for people who cannot speak aloud.

The current vocabulary is **hello · help · no · yes**, plus a **rest** class for "no word".

> [!IMPORTANT]
> ASV is a **research prototype**, not a finished product. Every layer runs, but the
> model is trained on **one person in one session** and scores **54.3% on held-out
> recordings** (chance is 20%). See [Model card](#06--model-card) and
> [Known limitations](#10--known-limitations) before relying on any result.

---

## Contents

| | | |
|---|---|---|
| `[ 01 ]` [Status](#01--status) | `[ 05 ]` [Backend API](#05--backend-api) | `[ 09 ]` [Tests](#09--tests) |
| `[ 02 ]` [How it works](#02--how-it-works) | `[ 06 ]` [Model card](#06--model-card) | `[ 10 ]` [Known limitations](#10--known-limitations) |
| `[ 03 ]` [Quick start](#03--quick-start) | `[ 07 ]` [Hardware](#07--hardware) | `[ 11 ]` [Roadmap](#11--roadmap) |
| `[ 04 ]` [The app](#04--the-app) | `[ 08 ]` [Data &amp; training](#08--data--training) | `[ 12 ]` [Repository layout](#12--repository-layout) |

---

## 01 — Status

| Layer | Path | State |
|---|---|---|
| **Firmware** | `firmware_arduino/` | ■ **Working.** 860 SPS, interrupt-paced, self-testing, BLE + OLED status. |
| **Acquisition** | `ml/acquisition/` | ■ **Working.** Labelled recording and dataset QA that match the firmware v2 stream. |
| **Model** | `refined_model/` | ■ **Trained.** RBF-SVM on 35 recordings, 5 classes, a single subject. |
| **Backend** | `backend/main.py` | ■ **Runs.** FastAPI loads the refined model and serves predictions on `:8000`. |
| **Frontend** | `frontend/` | ■ **Runs.** Next.js app that calls the real backend. Works on phones and laptops. |
| **Tests** | `tests/` | ■ **46 / 46 passing.** |
| **Datasets** | `datasets/custom_silent_speech/` | □ **Not in git.** Recordings stay on the machine that made them (see [§08](#08--data--training)). |

---

## 02 — How it works

<p align="center">
  <img src="docs/assets/signal-chain.svg" alt="Signal chain: jaw electrodes → AD8232 → ADS1115 → ESP32 → USB CSV stream → FastAPI + SVM → web app → recognised word. A 20 Hz BLE status packet goes from the ESP32 straight to the web app." width="100%">
</p>

1. **Capture.** An AD8232 front-end amplifies the jaw EMG. An ADS1115 16-bit ADC
   converts it, and its conversion-ready pin (`ALRT` → GPIO 27) interrupts the ESP32
   once per sample, so sampling is paced by the hardware at **860 samples/s**.
2. **Stream.** The ESP32 sends each sample over USB serial at **921600 baud** with a
   microsecond timestamp. Bluetooth carries only a **20 Hz status packet** (rate and
   sample count), because BLE can't sustain the raw stream.
3. **Describe.** One recording equals one word. The backend filters the signal, takes
   its envelope, and computes **23 utterance-level features**: energy, envelope shape,
   burst timing and spectrum.
4. **Classify.** An RBF-SVM returns the predicted word, its confidence and the full
   ranking.
5. **Show.** The web app draws the envelope and shows the word, its confidence and
   the top-3 alternatives, then logs it to the session history.

---

## 03 — Quick start

**You need** Python 3.11+ and Node 20+. The ESP32 board is optional: without it you can
still run the app and the backend.

```powershell
# 1 · Python dependencies (repo root)
pip install -r requirements.txt

# 2 · Backend — serves refined_model/ on http://127.0.0.1:8000
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000

# 3 · Frontend — in a second terminal
cd frontend
npm install
npm run dev            # → http://localhost:3000
```

Then open **http://localhost:3000** and click **Enter system interface**.

The app finds the backend at `http://<host>:8000` on its own. To point it somewhere
else, set `NEXT_PUBLIC_ASV_API`:

```powershell
$env:NEXT_PUBLIC_ASV_API = "http://192.168.1.20:8000"; npm run dev
```

Quick check that the backend is up:

```powershell
curl http://127.0.0.1:8000/model/status
# {"loaded":true,"status":"READY","labels":["hello","help","no","rest","yes"],"sampling_rate":860,...}
```

---

## 04 — The app

The interface uses a **monochrome, editorial-brutalist** design system: black ink on
white paper, zero corner radius, hard offset shadows and a faint 56 px grid. Headlines
are set in a serif, labels in a monospaced uppercase face.

<p align="center">
  <img src="docs/assets/design-palette.svg" alt="Design system: #000000 ink, #FFFFFF paper, #F5F5F5 surface, #EBEBEB track, #525252 dim; Playfair Display, JetBrains Mono, Source Serif 4." width="100%">
</p>

### Laptop

The window is used full-width, with navigation in a black left sidebar.

<p align="center">
  <img src="docs/assets/screenshots/laptop-home.png" alt="Laptop: home screen with the 'A Silent Voice.' headline and a black 2×2 navigation grid" width="49%">
  <img src="docs/assets/screenshots/laptop-connect.png" alt="Laptop: device connection screen with Bluetooth/USB tabs and demo mode" width="49%">
</p>
<p align="center">
  <img src="docs/assets/screenshots/laptop-detect.png" alt="Laptop: detection screen with EMG envelope, word buttons and classified-utterance panel" width="80%">
</p>

### Phone

A single column with navigation docked at the bottom. Nothing scrolls off-screen.

<p align="center">
  <img src="docs/assets/screenshots/mobile-home.png" alt="Phone: home screen" width="30%">
  &nbsp;
  <img src="docs/assets/screenshots/mobile-connect.png" alt="Phone: connect screen" width="30%">
  &nbsp;
  <img src="docs/assets/screenshots/mobile-detect.png" alt="Phone: detection screen" width="30%">
</p>

### Screens

| | Screen | What it does |
|---|---|---|
| `00` | **Hero** | Landing page with shortcuts to every section. |
| `01` | **Connect** | Pair the neckband over **Web Bluetooth** (status), open it over **Web Serial / USB** (live samples), or start **demo mode**. It also shows whether the API and model are ready. |
| `02` | **Detect** | Shows the EMG envelope. **Live:** captures 4.0 s and calls `POST /predict_utterance`. **Replay:** classifies a stored recording through `GET /demo/recording`. Displays the word, its confidence and the top-3 ranking. |
| `03` | **Logs** | History of this session's classifications, held in memory only. |

### Layout breakpoints

| Width | Layout |
|---|---|
| `< 768 px` (phone) | 448 px column, bottom nav bar |
| `768 – 1023 px` (tablet) | 672 px column, bottom nav bar |
| `≥ 1024 px` (laptop) | Full window, left sidebar, two-column screens |

### Browser support

| Feature | Chrome / Edge (desktop) | Chrome (Android) | Safari (iOS) / Firefox |
|---|---|---|---|
| Demo / replay mode | ✓ | ✓ | ✓ |
| **USB live mode** (Web Serial) | ✓ | — | — |
| **Bluetooth status** (Web Bluetooth) | ✓ | ✓ | — |

Live classification needs the board plugged into a **laptop** running Chrome or Edge.

---

## 05 — Backend API

`backend/main.py` is a FastAPI server. CORS is open to `localhost` and `127.0.0.1` on any port.

| Method | Endpoint | Returns |
|---|---|---|
| `GET` | `/health` | `{"status":"ok"}` |
| `GET` | `/model/status` | Whether a model is loaded, its labels, sampling rate and channel count |
| `GET` | `/recordings` | Recordings on disk that can be replayed |
| `GET` | `/demo/recording?subject=&label=&rep=&points=140` | One recording's envelope (mV) plus the model's prediction for it |
| `POST` | `/predict_utterance` | Body `{"samples":[…raw ADC counts…],"fs":860}` → `{status, prediction, confidence, ranking[]}` |

Interactive docs are served at **http://127.0.0.1:8000/docs** while the server is running.

---

## 06 — Model card

| | |
|---|---|
| **Model** | RBF-SVM (scikit-learn); LDA and RandomForest were also evaluated |
| **Approach** | Utterance-level: 1 recording = 1 word = 1 sample |
| **Features** | 23: RMS, MAV, WL, ZCR, SSC, envelope stats, burst timing, mean/median frequency, spectral entropy, … |
| **Training data** | 35 recordings · 1 subject · 1 session · 860 Hz |
| **Classes** | `hello` `help` `no` `rest` `yes` |

**Accuracy.** Every number below comes from recordings the model did **not** train on.

| Metric | SVM (chosen) | LDA | RandomForest |
|---|---|---|---|
| Leave-one-recording-out | **54.3%** | 54.3% | 45.7% |
| Repeated 5-fold × 10 | **61.4% ± 16.2** | 50.6% ± 18.8 | 57.7% ± 16.4 |
| Chance level | 20% | 20% | 20% |

**Per-class (leave-one-out).** `rest` is perfect, so the model reliably tells *a word*
from *no word*. `no` and `yes` get confused with each other most often.

| Class | Precision | Recall | F1 |
|---|---|---|---|
| hello | 0.50 | 0.40 | 0.44 |
| help | 0.60 | 0.60 | 0.60 |
| no | 0.33 | 0.30 | 0.32 |
| rest | **1.00** | **1.00** | **1.00** |
| yes | 0.50 | 0.60 | 0.55 |

**Scope.** These results hold for the same subject in the same session only. Moving the
electrodes or switching to a new person needs new recordings and retraining.

---

## 07 — Hardware

**Board:** ESP32 DevKit V1 · **Serial:** 921600 baud · **ADC:** ADS1115 `0x48` · **Display:** SSD1306 `0x3C`

| Signal | GPIO | Notes |
|---|---|---|
| I²C bus A: SDA / SCL | 21 / 22 | **ADS1115 only.** Kept clear so sampling is never blocked. |
| I²C bus B: SDA / SCL | 25 / 26 | **OLED only** (`Wire1`) |
| ADS1115 `ALRT` → conversion-ready IRQ | 27 | Paces the sampling. Without it the firmware falls back to 500 Hz polling. |
| AD8232 `LO+` / `LO-` | 34 / 35 | Lead-off detect (input-only pins) |

Both I²C buses run at 400 kHz. All pins and rates live in
`firmware_arduino/ASV_Firmware/asv_config.h`.

**Firmware design decisions.** Each one fixes a measured problem, so don't revert them:

- The sampler runs on **core 1**, woken by the ADS1115 interrupt. `loop()` on core 0 only drains a ring buffer.
- The OLED has its own I²C bus, because a framebuffer push blocks the bus for ~25 ms (about 21 lost samples).
- Timestamps are in **microseconds**, because one sample period at 860 Hz is 1.16 ms.
- The ADS1115 is driven by **direct register writes**, and the pointer register is cached so each read takes one I²C transaction.

### Flash and check

```powershell
.\tools\asv.ps1 setup                 # one-time: arduino-cli + esp32 core + libraries
.\tools\asv.ps1 ports                 # find the board's COM port
.\tools\asv.ps1 flash -Port COM3      # compile + upload (min_spiffs partition)

python tools/asv_serial.py --port COM3 --cmd t --seconds 10   # self-test → "ALL CHECKS PASSED"
python tools/asv_serial.py --port COM3 --cmd n --seconds 6    # noise floor
```

**Serial commands** are single letters, with no Enter needed:
`h` help · `t` self-test · `i` I²C scan · `m` monitor · `n` noise floor · `s` start stream · `x` stop · `g` gain · `o` OLED · `r` reset · `?` status

The firmware **boots idle** and streams only after it receives `s`.

---

## 08 — Data &amp; training

```powershell
# record 20 reps of one word (repeat per word, plus "rest")
python ml/acquisition/collect_emg.py --subject S01 --label hello --reps 20 --port COM3

# check the recordings
python ml/acquisition/validate_dataset.py

# retrain → writes refined_model/
python ml/refined/train_refined.py --data-dir datasets/custom_silent_speech/raw --out refined_model

# classify a single recording from the command line
python refined_model/predict.py datasets/custom_silent_speech/raw/S01/no/rep005_*.csv
```

Recordings are saved to `datasets/custom_silent_speech/raw/<subject>/<label>/repNNN_*.csv`
as `timestamp_us,channel_0`. This folder is **git-ignored**: raw EMG is personal
biometric data and stays on the machine that recorded it. The app's **replay** mode only
lists recordings that exist locally.

> [!NOTE]
> `datasets/emg_dataset.csv` and `emg_features.csv` are leftovers from an early
> synthetic prototype. The refined model doesn't use them.

---

## 09 — Tests

```powershell
python -m pytest tests -q      # 46 passed
```

| Suite | Covers |
|---|---|
| `tests/test_pipeline.py` | Serial parsing, filtering, preprocessing, feature extraction, inference engine, dataset validation |
| `tests/test_demo.py` | The proof-of-concept hello-vs-rest training and live demo |
| `tests/test_pretrained.py` | The experimental TinyMyo pretrained model: preprocessing, weight loading, leakage checks |

---

## 10 — Known limitations

- **Single subject, single session.** The model has not been shown to work after the
  electrodes are re-applied, or for a different person.
- **Small dataset.** With 35 recordings, the variance between folds is high (± 16 points).
- **The AD8232 is an ECG chip.** It filters to about 0.5–40 Hz, while EMG lives at
  20–450 Hz, so captures are dominated by the envelope. Suspect this before blaming the model.
- **The sampling rate must match.** `ml/config/settings.py` `SAMPLING_RATE_HZ` must equal
  the firmware rate (860 with the `ALRT` wire, 500 without it). A mismatch silently
  ruins accuracy.
- **Only one program can hold the COM port.** Close the Arduino Serial Monitor before
  running any Python tool, and vice versa.
- **Model and library versions.** `refined_model/` was pickled with scikit-learn 1.8.
  Newer versions load it with a warning, so retrain if you upgrade.

---

## 11 — Roadmap

- [x] Interrupt-paced 860 SPS firmware with self-test
- [x] Labelled recording and dataset QA
- [x] Utterance-level model with honest out-of-fold evaluation
- [x] FastAPI inference server
- [x] Web app connected to the real backend, on phones and laptops
- [ ] Multi-session recordings, to survive re-applying the electrodes
- [ ] A dedicated EMG front-end (20–450 Hz) in place of the ECG-tuned AD8232
- [ ] Bilateral (two-channel) capture (see `docs/PRD_bilateral_upgrade_and_roadmap.md`)
- [ ] A larger vocabulary and a per-user calibration flow
- [ ] Text-to-speech output for recognised words

---

## 12 — Repository layout

```
firmware_arduino/ASV_Firmware/   ESP32 firmware (Arduino sketch) — current
firmware/                        older PlatformIO firmware — superseded
tools/                           arduino-cli driver (asv.ps1) + scriptable serial harness
ml/acquisition/                  serial reader, labelled collection, dataset QA
ml/refined/                      utterance features + training for the served model
ml/inference/                    utterance engine used by the backend
ml/config/settings.py            sampling rate, filters, vocabulary — keep in sync with firmware
refined_model/                   trained model + evaluation.json + predict.py
backend/main.py                  FastAPI inference server
frontend/                        Next.js 16 web app (responsive)
tests/                           pytest suites
docs/                            setup guides, hardware notes, audit, roadmap PRD
```

### Documentation

| Guide | For |
|---|---|
| [`docs/ARDUINO_IDE_SETUP.md`](docs/ARDUINO_IDE_SETUP.md) | Wiring, board settings, step-by-step bring-up. **Start here.** |
| [`docs/GPIO_MAPPING.md`](docs/GPIO_MAPPING.md) | Pin reference |
| [`docs/REAL_DATA_COLLECTION_GUIDE.md`](docs/REAL_DATA_COLLECTION_GUIDE.md) | Recording protocol |
| [`docs/TROUBLESHOOTING.md`](docs/TROUBLESHOOTING.md) | When something doesn't work |
| [`docs/CLAUDE_CODE_SETUP.md`](docs/CLAUDE_CODE_SETUP.md) | Driving builds and serial capture from an agent |
| [`docs/PRD_bilateral_upgrade_and_roadmap.md`](docs/PRD_bilateral_upgrade_and_roadmap.md) | Planned hardware upgrade |

---

## License

There is no license file yet, so by default all rights are reserved. Add a `LICENSE`
before you invite outside contributions.

<p align="center"><br><code>ASV · VER 2.0 · ESP32 · ADS1115 · AD8232 · 860 SPS</code></p>
