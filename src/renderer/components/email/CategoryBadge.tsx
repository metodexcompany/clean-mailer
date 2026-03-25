import { CATEGORY_MAP } from '../../../shared/categories';

interface Props {
  categoryId: string;
}

export default function CategoryBadge({ categoryId }: Props) {
  const cat = CATEGORY_MAP[categoryId];
  if (!cat) return null;

  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
      style={{
        backgroundColor: cat.color + '18',
        color: cat.color,
      }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ backgroundColor: cat.color }}
      />
      {cat.name}
    </span>
  );
}
