const paddingClasses = {
  none: "p-0",
  sm: "p-3",
  md: "p-4",
  lg: "p-6",
};

const baseClasses = "rounded-2xl border border-brand-border bg-brand-card";
const hoverableClasses = "transition-all duration-200 hover:border-brand-primary hover:bg-brand-surface";

function Card({
  children,
  padding = "md",
  hoverable = false,
  className = "",
  ...props
}) {
  return (
    <div
      className={`${baseClasses} ${paddingClasses[padding] || paddingClasses.md} ${hoverable ? hoverableClasses : ""} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;
