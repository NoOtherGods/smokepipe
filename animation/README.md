# When the Prophet Comes to Town

PS2-style animated short, drawn with three.js and rendered frame by frame. Every frame is a pure function of time.

    npm i && pip install kokoro-onnx soundfile scipy
    python3 tts.py <models dir> 0 1   # Kokoro onnx as k.onnx plus voice .bin files
    python3 mouth.py                  # lip-sync curves
    python3 audio.py                  # score, foley, mix
    ./render_all.sh && ./finish.sh    # build/site/prophet.mp4

`script.json` holds the lines, `timeline.json` their start times, `show.js` the staging and cameras, `char.js` the character rig, `world.js` the sets, `hud.js` the subtitles and pop-ups.
