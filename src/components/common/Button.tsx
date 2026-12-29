import React, { type ReactNode } from "react";
import { Link } from "react-router-dom";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "success";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  iconPosition?: "left" | "right";
  to?: string;
  fullWidth?: boolean;
  children?: ReactNode;
  className?: string;
}

export const Button = React.forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>(({
  variant = "primary",
  size = "lg",
  icon,
  iconPosition = "left",
  to,
  fullWidth = false,
  children,
  className = "",
  disabled,
  type = "button",
  ...props
}, ref) => {
  const baseStyles =
    "inline-flex items-center justify-center font-semibold transition-colors duration-150 select-none shrink-0 cursor-pointer disabled:opacity-50 disabled:pointer-events-none";

  const sizeStyles = {
    sm: "px-3 py-1.5 text-xs gap-1.5 rounded-lg min-h-[36px]",
    md: "px-4 py-2 text-xs sm:text-sm gap-2 rounded-lg min-h-[42px] sm:min-h-[38px]",
    lg: "px-4.5 py-2.5 text-xs sm:text-sm gap-2 rounded-lg min-h-[44px] sm:min-h-[40px]",
  };

  const variantStyles = {
    primary:
      "bg-[#0f1e36] text-white border border-[#0f1e36] hover:bg-[#1a3154] shadow-xs",
    secondary:
      "bg-white text-[#0f1e36] border border-[#e2e8f0] hover:bg-slate-50 hover:border-[#cbd5e1] shadow-xs",
    outline:
      "bg-white text-[#0f1e36] border border-[#e2e8f0] hover:bg-slate-50 hover:border-[#44abff]/60 shadow-xs",
    ghost:
      "bg-transparent text-[#475569] hover:bg-slate-100 hover:text-[#0f1e36]",
    danger:
      "bg-rose-600 text-white border border-rose-600 hover:bg-rose-700 shadow-xs",
    success:
      "bg-emerald-600 text-white border border-emerald-600 hover:bg-emerald-700 shadow-xs",
  };

  const combinedClasses = `${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${fullWidth ? "w-full" : ""} ${className}`;

  const content = (
    <>
      {icon && iconPosition === "left" && <span className="shrink-0">{icon}</span>}
      {children && <span>{children}</span>}
      {icon && iconPosition === "right" && <span className="shrink-0">{icon}</span>}
    </>
  );

  if (to && !disabled) {
    return (
      <Link
        to={to}
        ref={ref as React.Ref<HTMLAnchorElement>}
        className={combinedClasses}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      ref={ref as React.Ref<HTMLButtonElement>}
      type={type}
      disabled={disabled}
      className={combinedClasses}
      {...props}
    >
      {content}
    </button>
  );
});

Button.displayName = "Button";
