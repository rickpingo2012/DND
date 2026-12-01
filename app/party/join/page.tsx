'use client'

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useNotification } from '../../../src/contexts/NotificationContext';

function getApiUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_SOCKET_URL;
  if (configuredUrl) return configuredUrl;

  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    const forwardedHostname = hostname.replace(/-\d+(?=\.app\.github\.dev$)/, '-3001');
    if (forwardedHostname !== hostname) {
      return `${window.location.protocol}//${forwardedHostname}`;
    }

    if (hostname.endsWith('.app.github.dev')) {
      return `${window.location.protocol}//${hostname.replace(/\.app\.github\.dev$/, '-3001.app.github.dev')}`;
    }

    if (hostname.endsWith('.github.dev')) {
      return `${window.location.protocol}//${hostname.replace(/\.github\.dev$/, '-3001.github.dev')}`;
    }
  }

  return 'http://localhost:3001';
}

export default function JoinRoomPage() {
  const [roomCode, setRoomCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const router = useRouter();
  const { showNotification } = useNotification();

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = roomCode.trim().toUpperCase();

    if (!cleanCode) {
      const msg = 'Please enter a valid room code.';
      setErrorMsg(msg);
      showNotification(msg);
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch(`${getApiUrl()}/room_exists`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ roomCode: cleanCode }),
      });

      const data = await res.json();

      if (!res.ok || !data.exists) {
        const msg = data.error || "This room doesn't exist.";
        setErrorMsg(msg);
        showNotification(msg);
        setIsLoading(false);
        return;
      }

      if (data.isFull) {
        const msg = "This room is full";
        setErrorMsg(msg);
        showNotification(msg);
        setIsLoading(false);
        return;
      }

      router.push(`/room/${cleanCode}`);
    } catch {
      const msg = 'Failed to verify room coordinates.';
      setErrorMsg(msg);
      showNotification(msg);
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#0a0a0c] text-neutral-100 flex flex-col items-center justify-center p-4 selection:bg-amber-500/30 selection:text-amber-200">
      
      {/* Main Card */}
      <div className="w-full max-w-md bg-[#121318] border border-neutral-800/90 rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black/80 relative overflow-hidden">
        
        {/* Brightness line */}
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-amber-500/60 to-transparent" />

        {/* Card Head */}
        <div className="flex flex-col items-center text-center mb-6">
          {/* D20 icon */}
          <div className="w-14 h-14 rounded-2xl bg-[#1a1817] border border-amber-500/30 flex items-center justify-center mb-4 shadow-inner">
            <svg
              className="w-7 h-7 text-amber-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2" />
            </svg>
          </div>

          <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-amber-400 mb-1.5">
            Tabletop RPG System
          </span>

          <h1 className="font-serif font-extrabold text-3xl sm:text-4xl tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500">
            Enter the Realm
          </h1>

          <p className="text-neutral-400 text-xs sm:text-sm mt-2 leading-relaxed">
            Insert the secret coordinates provided by your Dungeon Master to join the session.
          </p>
        </div>

        {/* Divisor */}
        <div className="h-px w-full bg-neutral-800/80 mb-6" />

        {/* Form */}
        <form onSubmit={handleJoinRoom} className="space-y-4">
          <div>
            <label
              htmlFor="roomCode"
              className="block text-xs font-bold uppercase tracking-wider text-amber-400/90 mb-2"
            >
              Room Code
            </label>

            <input
              id="roomCode"
              type="text"
              value={roomCode}
              onChange={(e) => {
                setRoomCode(e.target.value.toUpperCase())
                if (errorMsg) setErrorMsg(null)
              }}
              placeholder="e.g. A7X9K2"
              maxLength={12}
              disabled={isLoading}
              className="w-full bg-[#181920] border border-neutral-700/80 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/40 rounded-xl px-4 py-3.5 text-center font-mono text-lg tracking-[0.25em] uppercase text-neutral-100 placeholder:text-neutral-600 placeholder:tracking-normal placeholder:font-sans placeholder:text-sm outline-none transition-all disabled:opacity-50"
            />

            {/* Error message if dont find the room */}
            {errorMsg && (
              <p className="mt-2.5 text-xs font-medium text-red-400 flex items-center gap-1.5">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                {errorMsg}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#f59e0b] hover:bg-amber-400 active:scale-[0.99] text-neutral-950 font-bold text-sm sm:text-base py-3.5 px-4 rounded-xl transition-all duration-200 shadow-lg shadow-amber-500/10 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <span className="w-4 h-4 border-2 border-neutral-950/30 border-t-neutral-950 rounded-full animate-spin" />
                Searching Coordinates...
              </>
            ) : (
              'Join Session'
            )}
          </button>
        </form>

        {/* Status estyle System Log */}
        <div className="mt-6 pt-5 border-t border-neutral-800/80">
          <div className="bg-[#16171d] border border-amber-500/15 rounded-xl p-3.5">
            <div className="flex items-center justify-between text-[11px] mb-1">
              <span className="font-bold text-amber-400">System</span>
              <span className="text-neutral-500">Ready</span>
            </div>
            <p className="text-xs text-neutral-300 leading-relaxed">
              Awaiting room code. Make sure your party leader has already forged the session.
            </p>
          </div>
        </div>
      </div>

    </main>
  )
}