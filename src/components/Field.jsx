/** Labelled input used across the forms. Pass `as="textarea"` or `as="select"` for other controls. */
function Field({ label, as = "input", className = "", children, ...props }) {
  const Control = as;
  return (
    <label className={`flex flex-col gap-1 ${className}`}>
      <span className="text-xs font-medium text-slate-500">{label}</span>
      <Control
        {...props}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
      >
        {children}
      </Control>
    </label>
  );
}

export default Field;
