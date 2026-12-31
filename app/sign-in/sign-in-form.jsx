'use client';

import Link from 'next/link';
import Script from 'next/script';
import { useEffect, useRef, useState } from 'react';
import { indianMobile } from '../../lib/auth-config.mjs';
import { authRequest } from '../auth-request';

export function SignInForm({ next, available, siteKey }) {
  const [mobile, setMobile] = useState('');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [until, setUntil] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [scriptReady, setScriptReady] = useState(false);
  const [captchaError, setCaptchaError] = useState(false);
  const [token, setToken] = useState('');
  const captcha = useRef(null);
  const widget = useRef(null);
  const phoneField = useRef(null);
  const codeField = useRef(null);
  const needCaptcha = Boolean(siteKey && available && (!phone || remaining === 0));

  useEffect(() => {
    if (!until) return;
    function tick() {
      setRemaining(Math.max(0, Math.ceil((until - Date.now()) / 1000)));
    }
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [until]);

  useEffect(() => {
    if (!needCaptcha || !scriptReady || !window.turnstile) return;
    setToken('');
    setCaptchaError(false);
    widget.current = window.turnstile.render(captcha.current, {
      sitekey: siteKey,
      theme: 'light',
      size: captcha.current.clientWidth < 300 ? 'compact' : 'normal',
      appearance: 'interaction-only',
      callback: value => { setToken(value); setCaptchaError(false); },
      'expired-callback': () => setToken(''),
      'error-callback': () => { setToken(''); setCaptchaError(true); }
    });
    return () => {
      window.turnstile.remove(widget.current);
      widget.current = null;
    };
  }, [needCaptcha, scriptReady, siteKey]);

  useEffect(() => {
    if (phone) codeField.current?.focus();
    else phoneField.current?.focus();
  }, [phone]);

  async function send() {
    const number = phone || indianMobile(mobile);
    if (!number) { setError('Enter a valid 10-digit Indian mobile number.'); return; }
    if (!available || busy || (phone && remaining > 0) || (siteKey && !token)) return;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await authRequest({ action: 'send', phone: number, captchaToken: token });
      setPhone(number);
      setCode('');
      setRemaining(60);
      setUntil(Date.now() + 60000);
      if (phone) {
        setMessage('Code sent again.');
        codeField.current?.focus();
      }
    } catch (error) {
      setError(error.message);
      if (widget.current !== null) {
        setToken('');
        window.turnstile.reset(widget.current);
      }
    } finally {
      setBusy(false);
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (!phone) { await send(); return; }
    if (busy || !available) return;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await authRequest({ action: 'verify', phone, code });
      window.location.replace(next);
    } catch (error) {
      setError(error.message);
      codeField.current?.focus();
      setBusy(false);
    }
  }

  function changeNumber() {
    setPhone('');
    setCode('');
    setError('');
    setMessage('');
    setRemaining(0);
    setUntil(0);
  }

  return <>
    <h1>{phone ? 'Enter your code' : 'Sign in'}</h1>
    <p className="account-intro">{phone ? `We sent a six-digit code to ${phone}.` : 'Use your mobile number to get a one-time code.'}</p>
    {!available && <p className="status" role="status">Mobile sign-in is currently unavailable. You can still browse the collection.</p>}
    <form className="account-form" onSubmit={submit}>
      {phone ? <label>Verification code
        <input ref={codeField} name="code" value={code} onChange={event => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
          autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" required />
      </label> : <label>Indian mobile number
        <span className="phone-entry"><span aria-hidden="true">+91</span>
          <input ref={phoneField} name="mobile" value={mobile} onChange={event => setMobile(event.target.value)}
            type="tel" inputMode="tel" autoComplete="tel-national" maxLength={24} required disabled={!available} />
        </span>
      </label>}
      {available && siteKey && <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        onReady={() => setScriptReady(true)} onError={() => setCaptchaError(true)} />}
      {captchaError && <p className="status" role="status">The security check could not load. Reload the page to try again.</p>}
      {error && <p className="status" role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      {needCaptcha && <div className="account-captcha" ref={captcha} />}
      <button className="primary" type="submit" disabled={!available || busy || Boolean(!phone && siteKey && !token)}>
        {busy ? 'Please wait…' : phone ? 'Verify and sign in' : 'Text me a code'}
      </button>
      {phone && <div className="account-actions">
        <button className="quiet" type="button" onClick={changeNumber} disabled={busy}>Change number</button>
        <button className="quiet" type="button" onClick={send} disabled={busy || remaining > 0 || Boolean(siteKey && !token)}>
          {remaining > 0 ? `Resend in ${remaining}s` : 'Resend code'}
        </button>
      </div>}
    </form>
    {!phone && <p className="small">By continuing, you agree to our <Link href="/policies">store terms and privacy policy</Link>.</p>}
  </>;
}
