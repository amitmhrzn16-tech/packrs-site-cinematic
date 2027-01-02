import { useEffect, useState } from 'react';
import { adminApi } from './api.js';
import AdminPageShell from './AdminPageShell.jsx';

export default function AdminChat() {
  const [s, setS] = useState(null);
  const [link, setLink] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => { adminApi.chat.show().then((r) => setS(r.data)).catch(() => setNote('This page could not load. Reload it to try again.')); }, []);

  async function save(patch, done) {
    setBusy(true);
    setNote('');
    try {
      const r = await adminApi.chat.update(patch);
      setS(r.data);
      setLink('');
      setNote(done);
    } catch (e) {
      setNote(e.message || 'That was not saved.');
    } finally { setBusy(false); }
  }

  async function check() {
    setBusy(true);
    setNote('Checking…');
    try {
      const r = await adminApi.chat.test();
      if (!r.ok) setNote('The marketing app did not accept this link. Make a new one there and paste it here.');
      else setNote(r.chat ? 'It works. Open the website and write in the chat.' : 'The link works, but the chat is switched off in the marketing app.');
    } catch { setNote('The check could not run.'); } finally { setBusy(false); }
  }

  const button = 'rounded-lg px-3 py-2 text-sm font-semibold transition disabled:opacity-50';

  return (
    <AdminPageShell title="Website chat" description="The chat in the corner of the website, answered by the Lead agent. Pickup requests go to marketing by the same link.">
      {!s ? <p className="text-sm text-slate-400">{note || 'Loading…'}</p> : (
        <div className="max-w-2xl space-y-6">
          <form onSubmit={(e) => { e.preventDefault(); save({ link: link.trim() }, 'Link saved. Press Check.'); }} className="space-y-2">
            <label htmlFor="chat-link" className="text-xs font-medium text-slate-300">Website chat link</label>
            <div className="flex flex-wrap gap-2">
              <input
                id="chat-link" type="password" autoComplete="off" value={link} onChange={(e) => setLink(e.target.value)}
                placeholder={s.has_link ? `Saved for ${s.host}. Paste a new one to replace it` : 'Paste the link here'}
                className="min-w-0 flex-1 rounded-lg bg-slate-950 px-3 py-2 text-sm ring-1 ring-slate-800 outline-none focus:ring-packrs-teal/60"
              />
              <button type="submit" disabled={busy || !link.trim()} className={`${button} bg-packrs-teal text-slate-950 hover:bg-packrs-yellow`}>Save</button>
            </div>
            <p className="text-xs text-slate-400">Make it in the marketing app: Lead agent, then Website chat, then Make the link.</p>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
            <p className="text-sm text-slate-300">{s.chat_enabled && s.has_link ? 'On. Visitors see “Ask us” in the corner within a minute.' : 'Off. Visitors see no chat. Pickup requests still go to marketing once the link is saved.'}</p>
            <div className="flex gap-2">
              <button onClick={check} disabled={busy || !s.has_link} className={`${button} bg-slate-800 text-slate-200 hover:bg-slate-700`}>Check</button>
              <button onClick={() => save({ chat_enabled: !s.chat_enabled }, s.chat_enabled ? 'Switched off.' : 'Switched on.')} disabled={busy || !s.has_link} className={`${button} bg-packrs-teal text-slate-950 hover:bg-packrs-yellow`}>{s.chat_enabled ? 'Switch off' : 'Switch on'}</button>
            </div>
          </div>
          <p role="status" className="text-sm text-slate-300">{note}</p>
        </div>
      )}
    </AdminPageShell>
  );
}
