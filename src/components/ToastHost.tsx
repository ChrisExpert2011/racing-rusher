import { useShop } from "../store/ShopContext";
import { Icon } from "./Icon";

export function ToastHost() {
  const { toasts, dismissToast } = useShop();
  if (!toasts.length) return null;
  return (
    <div className="toast-host" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.tone}`}>
          <span className="toast-icon"><Icon name={t.tone === "error" ? "info" : t.tone === "info" ? "check" : "checkCircle"} size={18} /></span>
          <span className="toast-copy"><strong>{t.title}</strong>{t.message && <small>{t.message}</small>}</span>
          <button onClick={() => dismissToast(t.id)} aria-label="Dismiss notification"><Icon name="x" size={16} /></button>
        </div>
      ))}
    </div>
  );
}
