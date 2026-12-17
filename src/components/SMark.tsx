/** The S cut-tile mark (same outline as public/brand/s-mark.svg), filled with currentColor so it takes the colour of its context. */
export default function SMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="16 16 224 224" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M68 16H188A52 52 0 0 1 240 68A4 4 0 0 1 236 72H90A14 14 0 0 0 90 100H236A4 4 0 0 1 240 104V188A52 52 0 0 1 188 240H68A52 52 0 0 1 16 188A4 4 0 0 1 20 184H166A14 14 0 0 0 166 156H20A4 4 0 0 1 16 152V68A52 52 0 0 1 68 16Z"
      />
    </svg>
  );
}
