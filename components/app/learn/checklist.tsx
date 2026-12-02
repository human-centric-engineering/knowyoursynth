'use client';

import { CHECKLIST, type ChecklistStep } from '@/lib/app/learn/lesson';
import { useLocalStorage } from '@/lib/hooks/use-local-storage';

/**
 * "A first look at any new synth" (`f-learn` t-375): six small jobs to tick off. Ticks are kept in this browser
 * (`useLocalStorage`), so a reader who is not signed in keeps them too (the feature's ruling).
 */

export const CHECKLIST_STORAGE_KEY = 'kys.learn.first-look.v1';

export function Checklist({ onShow }: { onShow: (step: ChecklistStep) => void }) {
  const [ticked, setTicked] = useLocalStorage<string[]>(CHECKLIST_STORAGE_KEY, []);
  const done = new Set(ticked.filter((id) => CHECKLIST.some((s) => s.id === id)));
  const toggle = (id: string, on: boolean) =>
    setTicked((prev) =>
      on ? [...prev.filter((x) => x !== id), id] : prev.filter((x) => x !== id)
    );
  return (
    <>
      <div
        className="prog"
        role="progressbar"
        aria-label="Checklist progress"
        aria-valuemin={0}
        aria-valuemax={CHECKLIST.length}
        aria-valuenow={done.size}
      >
        <i style={{ width: `${(done.size / CHECKLIST.length) * 100}%` }} />
      </div>
      <ol className="check">
        {CHECKLIST.map((step) => (
          <li key={step.id} className={done.has(step.id) ? 'done' : undefined}>
            <input
              type="checkbox"
              id={`first-look-${step.id}`}
              checked={done.has(step.id)}
              onChange={(e) => toggle(step.id, e.target.checked)}
            />
            <label htmlFor={`first-look-${step.id}`}>
              <b>{step.title}</b>
              <span>{step.where}</span>
            </label>
            <button type="button" onClick={() => onShow(step)}>
              Show me
            </button>
          </li>
        ))}
      </ol>
    </>
  );
}
