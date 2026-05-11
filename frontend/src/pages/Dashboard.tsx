import { useEffect, useState } from "react";
import { api } from "../api";

interface Horse {
  id: number;
  name: string;
  created_at: string;
}

export default function Dashboard() {
  const [horses, setHorses] = useState<Horse[]>([]);
  const [input, setInput] = useState("");
  const [telegramId, setTelegramId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [telegramSaved, setTelegramSaved] = useState(false);

  async function load() {
    try {
      const r = await api.getTrackedHorses();
      setHorses(r.horses);
    } catch (e: any) {
      setError(e?.message ?? "Failed to load horses");
    }
  }

  useEffect(() => {
    load();
    api.me().then((r) => {
      if (r.user.telegram_chat_id) setTelegramId(r.user.telegram_chat_id);
    });
  }, []);

  async function addHorse(e: React.FormEvent) {
    e.preventDefault();
    const name = input.trim();
    if (!name) return;
    setError("");
    setLoading(true);
    try {
      await api.trackHorse(name);
      setInput("");
      load();
    } catch (e: any) {
      setError(e?.message ?? "Failed to add horse");
    } finally {
      setLoading(false);
    }
  }

  async function removeHorse(horseId: number) {
    setError("");
    try {
      await api.untrackHorse(horseId);
      load();
    } catch (e: any) {
      setError(e?.message ?? "Failed to remove horse");
    }
  }

  async function saveTelegram(e: React.FormEvent) {
    e.preventDefault();
    if (!telegramId.trim()) return;
    setError("");
    try {
      await api.updateTelegram(telegramId.trim());
      setTelegramSaved(true);
    } catch (e: any) {
      setError(e?.message ?? "Failed to save Telegram ID");
    }
  }

  return (
    <>
      <h1 style={{ marginTop: 0, marginBottom: "1rem" }}>Tracked horses</h1>
      <p style={{ color: "var(--text-muted)", marginBottom: "1.5rem", fontSize: "0.95rem" }}>
        Add horses by name. You’ll get alerts when they’re entered, declared, or have odds (UK racing only). Alerts are sent via Telegram.
      </p>

      <form className="add-form" onSubmit={addHorse}>
        <input
          placeholder="Horse name"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
        />
        <button type="submit" className="btn btn-primary" disabled={loading}>
          Add
        </button>
      </form>

      {error && <p className="err-msg">{error}</p>}

      <ul className="horse-list">
        {horses.map((h) => (
          <li key={h.id} className="horse-item">
            <span>{h.name}</span>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => removeHorse(h.id)}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      {horses.length === 0 && (
        <p style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>
          No horses tracked yet. Add one above.
        </p>
      )}

      <section className="telegram-section">
        <h2 style={{ fontSize: "1.1rem", marginBottom: "0.5rem" }}>Telegram</h2>
        <p>
          To receive alerts, create a Telegram bot via @BotFather, start a chat with it, and add your Telegram chat ID below. (Get chat ID from @userinfobot or similar.)
        </p>
        <form onSubmit={saveTelegram} style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <input
            placeholder="Telegram chat ID"
            value={telegramId}
            onChange={(e) => { setTelegramId(e.target.value); setTelegramSaved(false); }}
            style={{ maxWidth: "240px", padding: "0.6rem 0.75rem", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius)", color: "var(--text)" }}
          />
          <button type="submit" className="btn btn-primary">
            Save
          </button>
          {telegramSaved && <span style={{ color: "var(--success)", alignSelf: "center" }}>Saved</span>}
        </form>
      </section>
    </>
  );
}
