import TypeText from "./TypeText";

export default function Prompt({
  label,
  invert = false,
  className = "",
}: {
  label: string;
  invert?: boolean;
  className?: string;
}) {
  return (
    <p className={`${invert ? "eyebrow-invert" : "eyebrow"} ${className}`}>
      <span className="text-flutter">// </span>
      <TypeText
        text={label}
        trigger="inView"
        speed={32}
        showCursor={false}
        className={invert ? "text-paper/80" : "text-ink"}
      />
    </p>
  );
}
