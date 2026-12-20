"use client";
import { useEffect, useRef, useState } from "react";
import {
  Swords,
  Settings,
  BookOpen,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Play,
  Pause,
  X,
  Map,
  ArrowUp,
  Footprints,
  Sword,
  Heart,
  Diamond,
  Hand,
  ChevronRight,
  Compass,
  Feather,
} from "lucide-react";
import { fresh, story, relics, Save, Input } from "./quest";
const menu = ["New Journey", "Continue", "Settings", "How to Play"];
const icons = [Swords, Play, Settings, BookOpen];
const controls = [
  ["Move", "W A S D", "Left stick"],
  ["Look", "Drag / arrows", "Swipe"],
  ["Sprint", "Shift", "Footsteps"],
  ["Jump / glide", "Space twice", "Tap ↑ twice"],
  ["Attack", "F / click", "Sword"],
  ["Interact", "E", "Hand"],
  ["Map & journal", "M", "Map"],
  ["Pause", "Esc", "Pause"],
];
function Crest() {
  return (
    <svg
      className="crest"
      viewBox="0 0 300 88"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      aria-hidden="true"
    >
      <g id="left">
        <path d="M150 4 124 45 150 83 132 45Z" />
        <path
          fill="currentColor"
          stroke="none"
          d="M142 18 Q115 38 59 26 Q94 38 126 35L121 40 Q100 42 82 38 Q104 46 119 45L121 50 99 48 Q115 56 125 55L129 61 114 59 Q124 65 135 69L119 42Z"
        />
        <path
          d="M115 25Q130 25 140 13M105 50 4 44 92 45M137 69 125 73 130 65"
          strokeWidth=".85"
        />
        <path
          d="m50 42-5 3 5 3 5-3zM110 18l-2 4-2-4 2-4Z"
          fill="currentColor"
        />
      </g>
      <use href="#left" transform="translate(300) scale(-1 1)" />
      <path
        fill="currentColor"
        d="m150 21 3 19 10 5-10 3-3 20-3-20-10-3 10-5Z"
      />
    </svg>
  );
}
function persist(p: Save) {
  const body = JSON.stringify(p);
  localStorage.setItem("vale", body);
  void fetch("/api/save", { method: "POST", body, keepalive: true }).catch(
    () => {},
  );
}
export default function Page() {
  const [game, setGame] = useState<Save | null>(null),
    [saved, setSaved] = useState<Save | null>(null),
    [hud, setHud] = useState(fresh),
    [panel, setPanel] = useState(""),
    [message, setMessage] = useState(""),
    [near, setNear] = useState(false),
    [active, select] = useState(0),
    [audio, setAudio] = useState(true),
    [full, setFull] = useState(false),
    [touch, setTouch] = useState(false),
    [loading, setLoading] = useState(false),
    [error, setError] = useState(false),
    [quality, setQuality] = useState(1),
    [speed, setSpeed] = useState(1);
  const canvas = useRef<HTMLCanvasElement>(null),
    stick = useRef<HTMLDivElement>(null),
    ctx = useRef<AudioContext | null>(null),
    enabled = useRef(true),
    drag = useRef<number[]>([]);
  const inp = useRef<Input>({
    keys: new Set(),
    dx: 0,
    dy: 0,
    stick: [0, 0],
    action: "",
    paused: false,
    quality: 1,
    speed: 1,
  }).current;
  function tone(freq: number, duration = 0.32, gain = 0.055) {
    if (!enabled.current || !ctx.current) return;
    const c = ctx.current,
      o = c.createOscillator(),
      v = c.createGain();
    o.frequency.value = freq;
    v.gain.value = gain;
    v.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + duration);
    o.connect(v);
    v.connect(c.destination);
    o.start();
    o.stop(c.currentTime + duration);
  }
  function audioStart() {
    if (window.AudioContext && enabled.current) {
      ctx.current ??= new AudioContext();
      void ctx.current.resume();
    }
  }
  function toggle() {
    enabled.current = !audio;
    setAudio(!audio);
    if (!audio) {
      audioStart();
      tone(480);
    } else void ctx.current?.suspend();
  }
  function fullscreen() {
    if (full) {
      if (document.fullscreenElement) void document.exitFullscreen();
      setFull(false);
    } else {
      setFull(true);
      document.documentElement
        .requestFullscreen?.()
        .catch(() => setFull(false));
    }
  }
  useEffect(() => {
    const local = localStorage.getItem("vale");
    if (local) setSaved(JSON.parse(local));
    else
      void fetch("/api/save")
        .then((r) => r.json())
        .then((s) => {
          if (s && !localStorage.getItem("vale")) setSaved(s);
        })
        .catch(() => {});
    setTouch(navigator.maxTouchPoints > 0);
    const fs = () => setFull(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", fs);
    const notes = [
      146.83, 220, 293.66, 440, 329.63, 261.63, 196, 220, 174.61, 261.63,
      349.23, 523.25, 440, 329.63, 293.66, 220,
    ];
    let i = 0;
    const music = setInterval(() => {
      if (!document.hidden) {
        tone(notes[i % 16], 3, 0.024);
        if (i % 4 === 0) tone(notes[i % 16] / 2, 5, 0.04);
        i++;
      }
    }, 850);
    return () => {
      clearInterval(music);
      document.removeEventListener("fullscreenchange", fs);
    };
  }, []);
  function open(p: string) {
    inp.paused = !!p;
    inp.keys.clear();
    inp.action = "";
    inp.stick = [0, 0];
    drag.current = [];
    setPanel(p);
    if (game && p) persist(game);
  }
  function start(s: Save) {
    const data = structuredClone(s);
    setGame(data);
    setLoading(true);
    setError(false);
    setHud({ ...data });
    setNear(false);
    setMessage("");
    open("story");
    persist(data);
  }
  function choose(i: number) {
    audioStart();
    tone(440);
    if (i === 0) {
      if (saved) open("reset");
      else start(fresh());
    } else if (i === 1) {
      if (saved) start(saved);
    } else open(menu[i]);
  }
  function home() {
    if (game) {
      persist(game);
      setSaved(structuredClone(game));
    }
    setGame(null);
    open("");
    select(0);
  }
  useEffect(() => {
    if (!game) return;
    let stop: (() => void) | undefined,
      dead = false;
    import("./game")
      .then(({ play }) => {
        if (dead) return;
        stop = play(
          canvas.current!,
          game,
          inp,
          (p, m, n) => {
            setHud(p);
            setMessage(m);
            setNear(n);
          },
          () => open("story"),
          tone,
        );
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
        setError(true);
      });
    const id = setInterval(() => {
      if (!inp.paused) persist(game);
    }, 12000);
    const save = () => persist(game);
    window.addEventListener("pagehide", save);
    return () => {
      dead = true;
      stop?.();
      clearInterval(id);
      window.removeEventListener("pagehide", save);
    };
  }, [game]);
  function close() {
    if (panel === "Pause" || panel === "story" || panel === "map") open("");
    else open(game ? "Pause" : "");
  }
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const c = e.code;
      audioStart();
      if (c === "Escape") {
        if (panel) close();
        else if (game) open("Pause");
        return;
      }
      if (panel) {
        if (c === "KeyM" && panel === "map") close();
        if (c === "Enter" && panel === "story" && !loading) close();
        return;
      }
      if (!game) {
        if (["ArrowDown", "ArrowUp"].includes(c)) {
          e.preventDefault();
          let next = (active + (c === "ArrowDown" ? 1 : 3)) % 4;
          if (next === 1 && !saved) next = c === "ArrowDown" ? 2 : 0;
          select(next);
          tone(300, 0.12);
        }
        if (c === "Enter") {
          e.preventDefault();
          choose(active);
        }
        return;
      }
      if (c === "KeyM") open("map");
      else {
        inp.keys.add(c);
        if (c === "Space") {
          e.preventDefault();
          inp.action = "jump";
        }
        if (c === "KeyE") inp.action = "use";
      }
    };
    const up = (e: KeyboardEvent) => inp.keys.delete(e.code);
    const blur = () => {
      if (game && !panel) open("Pause");
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, [panel, game, saved, active, loading]);
  const [name, x, z, task, count, text] = story[hud.stage],
    distance = Math.round(Math.hypot(hud.x - x, hud.z - z)),
    angle = Math.atan2(x - hud.x, hud.z - z) - hud.yaw;
  const settings = (
    <>
      <label>
        Sound<button onClick={toggle}>{audio ? "On" : "Off"}</button>
      </label>
      <label>
        Graphics
        <select
          value={quality}
          onChange={(e) => setQuality((inp.quality = +e.target.value))}
        >
          <option value="0">Performance</option>
          <option value="1">Adaptive</option>
          <option value="2">High</option>
        </select>
      </label>
      <label>
        Camera speed
        <input
          type="range"
          min=".3"
          max="2"
          step=".1"
          value={speed}
          onChange={(e) => setSpeed((inp.speed = +e.target.value))}
        />
      </label>
      <label>
        Touch controls
        <button onClick={() => setTouch(!touch)}>{touch ? "On" : "Off"}</button>
      </label>
    </>
  );
  return (
    <main onPointerDown={audioStart}>
      {!game ? (
        <>
          <div className="art" />
          <div className="embers">
            {Array.from({ length: 42 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: `${(i * 73) % 100}%`,
                  top: `${50 + ((i * 13) % 51)}%`,
                  animationDelay: `-${i * 0.8}s`,
                }}
              />
            ))}
          </div>
          <section className="title">
            <Crest />
            <h1>Aether</h1>
            <div className="subtitle">
              <i />
              The Shattered Vale
              <i />
            </div>
            <nav onMouseLeave={() => select(0)}>
              {menu.map((v, i) => {
                const Icon = icons[i];
                return (
                  <button
                    key={v}
                    disabled={i === 1 && !saved}
                    className={active === i ? "selected" : ""}
                    onMouseEnter={() => {
                      if (i !== 1 || saved) select(i);
                    }}
                    onFocus={() => select(i)}
                    onClick={() => choose(i)}
                  >
                    <span>
                      <Icon fill={i === 1 ? "currentColor" : "none"} />
                      {v}
                    </span>
                  </button>
                );
              })}
            </nav>
          </section>
          <footer>
            <button aria-label="Toggle sound" onClick={toggle}>
              {audio ? <Volume2 /> : <VolumeX />}
            </button>
            <b />
            <button aria-label="Toggle fullscreen" onClick={fullscreen}>
              {full ? <Minimize /> : <Maximize />}
            </button>
            <small>v1.0.0</small>
          </footer>
        </>
      ) : (
        <>
          <canvas
            ref={canvas}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = [e.pointerId, e.clientX, e.clientY, 0];
            }}
            onPointerMove={(e) => {
              const a = drag.current;
              if (a[0] !== e.pointerId) return;
              const dx = e.clientX - a[1],
                dy = e.clientY - a[2];
              inp.dx += dx;
              inp.dy += dy;
              a[1] = e.clientX;
              a[2] = e.clientY;
              a[3] += Math.abs(dx) + Math.abs(dy);
            }}
            onPointerUp={(e) => {
              if (e.pointerId === drag.current[0]) {
                if (drag.current[3] < 6) inp.action = "attack";
                drag.current = [];
              }
            }}
          />
          {!panel && (
            <>
              <div className="status">
                <div>
                  <Heart fill="#d54539" />
                  &nbsp;{hud.hp} <Diamond color="#64f4ed" /> {hud.shards.length}
                  /36
                </div>
                <strong>{name}</strong>
                <small>
                  {task} {count > 0 && `• ${hud.kills}/${count}`}
                </small>
              </div>
              {hud.stage < 20 && (
                <div className="bearing">
                  <ArrowUp style={{ transform: `rotate(${angle}rad)` }} />
                  {distance} m
                </div>
              )}
              <aside>
                <button
                  aria-label="Journal and map"
                  onClick={() => open("map")}
                >
                  <Map />
                </button>
                <button aria-label="Pause" onClick={() => open("Pause")}>
                  <Pause />
                </button>
              </aside>
              <div className="prompt">
                {message}
                {near && (
                  <button onClick={() => (inp.action = "use")}>
                    <Hand />
                    {touch ? "Interact" : "E  •  Interact"}
                  </button>
                )}
              </div>
              {touch ? (
                <>
                  <div
                    className="stick"
                    ref={stick}
                    onPointerDown={(e) =>
                      e.currentTarget.setPointerCapture(e.pointerId)
                    }
                    onPointerMove={(e) => {
                      if (!e.currentTarget.hasPointerCapture(e.pointerId))
                        return;
                      const b = e.currentTarget.getBoundingClientRect(),
                        x = e.clientX - b.x - b.width / 2,
                        y = e.clientY - b.y - b.height / 2,
                        d = Math.max(36, Math.hypot(x, y));
                      inp.stick = [x / d, y / d];
                      e.currentTarget.style.setProperty(
                        "--x",
                        (x / d) * 36 + "px",
                      );
                      e.currentTarget.style.setProperty(
                        "--y",
                        (y / d) * 36 + "px",
                      );
                    }}
                    onLostPointerCapture={(e) => {
                      inp.stick = [0, 0];
                      e.currentTarget.removeAttribute("style");
                    }}
                  />
                  <div className="pad">
                    <button
                      aria-label="Sprint"
                      onPointerDown={(e) => {
                        e.currentTarget.setPointerCapture(e.pointerId);
                        inp.keys.add("run");
                      }}
                      onLostPointerCapture={() => inp.keys.delete("run")}
                    >
                      <Footprints />
                    </button>
                    <button
                      aria-label="Jump or glide"
                      onPointerDown={() => (inp.action = "jump")}
                    >
                      <ArrowUp />
                    </button>
                    <button
                      aria-label="Attack"
                      onPointerDown={(e) => {
                        e.currentTarget.setPointerCapture(e.pointerId);
                        inp.keys.add("KeyF");
                      }}
                      onLostPointerCapture={() => inp.keys.delete("KeyF")}
                    >
                      <Sword />
                    </button>
                  </div>
                </>
              ) : (
                <div className="keys">
                  WASD Move　 Shift Sprint　 Space Jump / Glide　 F Attack　 E
                  Interact　 M Map
                </div>
              )}
            </>
          )}
        </>
      )}
      {(panel || error) && (
        <div className={"overlay " + (panel === "story" ? "story" : "")}>
          <section className="modal" role="dialog" aria-modal="true">
            {error ? (
              <>
                <h2>3D unavailable</h2>
                <p>
                  Enable hardware acceleration and WebGL 2, then reload the
                  page.
                </p>
                <button
                  onClick={() => {
                    setError(false);
                    home();
                  }}
                >
                  Main menu
                </button>
              </>
            ) : panel === "story" ? (
              <>
                <Feather />
                <small>
                  {hud.stage === 20
                    ? "Epilogue"
                    : `Chapter ${hud.stage + 1} / 20`}
                </small>
                <h2>{name}</h2>
                <p>{text}</p>
                <strong>{task}</strong>
                <button className="primary" disabled={loading} onClick={close}>
                  {loading
                    ? "Entering the Vale…"
                    : hud.time === 0
                      ? "Begin"
                      : "Continue"}{" "}
                  <ChevronRight />
                </button>
              </>
            ) : (
              <>
                <button className="close" aria-label="Back" onClick={close}>
                  <X />
                </button>
                <Compass />
                <h2>
                  {panel === "map"
                    ? "Atlas & Journal"
                    : panel === "reset"
                      ? "Start anew?"
                      : panel === "Pause"
                        ? "Paused"
                        : panel}
                </h2>
                {panel === "Settings" ? (
                  settings
                ) : panel === "How to Play" ? (
                  <>
                    <p>
                      Follow the golden arrow to each beacon. Defeat nearby
                      Hollow, then interact. Collect blue shards to heal. Every
                      six shards add 10 permanent health.
                    </p>
                    {controls.map(([a, b, c]) => (
                      <label key={a}>
                        {a}
                        <small>{touch ? c : b}</small>
                      </label>
                    ))}
                  </>
                ) : panel === "reset" ? (
                  <>
                    <p>
                      A new journey will replace your saved progress in{" "}
                      {story[saved!.stage][0]}.
                    </p>
                    <button onClick={() => start(fresh())}>New Journey</button>
                    <button onClick={close}>Cancel</button>
                  </>
                ) : panel === "map" ? (
                  <>
                    <strong>
                      {name} — {task}
                    </strong>
                    <div className="atlas">
                      {relics.map(
                        ([a, b], i) =>
                          !hud.shards.includes(i) && (
                            <i
                              key={i}
                              style={{
                                left: `${50 + a / 16}%`,
                                top: `${50 + b / 16}%`,
                              }}
                            />
                          ),
                      )}
                      {story
                        .slice(0, Math.min(hud.stage + 1, 20))
                        .map(([n, a, b], i) => (
                          <button
                            key={i}
                            title={n}
                            aria-label={n}
                            style={{
                              left: `${50 + a / 16}%`,
                              top: `${50 + b / 16}%`,
                              color: i === hud.stage ? "gold" : "white",
                            }}
                            onClick={() => {
                              if (game && i < hud.stage) {
                                const s = { ...game, x: a, z: b + 4 };
                                setGame(s);
                                setHud(s);
                                persist(s);
                                open("");
                              }
                            }}
                          >
                            ◆
                          </button>
                        ))}
                      <ArrowUp
                        style={{
                          left: `${50 + hud.x / 16}%`,
                          top: `${50 + hud.z / 16}%`,
                          transform: `translate(-50%,-50%) rotate(${hud.yaw}rad)`,
                        }}
                      />
                    </div>
                    <small>
                      Gold: objective · Blue: shards · Select a white shrine to
                      travel
                    </small>
                    <strong>Shard hunt · {hud.shards.length}/36</strong>
                    <small>Every six sky shards add 10 maximum health.</small>
                    <p>{text}</p>
                  </>
                ) : (
                  <>
                    {[
                      "Resume",
                      "Atlas & Journal",
                      "Settings",
                      "How to Play",
                      "Save & Exit",
                    ].map((v, i) => (
                      <button
                        key={v}
                        onClick={() =>
                          i === 4
                            ? home()
                            : open(["", "map", "Settings", "How to Play"][i])
                        }
                      >
                        {v}
                      </button>
                    ))}
                  </>
                )}
              </>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
