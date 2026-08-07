export default function PatternBg({ opacity = 0.08 }: { opacity?: number }) {
  return (
    <div
      className="pointer-events-none absolute inset-0 bg-repeat"
      style={{ backgroundImage: "url('/images/pattern-circuit.svg')", opacity }}
      aria-hidden="true"
    />
  );
}
