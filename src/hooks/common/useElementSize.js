import { useCallback, useEffect, useState } from "react";

// Measures an element and follows its size. Attach the returned callback
// ref to the element: const [ref, { width, height }] = useElementSize();
export function useElementSize() {
  const [node, setNode] = useState(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!node) return undefined;
    const update = () => {
      const { width, height } = node.getBoundingClientRect();
      setSize((prev) => (prev.width === width && prev.height === height ? prev : { width, height }));
    };
    update();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);

  const ref = useCallback((element) => setNode(element), []);
  return [ref, size];
}
