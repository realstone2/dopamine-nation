import { cn } from "@/shared/lib/utils";

type Variant =
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "body1"
  | "body2"
  | "caption";

const variantStyles: Record<Variant, string> = {
  h1: "text-3xl font-bold",
  h2: "text-2xl font-bold",
  h3: "text-xl font-bold",
  h4: "text-lg font-bold",
  body1: "text-base",
  body2: "text-sm",
  caption: "text-xs",
};

const variantElements: Record<Variant, keyof React.JSX.IntrinsicElements> = {
  h1: "h1",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  body1: "p",
  body2: "p",
  caption: "span",
};

interface TypographyProps extends React.HTMLAttributes<HTMLElement> {
  variant?: Variant;
  as?: keyof React.JSX.IntrinsicElements;
}

export function Typography({
  variant = "body1",
  as,
  className,
  ...props
}: TypographyProps) {
  const Component = (as ?? variantElements[variant]) as React.ElementType;
  return (
    <Component className={cn(variantStyles[variant], className)} {...props} />
  );
}
