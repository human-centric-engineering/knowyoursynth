'use client';

import { Button } from '@/components/ui/button';
import { CHECKLIST, type ChecklistStep } from '@/lib/app/learn/lesson';
import { useLocalStorage } from '@/lib/hooks/use-local-storage';

/**
 * "A first look at any new synth" (`f-learn` t-375): six small jobs to tick off. Ticks are kept in this browser
 * (`useLocalStorage`), so a reader who is not signed in keeps them too (the feature's ruling).
 */

export const CHECKLIST_STORAGE_KEY = 'kys.learn.first-look.v1';

/** The known step ids in what was stored; anything else this browser holds under the key counts as nothing ticked. */
function tickedSteps(stored: unknown): string[] {
  if (!Array.isArray(stored)) return [];
  return stored.filter(
    (id): id is string => typeof id === 'string' && CHECKLIST.some((s) => s.id === id)
  );
}

export function Checklist({
  onShow,
  where,
}: {
  onShow: (step: ChecklistStep) => void;
  /** Where each step's controls are on the picked synth, by step id. */
  where: Record<string, string>;
}) {
  const [ticked, setTicked] = useLocalStorage<unknown>(CHECKLIST_STORAGE_KEY, []);
  const done = new Set(tickedSteps(ticked));
  const toggle = (id: string, on: boolean) =>
    setTicked((prev: unknown) => {
      const kept = tickedSteps(prev).filter((x) => x !== id);
      return on ? [...kept, id] : kept;
    });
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
              <span>{where[step.id]}</span>
            </label>
            <Button variant="secondary" size="sm" onClick={() => onShow(step)}>
              Show me
            </Button>
          </li>
        ))}
      </ol>
    </>
  );
}
