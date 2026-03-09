import { useEffect, useRef, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { verifyScan } from "../lib/api";

function ScannerPage() {
  const scannerRef = useRef(null);
  const gateNameRef = useRef("Main Gate");
  const [gateName, setGateName] = useState("Main Gate");
  const [scanResult, setScanResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (scannerRef.current) {
      return undefined;
    }

    const scanner = new Html5QrcodeScanner(
      "reader",
      { fps: 10, qrbox: { width: 230, height: 230 } },
      false,
    );

    scanner.render(
      async (decodedText) => {
        try {
          const payload = await verifyScan(decodedText, gateNameRef.current);
          setScanResult(payload);
          setError("");
        } catch (apiError) {
          setError(apiError.message);
        }
      },
      () => {
        // Suppress noisy decode errors while camera is active.
      },
    );

    scannerRef.current = scanner;

    return () => {
      scanner
        .clear()
        .catch(() => {
          return null;
        })
        .finally(() => {
          scannerRef.current = null;
        });
    };
  }, []);

  return (
    <section className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="mb-4 flex flex-wrap items-end gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Gate Name
            </label>
            <input
              className="input"
              value={gateName}
              onChange={(event) => {
                setGateName(event.target.value);
                gateNameRef.current = event.target.value;
              }}
              placeholder="Main Gate"
            />
          </div>
        </div>
        <div id="reader" className="overflow-hidden rounded-xl border border-slate-200" />
      </div>

      <div className="rounded-2xl bg-slate-900 p-6 text-white">
        <h3 className="text-lg font-semibold">Live Scan Result</h3>
        {error ? <p className="mt-3 text-sm text-rose-300">{error}</p> : null}
        {!scanResult ? (
          <p className="mt-4 text-sm text-slate-300">Scan a valid QR code to verify entry/exit.</p>
        ) : (
          <div className="mt-4 space-y-2 rounded-xl bg-slate-800 p-4 text-sm">
            <p className="font-semibold text-emerald-300">{scanResult.message}</p>
            <p>
              User: {scanResult.user.first_name} {scanResult.user.last_name}
            </p>
            <p>Card: {scanResult.user.card_id}</p>
            <p>Gate: {scanResult.log.gate_name}</p>
            <p>Type: {scanResult.log.event_type.toUpperCase()}</p>
            <p>Time: {new Date(scanResult.log.scanned_at).toLocaleString()}</p>
          </div>
        )}
      </div>
    </section>
  );
}

export default ScannerPage;
