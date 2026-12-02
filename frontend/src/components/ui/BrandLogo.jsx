import { useTheme } from "../../context/useTheme";

export default function BrandLogo({ className = "" }) {
  const { theme } = useTheme();
  const src = theme === "light"
    ? "/images/brand/cam-gold.png"
    : "/images/brand/cam-white.png";

  return (
    <img
      src={src}
      alt="Champions Arising Ministry"
      className={`object-contain ${className}`}
    />
  );
}
