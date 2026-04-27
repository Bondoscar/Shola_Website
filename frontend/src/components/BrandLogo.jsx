import { Waves } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

export default function BrandLogo({ variant = "light", size = "md" }) {
  const { settings } = useSettings();
  const brandName = settings?.brand_name || "Atlantech Inc.";
  const brandShort = settings?.brand_short || "Atlantech";
  const logo = settings?.logo_url;

  const dark = variant === "dark";
  const dotColor = dark ? "text-emerald-400" : "text-emerald-500";

  const iconSize = size === "lg" ? "h-10 w-10" : "h-9 w-9";
  const iconInner = size === "lg" ? "h-5 w-5" : "h-4 w-4";
  const textSize = size === "lg" ? "text-xl" : "text-lg";

  return (
    <div className="flex items-center gap-2.5">
      {logo ? (
        <img
          src={logo}
          alt={brandName}
          className={`${iconSize} rounded-xl object-cover`}
        />
      ) : (
        <div
          className={`${iconSize} rounded-xl flex items-center justify-center ${
            dark
              ? "bg-emerald-500 text-slate-950"
              : "bg-slate-950 text-emerald-400"
          }`}
        >
          <Waves className={iconInner} strokeWidth={2.5} />
        </div>
      )}
      <span
        className={`font-display font-semibold tracking-tight ${textSize} ${
          dark ? "text-white" : "text-slate-900"
        }`}
        data-testid="brand-name"
      >
        {brandShort}
        <span className={dotColor}>.</span>
      </span>
    </div>
  );
}
