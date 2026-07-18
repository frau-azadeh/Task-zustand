import React from "react";

import { useSortable } from "@dnd-kit/sortable";

import { CSS } from "@dnd-kit/utilities";

interface Props {
  tag: {
    id: string;
    label: string;
    color: string;
  };

  active: boolean;

  onClick: () => void;
}

export default function SortableTag({ tag, active, onClick }: Props) {
  const {
    attributes,

    listeners,

    setNodeRef,

    transform,

    transition,
  } = useSortable({
    id: tag.id,
  });

  const dragStyle = {
    transform: CSS.Transform.toString(transform),

    transition,
  };

  return (
    <button
      ref={setNodeRef}

      {...attributes}

      {...listeners}

      onClick={onClick}

      type="button"

      style={{
        ...dragStyle,

        backgroundColor: active ? tag.color + "15" : "white",

        color: active ? tag.color : "#64748b",

        borderColor: active ? tag.color + "40" : "#e2e8f0",
      }}

      className="
flex
items-center
gap-1
px-3
py-1.5
rounded-lg
border
text-xs
font-bold
transition-all
cursor-grab
active:cursor-grabbing
"
    >
      {active && <span>✓</span>}

      {tag.label}
    </button>
  );
}
