type Props = {
  name: string;
  price: string;
  term: string;
  desc: string;
  items: string[];
  featured?: boolean;
};

export default function PlanCard({ name, price, term, desc, items, featured = false }: Props) {
  return (
    <div
      data-plan
      className={`flex h-full flex-col gap-2.5 rounded-[var(--radius-lg)] border bg-surface p-8 text-ink ${
        featured
          ? "border-ink shadow-[0_0_0_1px_var(--color-ink),0_30px_80px_-30px_rgb(17_17_20/0.35)]"
          : "border-line"
      }`}
    >
      <p className="text-[21px] font-semibold">{name}</p>
      <p className="mt-2 font-display text-[34px] leading-tight tracking-[-0.01em]">{price}</p>
      <p className="text-sm text-muted">{term}</p>
      <p className="border-b border-line pb-4 text-muted">{desc}</p>
      <ul className="mt-1.5 grid gap-2.5 text-[15px]">
        {items.map((item) => (
          <li
            key={item}
            className="relative pl-[22px] before:absolute before:top-2 before:left-0.5 before:size-2 before:rotate-45 before:rounded-[2px] before:bg-ink"
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
