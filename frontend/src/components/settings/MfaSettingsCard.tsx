"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";

import { IconCheckCircle, IconLock } from "@/components/ui/icons";
import { useAuth } from "@/hooks/useAuth";
import { useMfa } from "@/hooks/useMfa";

/**
 * Carte "Authentification à deux facteurs", utilisée dans les paramètres
 * enseignant, étudiant et admin. Le style suit celui des autres cartes de
 * l'application (rounded-2xl, ring-1 ring-gray-100).
 */
export function MfaSettingsCard() {
  const { user, refresh } = useAuth();
  const { data, isLoading, error, activate } = useMfa();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [justActivated, setJustActivated] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (data?.qr_code_url && canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, data.qr_code_url, { width: 176 });
    }
  }, [data]);

  async function handleActivate() {
    const result = await activate();
    if (result) {
      setJustActivated(true);
      refresh();
    }
  }

  function copySecret() {
    if (!data?.secret) return;
    navigator.clipboard.writeText(data.secret);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const mfaAlreadyEnabled = user?.mfa_enabled && !justActivated;

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
          <IconLock className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-base font-semibold text-gray-900">
            Authentification à deux facteurs
          </h2>
          <p className="mt-0.5 text-sm text-gray-500">
            Ajoutez une couche de sécurité supplémentaire à votre compte avec une
            application d&apos;authentification (Google Authenticator, Authy…).
          </p>
        </div>
      </div>

      <div className="mt-5">
        {mfaAlreadyEnabled && (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 ring-1 ring-emerald-100">
            <IconCheckCircle className="h-4 w-4" />
            Le MFA est activé sur votre compte.
          </div>
        )}

        {!mfaAlreadyEnabled && data && (
          <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-gray-200 px-4 py-6">
            <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
              <IconCheckCircle className="h-4 w-4" />
              MFA activé — scannez ce QR code
            </div>
            <div className="rounded-xl border border-gray-100 bg-white p-3">
              <canvas ref={canvasRef} />
            </div>
            <div className="w-full max-w-sm">
              <p className="mb-1.5 text-xs font-medium text-gray-500">Clé manuelle</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 truncate rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 font-mono text-xs text-gray-700">
                  {data.secret}
                </code>
                <button
                  type="button"
                  onClick={copySecret}
                  className="shrink-0 rounded-lg border border-blue-200 px-2.5 py-2 text-xs font-medium text-blue-600 transition-colors hover:border-blue-300 hover:bg-blue-50"
                >
                  {copied ? "✓ Copié" : "Copier"}
                </button>
              </div>
            </div>
          </div>
        )}

        {!mfaAlreadyEnabled && !data && (
          <>
            {error && (
              <p className="mb-3 rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                {error}
              </p>
            )}
            <button
              type="button"
              onClick={handleActivate}
              disabled={isLoading}
              className="rounded-xl bg-[#0F2E64] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#123a80] disabled:opacity-60"
            >
              {isLoading ? "Activation…" : "Activer le MFA"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
