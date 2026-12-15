export interface ToastMessage {
  id: number;
  text: string;
}

export function ToastHost({ toasts }: { toasts: ToastMessage[] }) {
  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="toast">
          {t.text}
        </div>
      ))}
    </div>
  );
}
