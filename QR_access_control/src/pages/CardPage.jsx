import { useState } from "react";
import { fetchUserCard, regenerateQr } from "../lib/api";

function CardPage() {
  const [userId, setUserId] = useState("");
  const [card, setCard] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadCard() {
    if (!userId) return;

    setLoading(true);
    setError("");
    try {
      const payload = await fetchUserCard(userId);
      setCard(payload);
    } catch (apiError) {
      setCard(null);
      setError(apiError.message);
    } finally {
      setLoading(false);
    }
  }

  async function regenerateCardQr() {
    try {
      await regenerateQr(userId);
      await loadCard();
    } catch (apiError) {
      setError(apiError.message);
    }
  }

  return (
    <section className="space-y-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <h2 className="text-xl font-semibold text-slate-900">QR Smart Card</h2>

      <div className="flex flex-wrap gap-2">
        <input
          className="input max-w-sm"
          value={userId}
          onChange={(event) => setUserId(event.target.value)}
          placeholder="Enter user ID"
        />
        <button className="btn-primary" onClick={loadCard} disabled={loading}>
          {loading ? "Loading..." : "Load Card"}
        </button>
        {card ? (
          <button className="btn-secondary" onClick={regenerateCardQr}>
            Regenerate QR
          </button>
        ) : null}
      </div>

      {error ? <p className="text-sm text-rose-600">{error}</p> : null}

      {card ? (
        <article className="max-w-md rounded-xl border border-slate-200 bg-gradient-to-br from-teal-50 to-white p-4">
          <div className="flex gap-4">
            <img
              src={card.photo_url || "https://placehold.co/120x120?text=Photo"}
              alt="User"
              className="h-28 w-28 rounded-lg object-cover"
            />
            <div className="space-y-1 text-sm text-slate-700">
              <p className="text-lg font-semibold text-slate-900">
                {card.first_name} {card.last_name}
              </p>
              <p>Email: {card.email}</p>
              <p>Role: {card.role || "N/A"}</p>
              <p>Card: {card.card_id}</p>
            </div>
          </div>
          <img className="mx-auto mt-4 w-56 rounded-lg bg-white p-2" src={card.qr_image} alt="Card QR" />
        </article>
      ) : null}
    </section>
  );
}

export default CardPage;
