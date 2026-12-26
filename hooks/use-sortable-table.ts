import { useCallback, useEffect, useState } from "react";
import {
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";

export function useSortableTable<T extends { id: string | number }>(table: string) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const refetch = useCallback(
    () =>
      supabase
        .from(table)
        .select("*")
        .order("sort_order", { ascending: true })
        .then(({ data, error }) => {
          if (error) toast.error(`Failed to load: ${error.message}`);
          else setItems(data as T[]);
          setLoading(false);
        }),
    [table],
  );

  useEffect(() => {
    void refetch();
  }, [refetch]);

  const handleDragEnd = async ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;

    const reordered = arrayMove(
      items,
      items.findIndex((i) => i.id === active.id),
      items.findIndex((i) => i.id === over.id),
    );
    setItems(reordered);

    const results = await Promise.all(
      reordered.map((item, i) =>
        supabase.from(table).update({ sort_order: i }).eq("id", item.id),
      ),
    );
    const failed = results.find((r) => r.error);
    if (failed?.error) {
      toast.error(`Failed to save order: ${failed.error.message}`);
      void refetch();
    }
  };

  return { items, setItems, loading, refetch, sensors, handleDragEnd };
}
