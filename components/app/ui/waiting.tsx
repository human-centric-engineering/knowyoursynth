import { Dial } from '@/components/app/ui/dial';

/** Something on its way, where it will stand: the dial fills over and over, and the words say what is coming. */
export function Waiting({ children }: { children: string }) {
  return (
    <div role="status" className="kys-waiting">
      <Dial value={0.6} size={72} />
      <span>{children}</span>
    </div>
  );
}
