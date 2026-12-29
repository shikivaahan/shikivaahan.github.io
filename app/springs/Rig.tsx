import { memo, useId } from "react";
import type { Side, State } from "./motion";
import { centres, halfWidth, helix, origin, rest, wall, width } from "./geometry";
import styles from "./bench.module.css";

export const copper = "#a33f12";
export const fmt = (n: number, places = 5) => Math.abs(n) < 0.5 * 10 ** -places
  ? (0).toFixed(places) : n.toFixed(places).replace("-", "−");
export const signed = (n: number, places = 5) => (n >= 0.5 * 10 ** -places ? "+" : "") + fmt(n, places);

const materials = {
  bluing: ["#6d98e9", "#365dbc", "#244a99", "#153373", "#0d2152"],
  steel: ["#2b3c50", "#8396ac", "#c5d6de", "#869bac", "#4a607a", "#203850", "#758899"],
  bronze: ["#943308", "#db6015", "#ffb45a", "#f78532", "#c04a0a", "#8d2f06", "#d26a28"],
  nickel: ["#627484", "#f5f7fc", "#a0aebb", "#5b6d82", "#354258"],
};

const Hardware = memo(function Hardware({ id }: { id: string }) {
  return <>
    <defs>
      {Object.entries(materials).map(([name, stops]) => <linearGradient key={name} id={id+name} x2="0" y2="1">
        {stops.map((stopColor, i) => <stop key={i} offset={i/(stops.length-1)} stopColor={stopColor} />)}
      </linearGradient>)}
      <radialGradient id={id+"shadow"}>
        <stop stopColor="#172a45" stopOpacity=".34" /><stop offset="1" stopColor="#263f5e" stopOpacity="0" />
      </radialGradient>
      <g id={id+"screw"}>
        <circle cy=".7" r="4.5" fill="#081839" />
        <circle r="3.7" fill={`url(#${id}nickel)`} /><path d="M-2.2 1.6 2.2-1.6" stroke="#27334f" strokeWidth="1.4" />
      </g>
      <g id={id+"collar"}>
        <path d="M-1-11H5V-7H11V7H5V11H-1Z" fill={`url(#${id}nickel)`} stroke="#354258" />
        <path d="M5-7V7M8-6V6" stroke="#233149" strokeWidth="1.4" />
      </g>
      <g id={id+"abutment"}>
        <path d="M-20-42H-5L0-37V38L-4 43H-20Z" fill={`url(#${id}nickel)`} stroke="#354258" />
        <path d="M-20-42H-5V42H-20Z" fill="#798a9d" />
        <path d="M-6-41V42" stroke="#f4f6fc" strokeWidth="2" />
        <use href={`#${id}screw`} x="-13" y="-30" /><use href={`#${id}screw`} x="-13" y="30" />
        <use href={`#${id}collar`} />
      </g>
      <g id={id+"carriage"}>
        <ellipse cy="43" rx="55" ry="8" fill={`url(#${id}shadow)`} />
        <use href={`#${id}collar`} x={halfWidth} /><use href={`#${id}collar`} transform={`scale(-1 1) translate(${halfWidth})`} />
        <rect x="-35" y="-36" width="70" height="75" rx="7" fill="#102453" stroke="#112349" strokeWidth="2" />
        <rect x="-35" y="-38" width="70" height="72" rx="6" fill={`url(#${id}bluing)`} stroke="#1e3a74" strokeWidth="1.6" />
        <path d="M-32 30V-30Q-32-35-27-35H28Q32-35 32-30" stroke="#daeaff" opacity=".63" strokeWidth="1.6" />
        <path d="M-31 31H30L33 28" stroke="#6080b8" strokeWidth="1.4" />
        <circle r="18" fill="#ffffff" opacity=".12" /><circle cy="-1" r="18" fill="#0a2459" opacity=".8" />
        <circle cy="-1" r="15.5" stroke="#87a4de" strokeWidth="1" />
        {[-24,24].map(x => <g key={x}><use href={`#${id}screw`} x={x} y="-26" /><use href={`#${id}screw`} x={x} y="23" /></g>)}
      </g>
    </defs>
    <path d="M4 42H796" stroke="#b8c4d2" strokeWidth="3" />
    <path d="M4 46H796" stroke="#e5ebf2" strokeWidth="3" />
    <path d={`M${origin}-45V42M${width-origin}-45V42`} stroke="#657691" strokeWidth="2" strokeDasharray="4 5" />
  </>;
});

function Coil({ id, start, end, middle = false }: {id: string; start: number; end: number; middle?: boolean}) {
  const { front, back } = helix(start, end);
  return <g strokeLinecap="round" strokeLinejoin="round">
    <path d={back} stroke={middle ? "#833109" : "#293b52"} strokeWidth="5.5" />
    <path d={back} stroke={middle ? "#be602e" : "#607388"} strokeWidth="2.8" />
    <path d={front} stroke={middle ? "#7e2b04" : "#172b45"} strokeWidth="6.4" />
    <path d={front} stroke={`url(#${id}${middle ? "bronze" : "steel"})`} strokeWidth="4.8" />
    <path d={front} transform="translate(-.8 -.45)" stroke={middle ? "#ffe4a7" : "#fff"} opacity=".62" strokeWidth="1.15" />
  </g>;
}

function Vector({ v }: { v: number }) {
  const length = 80 * Math.abs(v);
  const tip = Math.min(17, length * .8);
  return <g transform={`translate(0 -61) scale(${Math.sign(v)} 1)`} fill="var(--blue)">
    <path d={`M0 -3H${length-tip}v${3-tip*.65}L${length} 0l${-tip} ${tip*.65}V3H0Z`} />
  </g>;
}

type RigProps = {
  state: State;
  title: string;
  selected?: Side;
  transfer?: number;
  compact?: boolean;
};

export function Rig({ state, title, selected, transfer, compact }: RigProps) {
  const id = useId();
  const { left, right, extension } = state;
  const [a,b] = centres(left.x, right.x);
  const gauge = a + halfWidth + rest;
  const tip = b - halfWidth;
  const readStart = selected === "left" ? b : a, readEnd = selected === "left" ? a : b;
  return <svg className={styles.rig} viewBox={`0 -80 ${width} ${compact ? 134 : 174}`} fill="none" role="img"
    aria-label={`${title}. Left displacement ${fmt(left.x)}, velocity ${fmt(left.v)}. Right displacement ${fmt(right.x)}, velocity ${fmt(right.v)}. Middle spring extension ${signed(extension)}.`}>
    <Hardware id={id} />
    <Coil start={wall} end={a-halfWidth} id={id} />
    <Coil start={a+halfWidth} end={b-halfWidth} id={id} middle />
    <Coil start={b+halfWidth} end={width-wall} id={id} />
    <use href={`#${id}abutment`} x={wall} /><use href={`#${id}abutment`} transform={`translate(${width-wall}) scale(-1 1)`} />
    {(["left", "right"] as const).map(side => <g key={side} transform={`translate(${side === "left" ? a : b})`}>
      <use href={`#${id}carriage`} />
      <text fill="white" textAnchor="middle" y="6.5" fontSize="21" fontWeight="650">{side === "left" ? "L" : "R"}</text>
      {selected ? selected === side
        ? <rect x="-42" y="-45" width="84" height="91" rx="12" stroke="var(--blue)" strokeWidth="4" />
        : <path d="M-21-47H21M-11-57V-47M0-57V-47M11-57V-47" stroke="var(--muted)" strokeWidth="4" />
        : <Vector v={state[side].v} />}
    </g>)}
    {transfer !== undefined && <g>
      <path d={`M${readStart} -64H${readEnd}v13`} stroke="var(--blue)" strokeWidth="2.5" strokeDasharray="6 6" />
      <circle cx={readStart + (readEnd-readStart)*transfer} cy="-64" r="10" fill="var(--blue)" stroke="white" strokeWidth="2" />
    </g>}
    {!compact && <g strokeWidth="3">
      <path d={`M${a+halfWidth} 44V81M${a+halfWidth} 72H${gauge}v-13`} stroke="#586b80" strokeDasharray="6 4" />
      <path d={`M${tip} 44V82`} stroke={copper} strokeWidth="4" />
      <path d={`M${gauge} 72H${tip}`} stroke={copper} strokeWidth="9" />
    </g>}
  </svg>;
}
