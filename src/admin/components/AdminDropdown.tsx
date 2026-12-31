import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

type Option<T extends string> = { value: T; label: string };
type Props<T extends string> = {
  label: string; value: T; options: readonly Option<T>[];
  onChange: (value: T) => void; disabled?: boolean;
};

// A downward, in-flow menu: no browser auto-flip or clipping by modal boundaries.
export default function AdminDropdown<T extends string>({label, value, options, onChange, disabled}: Props<T>) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  return <div className="mc-dropdown" ref={root}
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false); }}
    onKeyDown={e => {
      if (e.key === "Escape" && open) { e.stopPropagation(); setOpen(false); trigger.current?.focus(); }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!open) { setOpen(true); return; }
        const buttons = Array.from(root.current?.querySelectorAll<HTMLButtonElement>("[data-option]") ?? []);
        if (!buttons.length) return;
        const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
        const next = index < 0 ? (e.key === "ArrowDown" ? 0 : buttons.length - 1)
          : (index + (e.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length;
        buttons[next]?.focus();
      }
    }}>
    <button type="button" disabled={disabled} ref={trigger} className="mc-dropdown-trigger"
      aria-label={label + ": " + (options.find(o => o.value === value)?.label ?? value)}
      aria-expanded={open} aria-controls={open ? menuId : undefined}
      onClick={() => setOpen(v => !v)}>
      <span>{options.find(o => o.value === value)?.label ?? value}</span><ChevronDown size={16}/>
    </button>
    {open && <div className="mc-dropdown-options" id={menuId} role="group" aria-label={label}>
      {options.map(option => <button type="button" data-option key={option.value}
        aria-pressed={option.value === value} onClick={() => {onChange(option.value); setOpen(false); trigger.current?.focus();}}>
        <span>{option.label}</span>{option.value === value && <Check size={15}/>}
      </button>)}
    </div>}
  </div>;
}
