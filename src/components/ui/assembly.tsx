// A set of four hinged corner plates. Clicks and focus belong to the parent.
export function Assembly({ compact = false }: { compact?: boolean }) {
  return (
    <span aria-hidden="true" className={compact ? "assembly small" : "assembly"}>
      <i />
      <i />
      <i />
      <i />
    </span>
  )
}
