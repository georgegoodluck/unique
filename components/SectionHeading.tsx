type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  as?: "h1" | "h2";
  className?: string;
};

export default function SectionHeading({
  eyebrow,
  title,
  description,
  as: Tag = "h2",
  className = "",
}: SectionHeadingProps) {
  const size = Tag === "h1" ? "text-h1" : "text-h2";
  const motion = Tag === "h1" ? "animate-rise" : "reveal";

  return (
    <div className={`max-w-3xl ${motion} ${className}`}>
      {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
      <Tag className={size}>{title}</Tag>
      {description && (
        <p className="mt-5 max-w-xl text-lg text-muted">{description}</p>
      )}
    </div>
  );
}
