export function RoundButton({ label, ...props }: { label: string } & React.ComponentProps<'button'>) {
  return (
    <button
      type="button"
      aria-label={label}
      className="grid size-11 cursor-pointer place-items-center rounded-full hover:bg-foreground/8 disabled:cursor-default disabled:opacity-30"
      {...props}
    />
  )
}
