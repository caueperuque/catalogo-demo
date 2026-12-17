type SwitchProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
};

/** Chave liga/desliga. É um checkbox de verdade por baixo, então funciona com teclado e leitor de tela. */
export const Switch = ({ checked, onChange, label }: SwitchProps) => (
  <label className="flex h-11 cursor-pointer items-center gap-2.5 text-[15px] font-medium">
    <input
      type="checkbox"
      role="switch"
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
      className="peer sr-only"
    />
    <span
      aria-hidden="true"
      className="relative h-7 w-12 shrink-0 rounded-full border border-field bg-surface transition-colors peer-checked:border-accent peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent after:absolute after:top-0.5 after:left-0.5 after:size-[22px] after:rounded-full after:bg-ink-soft after:transition-transform peer-checked:after:translate-x-5 peer-checked:after:bg-accent-ink"
    />
    {label}
  </label>
);
