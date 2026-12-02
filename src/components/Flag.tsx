// A small country flag from public/flags/<code>.svg (flag-icons, MIT).
export function Flag({ code, title, className = '' }: { code: string | undefined; title?: string; className?: string }) {
  if (!code) return null
  return (
    <img
      className={`flag ${className}`}
      src={`/flags/${code.toLowerCase()}.svg`}
      alt=""
      title={title}
      width={16}
      height={12}
      loading="lazy"
      onError={(e) => (e.currentTarget.style.display = 'none')}
    />
  )
}
