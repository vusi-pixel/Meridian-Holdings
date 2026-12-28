// "You have the watch": a small drill with invented data. Core brings three suggestions; nothing moves until one is approved by
// pressing and holding. It works with the keyboard, and without motion.
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const CABLE = 'M-10 196C120 214 210 262 330 268S560 226 690 262S800 330 850 344', DRIFT = 'M742 74C690 128 622 176 552 214', AWAY = 'M552 214C520 236 470 230 420 190S300 110 196 84';
const CHOICES = [
  { id: 'high', name: 'Watch from above', who: 'High Watch', p: 'High Watch turns its cameras on the vessel and follows it.', why: 'It gives nothing away and needs no machine to leave its post.', cost: 'Nothing beyond the patrol already flying.', risk: 'If the vessel drops an anchor, nobody is close enough to stop it.',
    route: 'M118 92C250 40 400 60 520 150', time: '02:58', result: 'The vessel crossed the cable without slowing. High Watch kept its track and a clear picture. Nothing more was needed tonight.', log: 'Vessel clear of the cable. Track and pictures saved.' },
  { id: 'sea', name: 'Go and ask', who: 'Sea Patrol', p: 'Sea Patrol leaves harbour, identifies the vessel and hails it by radio.', why: 'Most vessels answer when they are asked.', cost: 'Forty minutes, with no patrol vessel in the harbour until it returns.', risk: 'The vessel may turn away before it has been identified.',
    route: 'M172 470C260 430 400 350 516 236', time: '02:53', result: 'It answered the second call: a fishing boat with a failed transmitter. It changed course, and Sea Patrol stayed until it was clear of the cable.', log: 'Vessel identified. Course changed.' },
  { id: 'deep', name: 'Guard the cable', who: 'Deep Survey', p: 'Deep Survey dives to the cable and waits where the vessel will cross it.', why: 'It puts eyes on the cable itself, before and after.', cost: 'About two hours under water, out of contact for most of it.', risk: 'It can record damage, but it cannot prevent it.',
    route: 'M172 470C280 470 440 400 540 262', time: '04:21', result: 'The cable is untouched. Deep Survey also found a lost anchor thirty metres away that was not there last month, and marked it for recovery.', log: 'Cable inspected, no damage. One object marked.' },
];

function Hold({ onDone, calm, label }) {
  const fill = useRef(), tween = useRef();
  const start = () => { tween.current?.kill(); tween.current = gsap.to(fill.current, { scaleX: 1, duration: calm ? .9 : 1.1, ease: 'none', onComplete: onDone }); };
  const stop = () => { tween.current?.kill(); tween.current = gsap.to(fill.current, { scaleX: 0, duration: .3, ease: 'power2.out' }); };
  useEffect(() => () => tween.current?.kill(), []);
  return <button type="button" className="dr-hold" onPointerDown={e => { if (e.button === 0) start(); }} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onContextMenu={e => e.preventDefault()}
    onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); } }} onKeyUp={stop} onBlur={stop}><i ref={fill} /><span>{label}</span></button>;
}

const Detail = ({ of }) => <div className="dr-detail"><p>{of.p}</p><dl className="dr-why"><div><dt>Why</dt><dd>{of.why}</dd></div><div><dt>Cost</dt><dd>{of.cost}</dd></div><div><dt>Risk</dt><dd>{of.risk}</dd></div></dl></div>;
const REACHES = 'It will reach the cable in about 40 minutes. Core suggests:';
// Unseen: the tallest step with every choice's reasons, so the panel has its full height from the start
const Room = () => <div className="dr-panel dr-size" aria-hidden="true"><p className="dr-status">{REACHES}</p><div className="dr-choices">{CHOICES.map(c => <div key={c.id} className="dr-choice"><b>{c.name}</b><span>{c.who}</span></div>)}</div><div className="dr-stack">{CHOICES.map(c => <Detail key={c.id} of={c} />)}</div><div className="dr-hold" /></div>;

function Drill({ calm }) {
  const [step, setStep] = useState('watch'), [picked, pick] = useState('sea'), box = useRef(), contact = useRef(), machineAt = useRef(), route = useRef(), drift = useRef(), away = useRef();
  const choice = CHOICES.find(c => c.id === picked);
  const move = (el, path, t) => { const L = path.getTotalLength(), p = path.getPointAtLength(L * t), n = path.getPointAtLength(Math.min(L, L * t + 1)), b = path.getPointAtLength(Math.max(0, L * t - 1)); el.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${Math.atan2(n.y - b.y, n.x - b.x) * 180 / Math.PI})`); };

  // the vessel drifts towards the cable until Core has something to suggest
  useEffect(() => {
    if (step !== 'watch') return; const s = { t: 0 }; move(contact.current, drift.current, 0);
    if (calm) { move(contact.current, drift.current, .72); setStep('choose'); return; }
    const tl = gsap.timeline({ paused: true, onComplete: () => setStep('choose') }).to(s, { t: .72, duration: 3.4, ease: 'none', onUpdate: () => move(contact.current, drift.current, s.t) });
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { tl.play(); seen.disconnect(); } }, { threshold: .4 }); seen.observe(box.current);
    return () => { tl.kill(); seen.disconnect(); };
  }, [step, calm]);

  // approved: the machine goes, and the night plays out
  useEffect(() => {
    if (step !== 'act') return; const s = { m: 0, c: .72, a: 0 }, turns = picked === 'sea', me = machineAt.current; me.style.opacity = 1;
    const paint = () => { move(me, route.current, s.m); if (s.a > 0) move(contact.current, away.current, s.a); else move(contact.current, drift.current, s.c); };
    if (calm) { Object.assign(s, { m: 1, c: 1, a: turns ? .6 : .72 }); paint(); setStep('report'); return; }
    const tl = gsap.timeline({ onUpdate: paint, onComplete: () => setStep('report') }).to(s, { m: 1, duration: 3.2, ease: 'power1.inOut' }, 0).to(s, { c: 1, duration: 2.6, ease: 'none' }, 0).to(s, { a: turns ? .62 : .72, duration: 2.6, ease: 'power1.inOut' }, 2.7);
    return () => tl.kill();
  }, [step, calm, picked]);

  const status = { watch: 'High Watch has found a vessel that is not saying who it is.', choose: REACHES, act: `Approved. ${choice.who} is on its way.`, report: choice.result }[step];
  const log = [['02:11', 'Vessel found, no signal.'], ...(step === 'watch' ? [] : [['02:13', 'Three choices shown.']]), ...(step === 'act' || step === 'report' ? [['02:14', `You approved: ${choice.name.toLowerCase()}.`]] : []), ...(step === 'report' ? [[choice.time, choice.log]] : [])];
  const arrows = e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const next = CHOICES[(CHOICES.indexOf(choice) + d + 3) % 3]; pick(next.id); box.current.querySelector(`[data-id="${next.id}"]`)?.focus(); };
  return <div className="dr" ref={box}>
    <div className="dr-map">
      <svg viewBox="0 0 840 620" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`Night chart of a stretch of coast. An undersea cable runs across it. ${status}`}>
        <g className="dr-depth">{[0, 1, 2, 3, 4, 5].map(i => <path key={i} d={`M${-20 + i * 4} ${392 - i * 58}C${120 + i * 26} ${430 - i * 60} ${210 + i * 48} ${520 - i * 62} ${330 + i * 66} ${640 - i * 30}`} />)}</g>
        <path className="dr-land" d="M-10 430C60 436 96 462 140 470S196 520 214 560S250 610 262 640L-10 640Z" /><path className="dr-coast" d="M-10 430C60 436 96 462 140 470S196 520 214 560S250 610 262 640" />
        <path className="dr-cable" d={CABLE} /><path ref={drift} d={DRIFT} className="dr-drift" /><path ref={away} d={AWAY} className="dr-none" />
        <path ref={route} d={choice.route} className={`dr-route ${step === 'watch' ? 'dr-none' : ''}`} pathLength="1" />
        <circle className="dr-orbit" cx="118" cy="92" r="34" /><text x="164" y="98">High Watch</text><circle className="dr-home" cx="172" cy="470" r="5" /><text x="84" y="512">Harbour</text><text x="26" y="184">Cable</text>
        <g ref={machineAt} style={{ opacity: 0 }}><path className="dr-machine" d="M-15 -8L9 -8L19 8L-5 8Z" /></g><g ref={contact}><circle className="dr-ping" r="20" /><path className="dr-contact" d="M13 0L-9 8L-9 -8Z" /></g>
      </svg>
    </div>
    <div className="dr-side"><Room /><div className="dr-panel">
      <p className="dr-status" aria-live="polite">{status}</p>
      {step === 'choose' && <>
        <div role="radiogroup" aria-label="Core’s suggestions" className="dr-choices" onKeyDown={arrows}>{CHOICES.map(c => <button key={c.id} data-id={c.id} type="button" role="radio" aria-checked={c.id === picked} tabIndex={c.id === picked ? 0 : -1} className="dr-choice" onClick={() => pick(c.id)}><b>{c.name}</b><span>{c.who}</span></button>)}</div>
        <div aria-live="polite"><Detail of={choice} /></div>
        <Hold calm={calm} label="Press and hold to approve" onDone={() => setStep('act')} />
      </>}
      {step !== 'choose' && <ol className="dr-log" aria-label="Decision record">{log.map(([t, l]) => <li key={t}><span className="st-num">{t}</span><span>{l}</span></li>)}</ol>}
      {step === 'report' && <button type="button" className="dr-again" onClick={() => { machineAt.current.style.opacity = 0; setStep('watch'); }}>Run it again</button>}
    </div></div>
  </div>;
}

export function mountDrill(calm) {
  const box = document.querySelector('[data-st-drill]'); if (!box) return;
  createRoot(box).render(<Drill calm={calm} />);
  // everything below stands a little lower once the drill is in place, so the scenes there take their new positions
  let height = box.offsetHeight, wait; if (!calm) new ResizeObserver(([e]) => { const now = e.target.offsetHeight; if (Math.abs(now - height) < 2) return; height = now; clearTimeout(wait); wait = setTimeout(() => ScrollTrigger.refresh(), 80); }).observe(box);
}
