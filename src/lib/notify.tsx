import Link from "next/link";
import { toast } from "sonner";
import { CheckCircle2, CircleAlert, Info, X } from "lucide-react";

type ToastAction = { label: string; href: string };

const tones = {
  success: { Icon: CheckCircle2, tile: "bg-success text-white", role: "status", duration: 3500 },
  error: { Icon: CircleAlert, tile: "bg-destructive text-white", role: "alert", duration: 5000 },
  info: { Icon: Info, tile: "bg-primary text-primary-foreground", role: "status", duration: 4000 },
} as const;

type Tone = keyof typeof tones;

function show(tone: Tone, title: string, description?: string, action?: ToastAction) {
  const { Icon, tile, role, duration } = tones[tone];
  toast.custom(
    (id) => (
      <div
        role={role}
        className="flex w-[min(calc(100vw-2rem),22rem)] items-start gap-3 rounded-2xl border border-border bg-background p-4 shadow-lift"
      >
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tile}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-extrabold text-primary">{title}</p>
          {description && (
            <p className="mt-0.5 text-xs leading-5 text-muted-foreground">{description}</p>
          )}
          {action && (
            <Link
              href={action.href}
              onClick={() => toast.dismiss(id)}
              className="mt-2 inline-block text-xs font-bold text-primary underline-offset-4 hover:underline"
            >
              {action.label}
            </Link>
          )}
        </div>
        <button
          type="button"
          onClick={() => toast.dismiss(id)}
          aria-label="Dismiss notification"
          className="-m-1 rounded-lg p-1 text-muted-foreground transition hover:bg-surface hover:text-primary"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    ),
    { duration },
  );
}

export const notify = {
  success: (title: string, description?: string, action?: ToastAction) =>
    show("success", title, description, action),
  error: (title: string, description?: string) => show("error", title, description),
  info: (title: string, description?: string) => show("info", title, description),
};
