const variants = {
  primary: "bg-brand-primary text-black hover:bg-brand-primary-light",

  secondary:
    "bg-brand-card text-brand-white border border-brand-border hover:bg-brand-surface",

  outline:
    "border border-brand-primary text-brand-primary hover:bg-brand-primary hover:text-black",

  ghost: "bg-transparent text-brand-white hover:bg-brand-card",
};

const sizes = {
  sm: "px-3 py-2 text-xs",
  md: "px-5 py-2.5 text-sm",
  lg: "px-6 py-3 text-base",
};

function Button({
  children,
  variant = "primary",
  size = "md",
  type = "button",
  disabled = false,
  loading = false,
  className = "",
  onClick,
  ...props
}) {
  const baseStyles = `
    inline-flex items-center justify-center gap-2
    rounded-lg font-semibold
    transition-colors duration-200
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-brand-primary
    focus-visible:ring-offset-2
    focus-visible:ring-offset-brand-background
    disabled:opacity-50
    disabled:cursor-not-allowed
  `;

  const buttonStyles = `
    ${baseStyles}
    ${variants[variant] || variants.primary}
    ${sizes[size] || sizes.md}
    ${className}
  `;

  return (
    <button
      type={type}
      className={buttonStyles}
      disabled={disabled || loading}
      onClick={onClick}
      aria-busy={loading}
      {...props}
    >
      {loading && (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      )}

      {children}
    </button>
  );
}

export default Button;
