export function getStyles(primaryColor: string): string {
  return `
    .sai-widget * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; margin: 0; padding: 0; }
    .sai-btn { position: fixed; bottom: 24px; right: 24px; width: 56px; height: 56px; border-radius: 50%; background: ${primaryColor}; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 24px rgba(0,0,0,0.2); transition: transform 0.2s, box-shadow 0.2s; z-index: 999998; }
    .sai-btn:hover { transform: scale(1.08); box-shadow: 0 6px 30px rgba(0,0,0,0.25); }
    .sai-btn svg { width: 24px; height: 24px; fill: white; }
    .sai-badge { position: absolute; top: -4px; right: -4px; width: 18px; height: 18px; background: #ef4444; border-radius: 50%; border: 2px solid white; display: none; align-items: center; justify-content: center; font-size: 10px; color: white; font-weight: 700; }
    .sai-badge.show { display: flex; }

    .sai-window { position: fixed; bottom: 92px; right: 24px; width: 380px; max-height: 600px; background: white; border-radius: 20px; box-shadow: 0 8px 40px rgba(0,0,0,0.15); display: flex; flex-direction: column; z-index: 999999; overflow: hidden; transform: scale(0.9) translateY(10px); opacity: 0; pointer-events: none; transition: transform 0.25s cubic-bezier(0.34,1.56,0.64,1), opacity 0.2s; }
    .sai-window.open { transform: scale(1) translateY(0); opacity: 1; pointer-events: all; }
    @media (max-width: 420px) { .sai-window { width: calc(100vw - 16px); right: 8px; bottom: 80px; max-height: 70vh; } .sai-btn { bottom: 16px; right: 16px; } }

    .sai-header { background: ${primaryColor}; padding: 14px 16px; display: flex; align-items: center; gap: 12px; }
    .sai-avatar { width: 36px; height: 36px; border-radius: 50%; background: rgba(255,255,255,0.2); display: flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0; }
    .sai-header-info { flex: 1; }
    .sai-header-name { color: white; font-weight: 600; font-size: 15px; }
    .sai-header-status { color: rgba(255,255,255,0.75); font-size: 12px; display: flex; align-items: center; gap: 5px; }
    .sai-dot { width: 7px; height: 7px; background: #4ade80; border-radius: 50%; animation: sai-pulse 2s infinite; }
    .sai-close { background: rgba(255,255,255,0.15); border: none; width: 28px; height: 28px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: background 0.15s; }
    .sai-close:hover { background: rgba(255,255,255,0.25); }
    .sai-close svg { width: 14px; height: 14px; fill: white; }

    .sai-messages { flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 12px; background: #f8fafc; scrollbar-width: thin; }
    .sai-msg { display: flex; gap: 8px; animation: sai-slideIn 0.2s ease-out; max-width: 85%; }
    .sai-msg.user { flex-direction: row-reverse; align-self: flex-end; }
    .sai-msg.bot { align-self: flex-start; }
    .sai-bubble { padding: 10px 14px; border-radius: 18px; font-size: 14px; line-height: 1.5; word-wrap: break-word; }
    .sai-msg.user .sai-bubble { background: ${primaryColor}; color: white; border-bottom-right-radius: 4px; }
    .sai-msg.bot .sai-bubble { background: white; color: #1e293b; border-bottom-left-radius: 4px; box-shadow: 0 1px 4px rgba(0,0,0,0.08); }
    .sai-time { font-size: 11px; color: #94a3b8; margin-top: 3px; text-align: right; }
    .sai-msg.bot .sai-time { text-align: left; }
    .sai-avatar-sm { width: 28px; height: 28px; border-radius: 50%; background: ${primaryColor}; display: flex; align-items: center; justify-content: center; flex-shrink: 0; align-self: flex-end; }
    .sai-avatar-sm svg { width: 14px; height: 14px; fill: white; }

    .sai-typing { display: flex; gap: 5px; align-items: center; padding: 10px 14px; background: white; border-radius: 18px; border-bottom-left-radius: 4px; width: fit-content; box-shadow: 0 1px 4px rgba(0,0,0,0.08); }
    .sai-typing span { width: 7px; height: 7px; background: #94a3b8; border-radius: 50%; animation: sai-bounce 1.4s ease-in-out infinite; }
    .sai-typing span:nth-child(2) { animation-delay: 0.2s; }
    .sai-typing span:nth-child(3) { animation-delay: 0.4s; }

    .sai-lead-form { padding: 12px 16px; background: white; border-top: 1px solid #e2e8f0; }
    .sai-lead-title { font-size: 13px; font-weight: 600; color: #1e293b; margin-bottom: 8px; }
    .sai-lead-input { width: 100%; padding: 8px 12px; border: 1.5px solid #e2e8f0; border-radius: 10px; font-size: 13px; margin-bottom: 6px; outline: none; transition: border-color 0.15s; }
    .sai-lead-input:focus { border-color: ${primaryColor}; }
    .sai-lead-submit { width: 100%; padding: 9px; background: ${primaryColor}; color: white; border: none; border-radius: 10px; font-size: 13px; font-weight: 600; cursor: pointer; transition: opacity 0.15s; }
    .sai-lead-submit:hover { opacity: 0.9; }
    .sai-lead-skip { display: block; text-align: center; font-size: 12px; color: #94a3b8; cursor: pointer; margin-top: 4px; }

    .sai-input-area { padding: 12px; border-top: 1px solid #e2e8f0; display: flex; gap: 8px; background: white; }
    .sai-input { flex: 1; border: 1.5px solid #e2e8f0; border-radius: 14px; padding: 9px 14px; font-size: 14px; outline: none; resize: none; min-height: 42px; max-height: 100px; line-height: 1.4; transition: border-color 0.15s; font-family: inherit; }
    .sai-input:focus { border-color: ${primaryColor}; }
    .sai-send { width: 42px; height: 42px; border-radius: 14px; background: ${primaryColor}; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: opacity 0.15s; flex-shrink: 0; }
    .sai-send:hover { opacity: 0.9; }
    .sai-send:disabled { opacity: 0.5; cursor: not-allowed; }
    .sai-send svg { width: 18px; height: 18px; fill: white; }

    .sai-footer { padding: 6px; text-align: center; background: white; border-top: 1px solid #f1f5f9; }
    .sai-footer a { font-size: 11px; color: #94a3b8; text-decoration: none; }
    .sai-footer a:hover { color: #64748b; }

    @keyframes sai-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
    @keyframes sai-bounce { 0%, 80%, 100% { transform: scale(0.6); } 40% { transform: scale(1); } }
    @keyframes sai-slideIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }

    @media (prefers-color-scheme: dark) {
      .sai-window { background: #1e293b; }
      .sai-messages { background: #0f172a; }
      .sai-msg.bot .sai-bubble { background: #334155; color: #e2e8f0; }
      .sai-input-area, .sai-footer, .sai-lead-form { background: #1e293b; border-color: #334155; }
      .sai-input { background: #0f172a; color: #e2e8f0; border-color: #334155; }
      .sai-lead-input { background: #0f172a; color: #e2e8f0; border-color: #334155; }
      .sai-lead-title { color: #e2e8f0; }
    }
  `;
}
