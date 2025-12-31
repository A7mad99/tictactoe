export default function Cell({ value, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={[
        "h-20 w-20 sm:h-24 sm:w-24",
        "rounded-2xl border border-slate-200 bg-white",
        "flex items-center justify-center",
        "text-4xl font-extrabold tracking-tight",
        "transition-all duration-150",
        "hover:shadow-md hover:-translate-y-[1px]",
        "active:translate-y-0 active:scale-[0.99]",
        "focus:outline-none focus:ring-2 focus:ring-slate-300",
        "disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:shadow-none disabled:hover:translate-y-0",
        value === "X" ? "text-blue-600" : "",
        value === "O" ? "text-rose-600" : "",
      ].join(" ")}
    >
      {value}
    </button>
  );
}
