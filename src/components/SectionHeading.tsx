interface SectionHeadingProps {
  number: string;
  title: string;
  emphasis?: string;
  aside?: string;
  id?: string;
}

export default function SectionHeading({ number, title, emphasis, aside, id }: SectionHeadingProps) {
  return (
    <header className="section-head">
      <span className="section-num">§ {number}</span>
      <h2 id={id} className="section-title">
        {title} {emphasis && <em>{emphasis}</em>}
      </h2>
      {aside && <span className="section-aside">{aside}</span>}
    </header>
  );
}
