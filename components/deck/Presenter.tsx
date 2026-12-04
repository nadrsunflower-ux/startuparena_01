'use client';

import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { SLIDES, chapterOf } from '@/lib/slides';
import { CHANNEL, type DeckMessage } from './DeckContext';
import { Wordmark } from '@/components/ui/Logo';

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export default function Presenter() {
  const [index, setIndex] = useState(0);
  const [sub, setSub] = useState({ step: 0, steps: 0 });
  const [connected, setConnected] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(true);
  const [now, setNow] = useState<string>('');
  const chan = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const ch = new BroadcastChannel(CHANNEL);
    chan.current = ch;
    ch.onmessage = (e: MessageEvent<DeckMessage>) => {
      if (e.data.type === 'state') {
        setIndex(e.data.index);
        setSub({ step: e.data.step ?? 0, steps: e.data.steps ?? 0 });
        setConnected(true);
      }
    };
    ch.postMessage({ type: 'hello' } satisfies DeckMessage);
    return () => ch.close();
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      if (running) setElapsed((s) => s + 1);
      setNow(new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }));
    }, 1000);
    return () => clearInterval(t);
  }, [running]);

  const send = useCallback((m: DeckMessage) => chan.current?.postMessage(m), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) {
        e.preventDefault();
        send({ type: 'next' });
      }
      if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) {
        e.preventDefault();
        send({ type: 'prev' });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [send]);

  const cur = SLIDES[index];
  const nxt = SLIDES[index + 1];

  return (
    <div className="min-h-screen overflow-y-auto bg-ink p-8 text-white">
      <header className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Wordmark className="text-[20px]" />
          <span className="text-white/50">발표자 화면</span>
          <span className={`flex items-center gap-2 rounded-full px-3 py-1 text-[13px] ${connected ? 'bg-success/20 text-[#5fe3a1]' : 'bg-white/10 text-white/60'}`}>
            <span className={`h-2 w-2 rounded-full ${connected ? 'bg-success' : 'bg-white/40'}`} />
            {connected ? '덱과 연결됨' : '덱 창을 열어 두세요 (메인 화면에서 P)'}
          </span>
        </div>
        <div className="flex items-center gap-6">
          <span className="mono text-[18px] text-white/60">{now}</span>
          <div className="flex items-center gap-2 rounded-xl bg-white/8 px-4 py-2">
            <button type="button" className="mono text-[34px] font-semibold text-yellow" onClick={() => setRunning((r) => !r)} title="누르면 멈춤/계속">
              {fmt(elapsed)}
            </button>
            <button type="button" onClick={() => setElapsed(0)} aria-label="타이머 처음부터" className="rounded-lg p-2 text-white/60 hover:bg-white/10">
              <RotateCcw size={18} />
            </button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-[1.6fr_1fr] gap-6">
        <section className="rounded-2xl bg-white/[0.06] p-8">
          <div className="mb-3 flex items-center gap-3 text-[15px]">
            <span className="mono rounded-md bg-arena px-2 py-0.5 font-semibold">
              {String(index + 1).padStart(2, '0')} / {SLIDES.length}
            </span>
            <span className="font-bold text-yellow">{chapterOf(cur.chapter) ? `${chapterOf(cur.chapter)!.no} ${chapterOf(cur.chapter)!.name}` : cur.label}</span>
            {sub.steps > 0 && (
              <span className="ml-auto flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[14px] font-semibold text-white/80">
                {cur.id.startsWith('sim-') ? '장면' : '단계'} {sub.step + 1} / {sub.steps + 1}
                <span className="text-white/50">· {sub.step < sub.steps ? '→ 누르면 다음 내용' : '→ 누르면 다음 슬라이드'}</span>
              </span>
            )}
          </div>
          <h1 className="mb-8 text-[34px] font-extrabold leading-tight">{cur.title}</h1>
          <ul className="space-y-5">
            {cur.notes.map((n, i) => (
              <li key={i} className="flex gap-4 text-[24px] leading-relaxed text-white/90">
                <span className="mt-[14px] h-2.5 w-2.5 shrink-0 rounded-full bg-yellow" />
                {n}
              </li>
            ))}
          </ul>
        </section>
        <aside className="flex flex-col gap-6">
          <div className="rounded-2xl bg-white/[0.06] p-6">
            <p className="mb-2 text-[14px] font-semibold text-white/50">다음 슬라이드</p>
            {nxt ? (
              <>
                <p className="mb-1 text-[13px] font-bold text-tint-blue-60">{chapterOf(nxt.chapter) ? `${chapterOf(nxt.chapter)!.no} ${chapterOf(nxt.chapter)!.name}` : nxt.label}</p>
                <p className="text-[22px] font-bold leading-snug">{nxt.title}</p>
              </>
            ) : (
              <p className="text-[20px] text-white/60">마지막 슬라이드입니다</p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => send({ type: 'prev' })} className="flex items-center justify-center gap-2 rounded-2xl bg-white/10 py-6 text-[20px] font-bold hover:bg-white/15">
              <ChevronLeft /> 이전
            </button>
            <button type="button" onClick={() => send({ type: 'next' })} className="flex items-center justify-center gap-2 rounded-2xl bg-arena py-6 text-[20px] font-bold hover:bg-arena-hover">
              다음 <ChevronRight />
            </button>
          </div>
          <div className="rounded-2xl bg-white/[0.06] p-4">
            <p className="mb-3 text-[14px] font-semibold text-white/50">바로 가기</p>
            <div className="grid grid-cols-4 gap-2">
              {SLIDES.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => send({ type: 'goto', index: i })}
                  className={`rounded-lg px-2 py-2 text-left text-[12px] leading-tight ${i === index ? 'bg-arena text-white' : 'bg-white/5 text-white/70 hover:bg-white/10'}`}
                >
                  <span className="mono mr-1 opacity-60">{i + 1}</span>
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
