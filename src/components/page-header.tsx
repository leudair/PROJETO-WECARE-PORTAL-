import type { ReactNode } from "react";
import { BackButton } from "./back-button";

export function PageHeader({
  title,
  description,
  action,
  hideBack,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  /** Pra telas que ja sao a raiz de uma secao (ex: a primeira que abre depois do login). */
  hideBack?: boolean;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        {!hideBack && (
          <div className="mb-1.5">
            <BackButton />
          </div>
        )}
        <h1 className="text-2xl font-bold tracking-tight text-foreground">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
    </div>
  );
}
