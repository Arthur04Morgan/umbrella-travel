export function StaffLoginForm({ error }: { error?: boolean }) {
  return (
    <form
      action="/staff/login"
      className="w-full max-w-md border border-white/10 bg-[#111214]/95 p-8 shadow-2xl"
      method="post"
    >
        <p className="text-[10px] font-semibold tracking-[0.28em] text-[#e31b23]">UMB / STAFF ACCESS</p>
        <h1 className="mt-5 font-[Manrope] text-4xl font-light tracking-tight text-white">
          Панель співробітників
        </h1>
        <p className="mt-4 text-sm leading-6 text-zinc-400">
          Введіть службовий пароль, щоб редагувати напрямки, рейтинги та відгуки.
        </p>
        <label className="mt-8 block text-[10px] tracking-[0.18em] text-zinc-500">
          ПАРОЛЬ
          <input
            autoComplete="current-password"
            className="mt-3 block w-full border border-white/15 bg-[#1b1c1f] px-4 py-4 text-base tracking-[0.2em] text-white outline-none transition focus:border-[#e31b23]"
            name="password"
            required
            type="password"
          />
        </label>
        {error && <p className="mt-4 border-l-2 border-[#e31b23] bg-red-950/20 p-3 text-sm text-red-200">Невірний пароль або доступ тимчасово заблоковано.</p>}
        <button
          className="mt-7 flex w-full items-center justify-between bg-[#e31b23] px-5 py-4 text-[11px] font-semibold tracking-[0.15em] text-white transition hover:bg-[#ff3038] disabled:opacity-50"
          type="submit"
        >
          УВІЙТИ <span>→</span>
        </button>
    </form>
  )
}
