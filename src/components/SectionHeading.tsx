interface SectionHeadingProps {
  /** Short mono label above the title, e.g. "Projects". */
  label: string;
  title: string;
  aside?: string;
  id?: string;
}

export default function SectionHeading({ label, title, aside, id }: SectionHeadingProps) {
  return (
    <header className="section-head">
      <p className="label">{label}</p>
      <h2 id={id} className="section-title">
        {title}
      </h2>
      {aside && <p className="section-aside label">{aside}</p>}
    </header>
  );
}
