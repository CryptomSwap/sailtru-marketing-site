import { useEffect, useId, useRef, useState, type ReactNode } from "react";

export function useDisclosure() {
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const id = useId();

  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!open) return;
    function dismiss(event: Event) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [open]);

  return {
    open, close, setOpen, id,
    container: { ref: root, onKeyDown: (e: React.KeyboardEvent) => {
      if (open && e.key === "Escape") {
        e.stopPropagation();
        close();
      }
    } },
    toggle: { ref: trigger, "aria-controls": open ? id : undefined, "aria-expanded": open }
  };
}

type Option<T> = { value: T; label: string; icon?: ReactNode };

export function DemoPicker<T extends string>({ label, options, value, onChange, disabled }: {
  label: string; options: Option<T>[]; value: T; onChange: (value: T) => void; disabled?: boolean;
}) {
  const { open, close, setOpen, id, container, toggle } = useDisclosure();
  const selected = options.find(item => item.value === value)!;
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) list.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus({ preventScroll: true });
  }, [open]);

  return <div className="sd-picker" {...container}>
    <button type="button" {...toggle} disabled={disabled} aria-label={label + ", " + selected.label}
      onClick={() => setOpen(!open)} onKeyDown={event => {
        if (["ArrowDown", "ArrowUp"].includes(event.key)) {
          event.preventDefault();
          setOpen(true);
        }
      }}>
      {selected.icon}<span>{selected.label}</span>
      <svg aria-hidden width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="m4 6 4 4 4-4"/>
      </svg>
    </button>
    {open && <div className="sd-menu" id={id} ref={list} role="group" aria-label={label}
      onKeyDown={event => {
        const buttons = Array.from(event.currentTarget.querySelectorAll("button"));
        const i = buttons.indexOf(event.target as HTMLButtonElement);
        const target = { ArrowUp: i-1, ArrowDown: i+1, Home: 0, End: buttons.length-1 }[event.key];
        if (target === undefined) return;
        event.preventDefault();
        buttons[(target + buttons.length) % buttons.length].focus();
      }}>
      {options.map(item => <button type="button" key={item.value} aria-pressed={value === item.value}
        onClick={() => { close(); onChange(item.value); }}>
        {item.icon}{item.label}
        {value === item.value && <svg aria-hidden width="15" height="15" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.6" fill="none">
          <path d="m2 8 4 4 8-8"/>
        </svg>}
      </button>)}
    </div>}
  </div>;
}
