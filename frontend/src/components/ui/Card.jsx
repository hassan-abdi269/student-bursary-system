import { forwardRef } from "react";

const Card = forwardRef(function Card(
  { as: Component = "div", padded = false, className = "", children, ...props },
  ref
) {
  return (
    <Component
      ref={ref}
      className={[
        "bg-white rounded-2xl border border-slate-200 shadow-sm",
        padded ? "p-5" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {children}
    </Component>
  );
});

const CardHeader = forwardRef(function CardHeader(
  { className = "", children, actions, ...props },
  ref
) {
  return (
    <div
      ref={ref}
      className={`flex items-start justify-between gap-3 px-5 py-4 border-b border-slate-100 ${className}`}
      {...props}
    >
      <div className="min-w-0">{children}</div>
      {actions && <div className="shrink-0 flex items-center gap-2">{actions}</div>}
    </div>
  );
});

const CardTitle = forwardRef(function CardTitle({ className = "", children, ...props }, ref) {
  return (
    <h3 ref={ref} className={`text-base font-semibold text-slate-900 ${className}`} {...props}>
      {children}
    </h3>
  );
});

const CardSubtitle = forwardRef(function CardSubtitle({ className = "", children, ...props }, ref) {
  return (
    <p ref={ref} className={`mt-0.5 text-sm text-slate-500 ${className}`} {...props}>
      {children}
    </p>
  );
});

const CardBody = forwardRef(function CardBody({ className = "", children, ...props }, ref) {
  return (
    <div ref={ref} className={`px-5 py-4 ${className}`} {...props}>
      {children}
    </div>
  );
});

const CardFooter = forwardRef(function CardFooter({ className = "", children, ...props }, ref) {
  return (
    <div
      ref={ref}
      className={`px-5 py-3 border-t border-slate-100 bg-slate-50/50 rounded-b-2xl ${className}`}
      {...props}
    >
      {children}
    </div>
  );
});

Card.Header = CardHeader;
Card.Title = CardTitle;
Card.Subtitle = CardSubtitle;
Card.Body = CardBody;
Card.Footer = CardFooter;

export default Card;