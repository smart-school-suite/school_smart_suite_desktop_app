import { useCallback, useRef, useState } from "react";

// State that a parent may control. Pass `value` to control it (the parent
// owns it and hears every change through `onChange`); leave `value`
// undefined to let the component keep it, starting at `defaultValue`.
//
//   const [value, setValue] = useControllableState({ value, defaultValue: 0, onChange });
export function useControllableState({ value, defaultValue, onChange }) {
  const isControlled = value !== undefined;
  const [inner, setInner] = useState(defaultValue);
  const current = isControlled ? value : inner;

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const currentRef = useRef(current);
  currentRef.current = current;

  const setValue = useCallback(
    (next) => {
      const resolved = typeof next === "function" ? next(currentRef.current) : next;
      if (Object.is(resolved, currentRef.current)) return;
      if (!isControlled) setInner(resolved);
      onChangeRef.current?.(resolved);
    },
    [isControlled]
  );

  return [current, setValue];
}
