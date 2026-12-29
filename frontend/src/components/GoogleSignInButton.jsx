import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { authApi } from '../api/authApi';
import { getApiErrorMessage } from '../utils/apiError';

const GIS_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';
const CLIENT_ID_SUFFIX = '.apps.googleusercontent.com';

export const getGoogleClientId = () => {
  const raw = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();
  if (!raw || /your_google_client_id/i.test(raw) || !raw.endsWith(CLIENT_ID_SUFFIX)) {
    return '';
  }
  return raw;
};

const loadGisScript = () =>
  new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) {
      resolve();
      return;
    }

    const existing = document.querySelector(`script[src="${GIS_SCRIPT_SRC}"]`);
    const script = existing || document.createElement('script');
    let settled = false;
    let pollId;
    let timeoutId;

    const finish = (ok) => {
      if (settled) return;
      settled = true;
      clearInterval(pollId);
      clearTimeout(timeoutId);
      if (ok) {
        resolve();
      } else {
        reject(new Error('Google Sign-In could not be loaded. Check your connection and try again.'));
      }
    };

    pollId = setInterval(() => {
      if (window.google?.accounts?.id) finish(true);
    }, 150);
    timeoutId = setTimeout(() => finish(false), 10000);

    script.addEventListener('load', () => {
      if (window.google?.accounts?.id) finish(true);
    }, { once: true });
    script.addEventListener('error', () => finish(false), { once: true });

    if (!existing) {
      script.src = GIS_SCRIPT_SRC;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
  });

const GoogleGlyph = () => (
  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303C33.654 32.657 29.223 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
    <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
    <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
    <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z" />
  </svg>
);

/**
 * "Continue with Google" button.
 * Renders the official Google Identity Services button when VITE_GOOGLE_CLIENT_ID is set,
 * and falls back to an explanatory button when it is missing / the script cannot load.
 */
export const GoogleSignInButton = ({
  onSuccess,
  onError,
  disabled = false,
  label = 'Continue with Google',
}) => {
  const clientId = getGoogleClientId();
  const buttonRef = useRef(null);
  const handlersRef = useRef({ onSuccess, onError });
  handlersRef.current = { onSuccess, onError };

  const [loading, setLoading] = useState(false);
  const [scriptReady, setScriptReady] = useState(false);
  const [scriptError, setScriptError] = useState('');

  const callbackRef = useRef(null);
  callbackRef.current = useCallback(
    async (response) => {
      if (!response?.credential) {
        handlersRef.current.onError?.('Google Sign-In did not return a credential. Please try again.');
        return;
      }
      setLoading(true);
      try {
        const res = await authApi.googleLogin(response.credential);
        if (!res?.token) {
          throw new Error('Google sign-in failed: no token returned.');
        }
        handlersRef.current.onSuccess?.(res);
      } catch (err) {
        handlersRef.current.onError?.(getApiErrorMessage(err, 'Google sign-in failed. Please try again.'));
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (!clientId) return undefined;
    let cancelled = false;

    loadGisScript()
      .then(() => {
        if (cancelled || !window.google?.accounts?.id || !buttonRef.current) return;
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (response) => callbackRef.current?.(response),
          auto_select: false,
          cancel_on_tap_outside: true,
          ux_mode: 'popup',
        });
        buttonRef.current.innerHTML = '';
        window.google.accounts.id.renderButton(buttonRef.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          logo_alignment: 'center',
          width: 320,
        });
        setScriptReady(true);
      })
      .catch((err) => {
        if (!cancelled) {
          setScriptError(err?.message || 'Google Sign-In could not be loaded.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [clientId]);

  const handleUnavailableClick = () => {
    if (!clientId) {
      handlersRef.current.onError?.(
        'Google login is not configured yet. Add VITE_GOOGLE_CLIENT_ID on Vercel (and GOOGLE_CLIENT_ID on the backend), then redeploy.'
      );
      return;
    }
    handlersRef.current.onError?.(
      scriptError || 'Google Sign-In is still loading. Please try again in a moment.'
    );
  };

  return (
    <div className="google-signin-wrap">
      {clientId ? (
        <div
          ref={buttonRef}
          className="google-signin-slot"
          style={{
            display: scriptReady ? 'flex' : 'none',
            pointerEvents: disabled || loading ? 'none' : 'auto',
            opacity: loading ? 0.6 : 1,
          }}
        />
      ) : null}

      {!scriptReady && (
        <button
          type="button"
          className="google-signin-fallback"
          onClick={handleUnavailableClick}
          disabled={disabled || loading}
        >
          {loading ? <Loader2 size={16} className="spin-icon" /> : <GoogleGlyph />}
          <span>{loading ? 'Signing in with Google...' : label}</span>
        </button>
      )}

      {scriptReady && loading && (
        <div className="google-signin-loading">
          <Loader2 size={14} className="spin-icon" />
          <span>Signing in with Google...</span>
        </div>
      )}
    </div>
  );
};

export default GoogleSignInButton;
