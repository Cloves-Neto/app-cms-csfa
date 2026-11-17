import type { TagItem } from "../types/tag.types";

interface TagBadgeProps {
  tag: TagItem;
}

export function TagBadge({ tag }: TagBadgeProps) {
  const isHex = tag.color?.startsWith("#");

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border ${
        isHex ? "text-[#0f1e36]" : tag.color
      }`}
      style={
        isHex
          ? {
              backgroundColor: `${tag.color}20`,
              borderColor: `${tag.color}50`,
              color: tag.color,
            }
          : undefined
      }
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
      <span>{tag.name}</span>
    </span>
  );
}
