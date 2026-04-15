import { useState, useEffect } from "react";
import { loadWorld, saveWorld } from "./firebase.js";

const today = () => new Date().toISOString().split("T")[0];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

const ZONE_CFG = {
  综合: { wall: "#f5c5a3", roof: "#c45a28", win: "#ffe8a0", door: "#8b3010" },
  健康: { wall: "#b5ddb5", roof: "#3a7a42", win: "#d0f0c0", door: "#285a30" },
  事业: { wall: "#a8c8e8", roof: "#3050a0", win: "#d0e8ff", door: "#1a3880" },
  个人: { wall: "#c8b0e0", roof: "#6030a0", win: "#e8d0ff", door: "#401880" },
};
const ZONES = Object.keys(ZONE_CFG);

const isTodayDone = (t) => (t.checkins || []).includes(today());
const totalCI = (t) => (t.checkins || []).length;
const projFloors = (p) => {
  if (!p.tasks.length) return 1;
  const tot = p.tasks.reduce((s, t) => s + totalCI(t), 0);
  return Math.min(7, 1 + Math.floor(tot / Math.max(1, p.tasks.length)));
};
const todayPct = (p) => {
  if (!p.tasks.length) return 0;
  return Math.round(p.tasks.filter(isTodayDone).length / p.tasks.length * 100);
};

// ─── SVG Garden ──────────────────────────────────────────────────────────────

function Cloud({ x, y, w = 90, animClass = "" }) {
  return (
    <g className={animClass}>
      <ellipse cx={x} cy={y} rx={w * 0.5} ry={w * 0.22} fill="white" opacity={0.92} />
      <ellipse cx={x + w * 0.15} cy={y - w * 0.1} rx={w * 0.32} ry={w * 0.18} fill="white" opacity={0.95} />
      <ellipse cx={x - w * 0.18} cy={y - w * 0.06} rx={w * 0.28} ry={w * 0.15} fill="white" opacity={0.9} />
    </g>
  );
}

function PineTree({ x, groundY, h = 65 }) {
  return (
    <g>
      <rect x={x - 3} y={groundY - h * 0.3} width={6} height={h * 0.3} fill="#7a5520" rx="1" />
      <polygon points={`${x},${groundY - h} ${x - h * 0.35},${groundY - h * 0.32} ${x + h * 0.35},${groundY - h * 0.32}`} fill="#2e6028" />
      <polygon points={`${x},${groundY - h * 0.74} ${x - h * 0.42},${groundY - h * 0.18} ${x + h * 0.42},${groundY - h * 0.18}`} fill="#3a7a30" />
    </g>
  );
}

function RoundTree({ x, groundY, h = 60, swing = false }) {
  const cr = h * 0.45;
  return (
    <g className={swing ? "tree-sway" : ""} style={{ transformOrigin: `${x}px ${groundY}px` }}>
      <rect x={x - 3.5} y={groundY - h * 0.42} width={7} height={h * 0.42} fill="#7a5520" rx="1" />
      <circle cx={x} cy={groundY - h * 0.56} r={cr} fill="#4a8c3a" />
      <circle cx={x - cr * 0.28} cy={groundY - h * 0.66} r={cr * 0.55} fill="#5aaa45" opacity={0.6} />
    </g>
  );
}

function Lamp({ x, groundY }) {
  return (
    <g>
      <rect x={x - 2} y={groundY - 70} width={4} height={70} fill="#aaa09a" rx="1" />
      <rect x={x - 13} y={groundY - 72} width={26} height={5} fill="#aaa09a" rx="1" />
      <rect x={x - 6} y={groundY - 80} width={12} height={10} fill="#c0b8a8" rx="2" />
      <ellipse cx={x} cy={groundY - 70} rx={10} ry={6} fill="#fff9cc" className="lamp-glow" opacity={0.85} />
      <circle cx={x} cy={groundY - 72} r={5} fill="#fffaaa" />
      <ellipse cx={x} cy={groundY - 55} rx={22} ry={14} fill="#fffaaa" opacity={0.1} className="lamp-glow" />
    </g>
  );
}

function Bush({ x, groundY }) {
  return (
    <g>
      <ellipse cx={x} cy={groundY} rx={14} ry={9} fill="#5aaa40" />
      <ellipse cx={x - 9} cy={groundY - 3} rx={10} ry={7} fill="#4a9830" />
      <ellipse cx={x + 8} cy={groundY - 4} rx={9} ry={6} fill="#5ab040" />
    </g>
  );
}

function Flower({ x, groundY, color }) {
  return (
    <g>
      <rect x={x - 1} y={groundY - 8} width={2} height={8} fill="#4a8a30" />
      <circle cx={x - 3} cy={groundY - 10} r={2.8} fill={color} opacity={0.8} />
      <circle cx={x + 3} cy={groundY - 9} r={2.8} fill={color} opacity={0.8} />
      <circle cx={x} cy={groundY - 12} r={2.8} fill={color} opacity={0.8} />
      <circle cx={x} cy={groundY - 9} r={2} fill="#fff9aa" />
    </g>
  );
}

function Building({ proj, cx, groundY, isSelected, isMine, onClick }) {
  const cfg = ZONE_CFG[proj.zone] || ZONE_CFG["综合"];
  const floors = projFloors(proj);
  const FH = 18, BW = 52, RH = 26, GFH = 24;
  const bodyH = GFH + (floors - 1) * FH;
  const totalH = RH + bodyH;
  const bx = cx - BW / 2, by = groundY - totalH;
  const pct = todayPct(proj);

  return (
    <g onClick={onClick} style={{ cursor: "pointer" }}>
      <ellipse cx={cx + 5} cy={groundY + 2} rx={BW * 0.52} ry={6} fill="rgba(0,0,0,0.13)" />
      {isSelected && (
        <rect x={bx - 6} y={by - 6} width={BW + 12} height={totalH + 6}
          rx={4} fill="rgba(232,160,48,0.08)" stroke="#e8a030" strokeWidth={2} strokeDasharray="5,3" />
      )}
      <rect x={bx + BW - 17} y={by + 2} width={7} height={RH} fill={cfg.roof} rx="1" />
      <rect x={bx + BW - 18} y={by} width={9} height={5} fill={cfg.door} rx="1" />
      <polygon points={`${bx - 5},${by + RH} ${bx + BW + 5},${by + RH} ${cx},${by}`} fill={cfg.roof} />
      <polygon points={`${cx},${by} ${bx + BW + 5},${by + RH} ${cx + BW * 0.28},${by + RH}`} fill="rgba(255,255,255,0.14)" />
      <rect x={bx} y={by + RH} width={BW} height={bodyH} fill={cfg.wall} />
      <rect x={bx + BW * 0.68} y={by + RH} width={BW * 0.32} height={bodyH} fill="rgba(0,0,0,0.07)" />
      {floors > 1 && Array.from({ length: floors - 1 }).map((_, i) => (
        <line key={i} x1={bx} y1={by + RH + GFH + i * FH} x2={bx + BW} y2={by + RH + GFH + i * FH}
          stroke={cfg.roof} strokeWidth={0.8} opacity={0.28} />
      ))}
      {Array.from({ length: floors }).map((_, i) => {
        const wy = by + RH + (i === 0 ? 5 : GFH + (i - 1) * FH + 4);
        const lit = i < Math.ceil(floors * (pct / 100 + 0.1));
        return (
          <g key={i}>
            <rect x={bx + 8} y={wy} width={11} height={8} fill={lit ? cfg.win : "#e0d8cc"} rx="1" opacity={0.95} />
            {lit && <rect x={bx + 8} y={wy} width={11} height={8} fill="rgba(255,240,100,0.25)" rx="1" />}
            <rect x={bx + BW - 20} y={wy} width={11} height={8} fill={lit ? cfg.win : "#e0d8cc"} rx="1" opacity={0.95} />
            {lit && <rect x={bx + BW - 20} y={wy} width={11} height={8} fill="rgba(255,240,100,0.25)" rx="1" />}
          </g>
        );
      })}
      <rect x={cx - 8} y={groundY - 21} width={16} height={21} fill={cfg.door} rx="2" />
      <circle cx={cx + 5} cy={groundY - 11} r={1.5} fill="rgba(255,255,255,0.55)" />
      <rect x={cx - 1} y={groundY - 21} width={2} height={21} fill="rgba(0,0,0,0.12)" />
      {pct > 0 && (
        <g>
          <rect x={cx - 13} y={by - 18} width={26} height={14} rx={7} fill={cfg.roof} />
          <text x={cx} y={by - 7} textAnchor="middle" fontSize={8} fill="white"
            fontFamily="'Helvetica Neue',sans-serif" fontWeight="bold">{pct}%</text>
        </g>
      )}
      <rect x={cx - 22} y={groundY + 8} width={44} height={13} rx={2} fill="rgba(255,255,255,0.88)" />
      <text x={cx} y={groundY + 19} textAnchor="middle" fontSize={8.5} fill="#555"
        fontFamily="'Helvetica Neue',sans-serif" fontWeight="500">
        {proj.name.length > 6 ? proj.name.slice(0, 5) + "…" : proj.name}
      </text>
      {!isMine && (
        <text x={cx} y={groundY + 30} textAnchor="middle" fontSize={7} fill="#aaa"
          fontFamily="'Helvetica Neue',sans-serif">@{proj.owner?.slice(0, 5)}</text>
      )}
    </g>
  );
}

function GardenSVG({ world, me, selectedPid, onSelect }) {
  const W = 800, H = 390, GY = 282;
  const allProjs = Object.entries(world.users || {}).flatMap(([uname, ud]) =>
    (ud.projects || []).map(p => ({ ...p, owner: uname }))
  );
  const N = allProjs.length;
  const bxs = N === 0 ? [] : N === 1 ? [W / 2]
    : allProjs.map((_, i) => 85 + i * (W - 170) / (N - 1));

  const isFree = (x, r = 52) => !bxs.some(bx => Math.abs(bx - x) < r);
  const treeData = [
    { x: 32, h: 72, type: "pine" }, { x: 65, h: 58, type: "round" },
    { x: 770, h: 68, type: "pine" }, { x: 742, h: 60, type: "round" },
    { x: 210, h: 60, type: "pine" }, { x: 590, h: 64, type: "round" },
    { x: 390, h: 55, type: "round" },
  ].filter(t => isFree(t.x, 48));
  const bushData = [110, 185, 290, 440, 545, 660, 715].filter(x => isFree(x, 38));
  const lampData = [145, 300, 500, 655].filter(x => isFree(x, 38));
  const flowerColors = ["#ff6b8a", "#ffaa40", "#fff066", "#ff88cc", "#aaddff"];
  const flowerData = [55, 100, 175, 255, 345, 425, 510, 580, 650, 735, 760]
    .filter(x => isFree(x, 30))
    .map((fx, i) => ({ fx, color: flowerColors[i % flowerColors.length] }));

  const css = `
    .c1{animation:dc1 58s linear infinite;}
    .c2{animation:dc2 75s linear infinite -15s;}
    .c3{animation:dc3 92s linear infinite -40s;}
    .tree-sway{animation:sw 4s ease-in-out infinite;}
    .lamp-glow{animation:lg 2.8s ease-in-out infinite;}
    @keyframes dc1{0%{transform:translateX(-120px)}100%{transform:translateX(920px)}}
    @keyframes dc2{0%{transform:translateX(-200px)}100%{transform:translateX(1000px)}}
    @keyframes dc3{0%{transform:translateX(300px)}100%{transform:translateX(1200px)}}
    @keyframes sw{0%,100%{transform:rotate(-1.5deg)}50%{transform:rotate(1.5deg)}}
    @keyframes lg{0%,100%{opacity:0.7}50%{opacity:1}}
  `;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", display: "block" }}>
      <defs>
        <style>{css}</style>
        <linearGradient id="gsky2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b0d8f0" /><stop offset="60%" stopColor="#d8eef8" /><stop offset="100%" stopColor="#e8f6fd" />
        </linearGradient>
        <linearGradient id="ggnd2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7fc456" /><stop offset="100%" stopColor="#5aa038" />
        </linearGradient>
        <linearGradient id="gpath2" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ccb888" stopOpacity={0} /><stop offset="12%" stopColor="#ccb888" />
          <stop offset="88%" stopColor="#ccb888" /><stop offset="100%" stopColor="#ccb888" stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#gsky2)" />
      <Cloud x={-60} y={52} w={105} animClass="c1" />
      <Cloud x={320} y={34} w={88} animClass="c2" />
      <Cloud x={540} y={58} w={98} animClass="c3" />
      <ellipse cx={200} cy={GY + 22} rx={370} ry={65} fill="#9ece72" opacity={0.3} />
      <ellipse cx={640} cy={GY + 28} rx={310} ry={58} fill="#90c860" opacity={0.25} />
      <rect x={0} y={GY} width={W} height={H - GY} fill="url(#ggnd2)" />
      <path d={`M0,${GY} Q30,${GY - 5} 60,${GY} Q90,${GY - 4} 130,${GY} Q180,${GY - 6} 240,${GY} Q300,${GY - 4} 360,${GY} Q420,${GY - 7} 480,${GY} Q540,${GY - 4} 600,${GY} Q660,${GY - 5} 720,${GY} Q760,${GY - 3} 800,${GY}`} fill="#6aaa40" />
      <rect x={0} y={GY + 4} width={W} height={22} fill="url(#gpath2)" />
      {[68, 148, 220, 298, 375, 452, 528, 605, 682, 750].map(sx => (
        <ellipse key={sx} cx={sx} cy={GY + 15} rx={17} ry={6} fill="#c0a870" opacity={0.42} />
      ))}
      {treeData.map((t, i) =>
        t.type === "pine"
          ? <PineTree key={i} x={t.x} groundY={GY} h={t.h} />
          : <RoundTree key={i} x={t.x} groundY={GY} h={t.h} swing={i % 2 === 0} />
      )}
      {bushData.map((bx, i) => <Bush key={i} x={bx} groundY={GY + 2} />)}
      {flowerData.map((f, i) => <Flower key={i} x={f.fx} groundY={GY + 2} color={f.color} />)}
      {lampData.map((lx, i) => <Lamp key={i} x={lx} groundY={GY} />)}
      {allProjs.map((p, i) => (
        <Building key={p.id} proj={p} cx={bxs[i]} groundY={GY}
          isSelected={selectedPid === p.id} isMine={p.owner === me}
          onClick={() => onSelect(p.id === selectedPid ? null : p.id, p.owner)} />
      ))}
      {N === 0 && (
        <text x={W / 2} y={GY - 48} textAnchor="middle" fontSize={13} fill="#8ab870" fontFamily="'Helvetica Neue',sans-serif">
          花园正在等待建造 ✨ 去「建筑」标签添加第一栋楼
        </text>
      )}
    </svg>
  );
}

// ─── Login ───────────────────────────────────────────────────────────────────

function LoginScreen({ world, onLogin }) {
  const [val, setVal] = useState("");
  const enter = () => { const u = val.trim(); if (u) onLogin(u); };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(160deg,#e8f5ec 0%,#f0f8ff 100%)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "'Helvetica Neue',Arial,sans-serif" }}>
      <div style={{ fontSize: 48, marginBottom: 8 }}>🌿</div>
      <div style={{ fontSize: 26, fontWeight: 700, color: "#2c2824", marginBottom: 4 }}>人生花园</div>
      <div style={{ fontSize: 13, color: "#aaa", marginBottom: 32 }}>每一次打卡，都是一块砖</div>

      <div style={{ background: "white", border: "1px solid #e0dcd0", borderRadius: 14, padding: "32px 36px", width: 340, maxWidth: "90%", boxShadow: "0 6px 30px rgba(80,120,60,0.1)" }}>
        <input
          style={{ width: "100%", padding: "11px 14px", border: "1.5px solid #e0dcd0", borderRadius: 8, fontSize: 14, outline: "none", boxSizing: "border-box", marginBottom: 10, color: "#2c2824", fontFamily: "inherit" }}
          placeholder="输入你的名字进入花园…"
          value={val}
          onChange={e => setVal(e.target.value)}
          onKeyDown={e => e.key === "Enter" && enter()}
        />
        <button onClick={enter} style={{ width: "100%", padding: "11px", background: "#4a8c3a", color: "white", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
          进入花园 →
        </button>

        {Object.keys(world.users || {}).length > 0 && (
          <div style={{ marginTop: 20 }}>
            <div style={{ fontSize: 11, color: "#ccc", marginBottom: 8 }}>花园居民</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {Object.keys(world.users).map(u => (
                <span key={u} onClick={() => setVal(u)}
                  style={{ fontSize: 12, padding: "4px 12px", background: "#f4f8f0", border: "1px solid #d8e8cc", borderRadius: 20, cursor: "pointer", color: "#5a8a4a" }}>
                  {u}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
      <div style={{ marginTop: 14, fontSize: 11, color: "#b8c8b0" }}>多人共享花园 · 输入同一名字继续进度</div>
    </div>
  );
}

// ─── Main App ────────────────────────────────────────────────────────────────

export default function App() {
  const [world, setWorld] = useState(null);
  const [me, setMe] = useState("");
  const [view, setView] = useState("garden");
  const [selPid, setSelPid] = useState(null);
  const [selOwner, setSelOwner] = useState(null);
  const [showAddProj, setShowAddProj] = useState(false);
  const [showAddTask, setShowAddTask] = useState(false);
  const [newProj, setNewProj] = useState({ name: "", desc: "", zone: "综合" });
  const [newTask, setNewTask] = useState({ name: "" });

  useEffect(() => {
    loadWorld().then(setWorld);
  }, []);

  const save = (w) => {
    setWorld(w);
    saveWorld(w);
  };

  const login = (username) => {
    if (!world.users[username]) {
      const w = { ...world, users: { ...world.users, [username]: { projects: [] } } };
      save(w);
    }
    setMe(username);
  };

  const myProjects = () => world?.users[me]?.projects || [];

  const addProject = () => {
    if (!newProj.name.trim()) return;
    const p = { id: uid(), name: newProj.name.trim(), desc: newProj.desc.trim(), zone: newProj.zone, tasks: [] };
    save({ ...world, users: { ...world.users, [me]: { ...world.users[me], projects: [...myProjects(), p] } } });
    setNewProj({ name: "", desc: "", zone: "综合" });
    setShowAddProj(false);
    setSelPid(p.id); setSelOwner(me);
  };

  const addTask = (pid) => {
    if (!newTask.name.trim()) return;
    const t = { id: uid(), name: newTask.name.trim(), checkins: [] };
    const projs = myProjects().map(p => p.id !== pid ? p : { ...p, tasks: [...p.tasks, t] });
    save({ ...world, users: { ...world.users, [me]: { ...world.users[me], projects: projs } } });
    setNewTask({ name: "" });
    setShowAddTask(false);
  };

  const checkin = (pid, tid) => {
    const d = today();
    const projs = myProjects().map(p => p.id !== pid ? p : {
      ...p, tasks: p.tasks.map(t => t.id !== tid ? t : {
        ...t, checkins: isTodayDone(t)
          ? (t.checkins || []).filter(c => c !== d)
          : [...(t.checkins || []), d]
      })
    });
    save({ ...world, users: { ...world.users, [me]: { ...world.users[me], projects: projs } } });
  };

  const delProject = (pid) => {
    save({ ...world, users: { ...world.users, [me]: { ...world.users[me], projects: myProjects().filter(p => p.id !== pid) } } });
    setSelPid(null);
  };

  const delTask = (pid, tid) => {
    const projs = myProjects().map(p => p.id !== pid ? p : { ...p, tasks: p.tasks.filter(t => t.id !== tid) });
    save({ ...world, users: { ...world.users, [me]: { ...world.users[me], projects: projs } } });
  };

  if (!world) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", color: "#aaa", fontFamily: "sans-serif", fontSize: 14 }}>
      🌱 加载花园中…
    </div>
  );

  if (!me) return <LoginScreen world={world} onLogin={login} />;

  const allProjs = Object.entries(world.users || {}).flatMap(([u, ud]) => (ud.projects || []).map(p => ({ ...p, owner: u })));
  const selProj = selPid ? allProjs.find(p => p.id === selPid) : null;
  const isMyProj = selOwner === me;
  const todayDone = myProjects().reduce((s, p) => s + p.tasks.filter(isTodayDone).length, 0);
  const todayTotal = myProjects().reduce((s, p) => s + p.tasks.length, 0);
  const dateStr = new Date().toLocaleDateString("zh-CN", { month: "long", day: "numeric", weekday: "short" });

  const BT = { fontSize: 12, border: "1px solid #e0dcd0", borderRadius: 20, padding: "6px 16px", background: "white", cursor: "pointer", color: "#666", fontFamily: "inherit" };
  const BTa = { ...BT, background: "#f0f8ec", borderColor: "#b8d8a8", color: "#3a7030", fontWeight: 600 };

  return (
    <div style={{ minHeight: "100vh", background: "#fff", fontFamily: "'Helvetica Neue',Arial,sans-serif", color: "#2c2824" }}>

      {/* Nav */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 20px", borderBottom: "1px solid #ece8e0", background: "white", position: "sticky", top: 0, zIndex: 20 }}>
        <div style={{ fontWeight: 700, fontSize: 15 }}>🌿 人生花园</div>
        <div style={{ display: "flex", gap: 6 }}>
          {[["garden", "🌳 花园"], ["projects", "🏗 建筑"], ["today", "✅ 打卡"]].map(([v, label]) => (
            <button key={v} onClick={() => setView(v)} style={view === v ? BTa : BT}>{label}</button>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 11, color: "#bbb" }}>{dateStr}</span>
          <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#e8f4e0", border: "1px solid #c0ddb0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "#4a8c3a" }}>
            {me[0]?.toUpperCase()}
          </div>
          <span style={{ fontSize: 12, color: "#666", fontWeight: 500 }}>{me}</span>
          <button onClick={() => { setMe(""); setSelPid(null); }} style={{ ...BT, fontSize: 11, padding: "4px 10px", color: "#bbb" }}>退出</button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "flex", borderBottom: "1px solid #ece8e0", background: "#fafaf8" }}>
        {[
          { label: "今日打卡", val: `${todayDone}/${todayTotal}`, unit: "块砖", color: "#4a8c3a" },
          { label: "我的建筑", val: myProjects().length, unit: "栋", color: "#5070c0" },
          { label: "花园居民", val: Object.keys(world.users).length, unit: "人", color: "#8050c0" },
        ].map((s, i) => (
          <div key={i} style={{ flex: 1, padding: "12px 20px", borderRight: i < 2 ? "1px solid #ece8e0" : "none" }}>
            <div style={{ fontSize: 10, color: "#ccc", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 2 }}>{s.label}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: s.color, lineHeight: 1.1 }}>{s.val}</div>
            <div style={{ fontSize: 11, color: "#ccc" }}>{s.unit}</div>
          </div>
        ))}
      </div>

      {/* Garden */}
      {view === "garden" && (
        <div>
          <div style={{ background: "#eef7f0", borderBottom: "1px solid #d8edd0" }}>
            <GardenSVG world={world} me={me} selectedPid={selPid}
              onSelect={(pid, owner) => { setSelPid(pid); setSelOwner(owner); }} />
          </div>
          {selProj ? (
            <div style={{ maxWidth: 680, margin: "24px auto", padding: "0 20px" }}>
              <div style={{ background: "white", border: "1px solid #e8e0d4", borderTop: `3px solid ${(ZONE_CFG[selProj.zone] || ZONE_CFG["综合"]).roof}`, borderRadius: 10, padding: "18px 20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                  <div>
                    <div style={{ fontSize: 11, color: "#bbb", marginBottom: 3 }}>{selProj.zone} · @{selProj.owner}</div>
                    <div style={{ fontSize: 17, fontWeight: 700 }}>{selProj.name}</div>
                    {selProj.desc && <div style={{ fontSize: 12, color: "#999", marginTop: 3 }}>{selProj.desc}</div>}
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 24, fontWeight: 700, color: (ZONE_CFG[selProj.zone] || ZONE_CFG["综合"]).roof }}>{projFloors(selProj)}</div>
                    <div style={{ fontSize: 10, color: "#ccc" }}>层楼</div>
                  </div>
                </div>
                {isMyProj ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                    {selProj.tasks.map(t => {
                      const done = isTodayDone(t);
                      const cfg = ZONE_CFG[selProj.zone] || ZONE_CFG["综合"];
                      return (
                        <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", background: "#fafaf8", borderRadius: 7, border: "1px solid #ece8e0" }}>
                          <button onClick={() => checkin(selProj.id, t.id)}
                            style={{ width: 22, height: 22, borderRadius: 5, border: `2px solid ${done ? cfg.roof : "#d0ccc4"}`, background: done ? cfg.roof : "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            {done && <svg viewBox="0 0 12 12" width={12} height={12} fill="none" stroke="white" strokeWidth={2.5}><polyline points="2,6 5,9 10,3" /></svg>}
                          </button>
                          <span style={{ flex: 1, fontSize: 13, color: done ? "#bbb" : "#333", textDecoration: done ? "line-through" : "none" }}>{t.name}</span>
                          <span style={{ fontSize: 10, color: "#ccc" }}>共{totalCI(t)}次</span>
                        </div>
                      );
                    })}
                    <button onClick={() => { setView("projects"); setShowAddTask(true); }}
                      style={{ fontSize: 12, color: "#5070c0", background: "none", border: "1px solid #c8d4f0", borderRadius: 7, padding: "8px", cursor: "pointer", fontFamily: "inherit" }}>
                      管理任务 →
                    </button>
                  </div>
                ) : (
                  <div style={{ fontSize: 12, color: "#bbb", textAlign: "center", padding: "16px" }}>这是 @{selProj.owner} 的建筑，你只能观摩 🙂</div>
                )}
              </div>
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "18px", color: "#bbb", fontSize: 12 }}>点击花园中的建筑查看详情</div>
          )}
        </div>
      )}

      {/* Projects */}
      {view === "projects" && (
        <div style={{ maxWidth: 820, margin: "0 auto", padding: "24px 20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ fontSize: 11, color: "#ccc", letterSpacing: "0.1em", textTransform: "uppercase" }}>我的建筑 ({myProjects().length})</div>
            <button onClick={() => { setShowAddProj(!showAddProj); setShowAddTask(false); }}
              style={{ fontSize: 13, background: "#4a8c3a", color: "white", border: "none", borderRadius: 8, padding: "8px 18px", cursor: "pointer", fontWeight: 600, fontFamily: "inherit" }}>
              + 新建筑
            </button>
          </div>

          {showAddProj && (
            <div style={{ background: "#f6fbf3", border: "1px solid #c8e0b0", borderRadius: 10, padding: 16, marginBottom: 16 }}>
              <div style={{ display: "flex", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
                <input style={{ flex: 1, minWidth: 160, padding: "9px 12px", border: "1px solid #d8e8cc", borderRadius: 7, fontSize: 13, outline: "none", fontFamily: "inherit" }}
                  placeholder="建筑名称" value={newProj.name}
                  onChange={e => setNewProj(p => ({ ...p, name: e.target.value }))}
                  onKeyDown={e => e.key === "Enter" && addProject()} />
                <select style={{ padding: "9px 12px", border: "1px solid #d8e8cc", borderRadius: 7, fontSize: 12, outline: "none", cursor: "pointer", fontFamily: "inherit", background: "white" }}
                  value={newProj.zone} onChange={e => setNewProj(p => ({ ...p, zone: e.target.value }))}>
                  {ZONES.map(z => <option key={z}>{z}</option>)}
                </select>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <input style={{ flex: 1, padding: "9px 12px", border: "1px solid #d8e8cc", borderRadius: 7, fontSize: 13, outline: "none", fontFamily: "inherit" }}
                  placeholder="描述（可选）" value={newProj.desc}
                  onChange={e => setNewProj(p => ({ ...p, desc: e.target.value }))} />
                <button onClick={addProject} style={{ padding: "9px 18px", background: "#4a8c3a", color: "white", border: "none", borderRadius: 7, fontSize: 13, cursor: "pointer", fontWeight: 600, fontFamily: "inherit" }}>建造</button>
                <button onClick={() => setShowAddProj(false)} style={{ padding: "9px 14px", background: "none", border: "1px solid #d8e8cc", borderRadius: 7, fontSize: 13, cursor: "pointer", color: "#999", fontFamily: "inherit" }}>取消</button>
              </div>
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(230px,1fr))", gap: 12 }}>
            {myProjects().map(p => {
              const cfg = ZONE_CFG[p.zone] || ZONE_CFG["综合"];
              const isSelected = selPid === p.id;
              return (
                <div key={p.id} onClick={() => { setSelPid(isSelected ? null : p.id); setSelOwner(me); setShowAddTask(false); }}
                  style={{ background: "white", border: `1px solid ${isSelected ? cfg.roof : "#ece8e0"}`, borderTop: `3px solid ${cfg.roof}`, borderRadius: 9, padding: "14px 16px", cursor: "pointer" }}>
                  <div style={{ fontSize: 10, color: "#ccc", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 4 }}>{p.zone}</div>
                  <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 3 }}>{p.name}</div>
                  {p.desc && <div style={{ fontSize: 12, color: "#999", marginBottom: 10, lineHeight: 1.5 }}>{p.desc}</div>}
                  <div style={{ height: 4, background: "#f0ece8", borderRadius: 2, marginBottom: 6, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${todayPct(p)}%`, background: cfg.roof, borderRadius: 2, transition: "width 0.5s" }} />
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11 }}>
                    <span style={{ color: cfg.roof, fontWeight: 600 }}>今日 {todayPct(p)}%</span>
                    <span style={{ color: "#ccc" }}>{p.tasks.filter(isTodayDone).length}/{p.tasks.length}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {selPid && isMyProj && (() => {
            const p = myProjects().find(x => x.id === selPid);
            if (!p) return null;
            const cfg = ZONE_CFG[p.zone] || ZONE_CFG["综合"];
            return (
              <div style={{ marginTop: 16, background: "white", border: "1px solid #e8e0d4", borderRadius: 10, padding: "18px 20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                  <div>
                    <div style={{ fontSize: 11, color: "#ccc", marginBottom: 2 }}>{p.zone} · 任务清单</div>
                    <div style={{ fontSize: 15, fontWeight: 700 }}>{p.name}</div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => setShowAddTask(!showAddTask)}
                      style={{ fontSize: 12, background: "none", border: `1px solid ${cfg.roof}`, color: cfg.roof, borderRadius: 6, padding: "6px 14px", cursor: "pointer", fontFamily: "inherit" }}>
                      + 任务
                    </button>
                    <button onClick={() => delProject(p.id)}
                      style={{ fontSize: 12, background: "none", border: "1px solid #f0c0b0", color: "#d06040", borderRadius: 6, padding: "6px 10px", cursor: "pointer", fontFamily: "inherit" }}>
                      拆除
                    </button>
                  </div>
                </div>
                {showAddTask && (
                  <div style={{ display: "flex", gap: 8, marginBottom: 12, background: "#fafaf8", padding: 12, borderRadius: 7, border: "1px solid #ece8e0", flexWrap: "wrap" }}>
                    <input style={{ flex: 1, minWidth: 160, padding: "8px 12px", border: "1px solid #e0dcd0", borderRadius: 6, fontSize: 13, outline: "none", fontFamily: "inherit" }}
                      placeholder="任务名称（如：跑步30分钟）" value={newTask.name}
                      onChange={e => setNewTask(t => ({ ...t, name: e.target.value }))}
                      onKeyDown={e => e.key === "Enter" && addTask(p.id)} />
                    <button onClick={() => addTask(p.id)} style={{ padding: "8px 16px", background: cfg.roof, color: "white", border: "none", borderRadius: 6, fontSize: 13, cursor: "pointer", fontWeight: 600, fontFamily: "inherit" }}>铺砖</button>
                    <button onClick={() => setShowAddTask(false)} style={{ padding: "8px 12px", background: "none", border: "1px solid #e0dcd0", borderRadius: 6, fontSize: 13, cursor: "pointer", color: "#aaa", fontFamily: "inherit" }}>取消</button>
                  </div>
                )}
                <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                  {p.tasks.map(t => {
                    const done = isTodayDone(t);
                    return (
                      <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 13px", background: "#fafaf8", borderRadius: 7, border: "1px solid #ece8e0" }}>
                        <button onClick={() => checkin(p.id, t.id)}
                          style={{ width: 22, height: 22, borderRadius: 5, border: `2px solid ${done ? cfg.roof : "#d0ccc4"}`, background: done ? cfg.roof : "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                          {done && <svg viewBox="0 0 12 12" width={12} height={12} fill="none" stroke="white" strokeWidth={2.5}><polyline points="2,6 5,9 10,3" /></svg>}
                        </button>
                        <span style={{ flex: 1, fontSize: 13, color: done ? "#bbb" : "#333", textDecoration: done ? "line-through" : "none" }}>{t.name}</span>
                        <span style={{ fontSize: 10, color: "#ddd", marginRight: 4 }}>共{totalCI(t)}次</span>
                        <button onClick={() => delTask(p.id, t.id)} style={{ fontSize: 16, background: "none", border: "none", color: "#ddd", cursor: "pointer", padding: "0 2px", lineHeight: 1 }}>×</button>
                      </div>
                    );
                  })}
                  {p.tasks.length === 0 && (
                    <div style={{ textAlign: "center", padding: "16px", color: "#ccc", fontSize: 13 }}>还没有任务，点上方「+ 任务」添加</div>
                  )}
                </div>
              </div>
            );
          })()}

          {myProjects().length === 0 && !showAddProj && (
            <div style={{ textAlign: "center", padding: "48px 0", color: "#ccc", fontSize: 14 }}>
              花园还没有建筑<br />
              <span style={{ fontSize: 12 }}>点击「新建筑」开始规划</span>
            </div>
          )}
        </div>
      )}

      {/* Today */}
      {view === "today" && (
        <div style={{ maxWidth: 580, margin: "0 auto", padding: "24px 20px" }}>
          <div style={{ fontSize: 11, color: "#ccc", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 20 }}>
            今日施工 · {new Date().toLocaleDateString("zh-CN", { month: "long", day: "numeric", weekday: "long" })}
          </div>
          {myProjects().length === 0 ? (
            <div style={{ textAlign: "center", padding: "48px 0", color: "#ccc", fontSize: 14 }}>先去「建筑」标签添加项目和任务</div>
          ) : (
            <>
              {myProjects().map(p => {
                if (!p.tasks.length) return null;
                const cfg = ZONE_CFG[p.zone] || ZONE_CFG["综合"];
                return (
                  <div key={p.id} style={{ marginBottom: 14, background: "white", border: "1px solid #ece8e0", borderRadius: 10, overflow: "hidden" }}>
                    <div style={{ background: cfg.wall, padding: "10px 16px", display: "flex", justifyContent: "space-between" }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: cfg.door }}>{p.name}</span>
                      <span style={{ fontSize: 12, color: cfg.door, opacity: 0.75 }}>{p.tasks.filter(isTodayDone).length}/{p.tasks.length}</span>
                    </div>
                    <div style={{ height: 3, background: "#f0ece8" }}>
                      <div style={{ height: "100%", width: `${todayPct(p)}%`, background: cfg.roof, transition: "width 0.5s" }} />
                    </div>
                    {p.tasks.map(t => {
                      const done = isTodayDone(t);
                      return (
                        <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 16px", borderBottom: "1px solid #f5f2ee" }}>
                          <button onClick={() => checkin(p.id, t.id)}
                            style={{ width: 24, height: 24, borderRadius: 6, border: `2px solid ${done ? cfg.roof : "#d4cfc8"}`, background: done ? cfg.roof : "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            {done && <svg viewBox="0 0 12 12" width={13} height={13} fill="none" stroke="white" strokeWidth={2.5}><polyline points="2,6 5,9 10,3" /></svg>}
                          </button>
                          <span style={{ flex: 1, fontSize: 14, color: done ? "#bbb" : "#2c2824", textDecoration: done ? "line-through" : "none" }}>{t.name}</span>
                          <span style={{ fontSize: 10, color: "#ddd" }}>×{totalCI(t)}</span>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
              {todayTotal > 0 && (
                <div style={{ textAlign: "center", padding: "20px", background: todayDone === todayTotal ? "#f0fbf0" : "#fafaf8", border: `1px solid ${todayDone === todayTotal ? "#b8e8b0" : "#ece8e0"}`, borderRadius: 10 }}>
                  <div style={{ fontSize: 28, fontWeight: 800, color: todayDone === todayTotal ? "#4a8c3a" : "#888" }}>
                    {Math.round(todayDone / todayTotal * 100)}%
                  </div>
                  <div style={{ fontSize: 13, color: todayDone === todayTotal ? "#6aaa5a" : "#aaa", marginTop: 6 }}>
                    {todayDone === todayTotal ? "🎉 全部完成！建筑今天又长高了" : `还有 ${todayTotal - todayDone} 块砖等你铺`}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
