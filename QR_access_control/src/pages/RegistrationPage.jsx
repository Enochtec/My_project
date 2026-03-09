import { useState } from "react";
import { registerUser } from "../lib/api";

const initialState = {
  firstName: "",
  lastName: "",
  email: "",
  role: "Student",
  photoUrl: "",
  notificationFrequency: "daily",
};

function RegistrationPage() {
  const [formData, setFormData] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [createdUser, setCreatedUser] = useState(null);
  const [error, setError] = useState("");

  function onInputChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const payload = await registerUser(formData);
      setCreatedUser(payload);
      setFormData(initialState);
    } catch (apiError) {
      setError(apiError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-xl font-semibold text-slate-900">Register New User</h2>
        <p className="mt-1 text-sm text-slate-500">
          Create the person profile and generate a smart QR card in one step.
        </p>

        <form className="mt-5 grid gap-3" onSubmit={handleSubmit}>
          <input
            className="input"
            name="firstName"
            placeholder="First Name"
            value={formData.firstName}
            onChange={onInputChange}
            required
          />
          <input
            className="input"
            name="lastName"
            placeholder="Last Name"
            value={formData.lastName}
            onChange={onInputChange}
            required
          />
          <input
            className="input"
            name="email"
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={onInputChange}
            required
          />
          <input
            className="input"
            name="role"
            placeholder="Role (Student, Staff, Visitor...)"
            value={formData.role}
            onChange={onInputChange}
          />
          <input
            className="input"
            name="photoUrl"
            placeholder="Photo URL (optional)"
            value={formData.photoUrl}
            onChange={onInputChange}
          />
          <select
            className="input"
            name="notificationFrequency"
            value={formData.notificationFrequency}
            onChange={onInputChange}
          >
            <option value="daily">Daily report</option>
            <option value="weekly">Weekly report</option>
            <option value="monthly">Monthly report</option>
          </select>

          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? "Saving..." : "Register User"}
          </button>
          {error ? <p className="text-sm text-rose-600">{error}</p> : null}
        </form>
      </div>

      <div className="rounded-2xl bg-slate-900 p-6 text-white shadow-sm">
        <h3 className="text-lg font-semibold">Latest Created Card</h3>
        {!createdUser ? (
          <p className="mt-4 text-sm text-slate-300">No user created yet.</p>
        ) : (
          <div className="mt-4 space-y-3 rounded-xl bg-slate-800 p-4">
            <p>
              <span className="text-slate-400">Name:</span> {createdUser.user.first_name} {createdUser.user.last_name}
            </p>
            <p>
              <span className="text-slate-400">Card ID:</span> {createdUser.user.card_id}
            </p>
            <img className="w-56 rounded-lg bg-white p-2" src={createdUser.qrCode.image} alt="QR Code" />
            <p className="break-all text-xs text-slate-400">Token: {createdUser.qrCode.token}</p>
          </div>
        )}
      </div>
    </section>
  );
}

export default RegistrationPage;
