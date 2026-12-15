import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="empty-state px-6">
      <p className="eyebrow">404 / NOT FOUND</p>
      <h1 className="font-[Manrope] text-3xl font-light text-white sm:text-5xl">
        Сторінку не знайдено
      </h1>
      <p className="max-w-md text-sm text-zinc-400">
        Запитаний маршрут або сторінка не існують. Поверніться на головну сторінку Umbrella Travel.
      </p>
      <Link
        className="mt-2 border border-[#e31b23] bg-[#e31b23] px-6 py-3 text-xs font-semibold tracking-[0.15em] text-white no-underline transition hover:bg-[#ff3038]"
        href="/"
      >
        ← НА ГОЛОВНУ
      </Link>
    </main>
  )
}
