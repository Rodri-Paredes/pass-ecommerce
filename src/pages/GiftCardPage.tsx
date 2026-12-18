import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { giftCardService, type GiftCardRequest } from '../services/giftCardService';
import { useCustomerAuthStore } from '../store/customerAuthStore';

export default function GiftCardPage() {
  const { isAuthenticated } = useCustomerAuthStore();
  const [amount, setAmount] = useState('');
  const [recipient, setRecipient] = useState('');
  const [sender, setSender] = useState('');
  const [message, setMessage] = useState('');
  const [requests, setRequests] = useState<GiftCardRequest[]>([]);
  const [receipt, setReceipt] = useState<File | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const active = requests.find((r) => r.id === selected);
  const refresh = async () => setRequests(await giftCardService.list());
  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    const load = () => giftCardService.list().then(rows => { if (active) setRequests(rows); }).catch(() => { if (active) setError('No se pudieron cargar tus solicitudes.'); });
    void load();
    const timer = window.setInterval(load, 15000);
    return () => { active = false; window.clearInterval(timer); };
  }, [isAuthenticated]);
  const create = async () => {
    const value = Number(amount.replace(',', '.'));
    if (!Number.isFinite(value) || value <= 0 || !recipient.trim() || !sender.trim()) { setError('Ingresa un monto válido y los nombres.'); return; }
    setBusy(true); setError('');
    try { const id = await giftCardService.create(value, recipient, sender, message); await refresh(); setSelected(id); }
    catch (e) { setError(e instanceof Error ? e.message : 'No se pudo crear la solicitud.'); }
    finally { setBusy(false); }
  };
  const upload = async () => {
    if (!active || !receipt) return;
    setBusy(true); setError('');
    try { await giftCardService.submitReceipt(active.id, receipt); await refresh(); setReceipt(null); }
    catch (e) { setError(e instanceof Error ? e.message : 'No se pudo enviar el comprobante.'); }
    finally { setBusy(false); }
  };
  const share = async (card: GiftCardRequest) => {
    if (!card.issued_code) return;
    const text = `${card.recipient_name}, ${card.sender_name} te regaló una PASS Gift Card de Bs ${Number(card.amount).toFixed(2)}. ${card.gift_message}\nCódigo: ${card.issued_code}\nCanjeable en PASS.`;
    try { setNotice(''); if (navigator.share) await navigator.share({ title: 'PASS Gift Card', text }); else { await navigator.clipboard.writeText(text); setNotice('Regalo copiado. Ya puedes pegarlo y compartirlo.'); } }
    catch { setError('No se pudo compartir. Copia el código manualmente.'); }
  };
  const field = 'mt-2 w-full border border-white/30 bg-transparent p-3 text-white outline-none focus:border-white';
  return <main className="min-h-screen bg-[#111] px-5 py-12 text-white"><div className="mx-auto max-w-4xl"><p className="text-xs uppercase tracking-[.25em] text-white/50">Un regalo para elegir</p><h1 className="mt-4 text-5xl font-black uppercase sm:text-7xl">PASS Gift Card</h1><p className="mt-5 max-w-xl text-white/60">Elige el monto, deja una dedicatoria y comparte tu regalo después de la aprobación.</p><img className="mt-8 max-h-96 w-full object-cover" src="/assets/pass-gift-card-navidad.webp" alt="PASS Gift Card con cinta roja" />
    {!isAuthenticated ? <Link className="mt-8 inline-block bg-white px-6 py-4 text-xs font-bold uppercase text-black" to="/login" state={{from:'/gift-card'}}>Inicia sesión para comprar</Link> : <div className="mt-10 grid gap-8 md:grid-cols-2"><section className="space-y-4"><label className="block text-xs font-bold uppercase">Monto en bolivianos<input className={field} type="text" inputMode="decimal" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="Elige el monto" /></label><div className="flex gap-2">{[100,200,500].map(n=><button type="button" key={n} onClick={()=>setAmount(String(n))} className={`flex-1 border p-3 ${amount===String(n)?'border-white bg-white text-black':'border-white/30'}`}>Bs {n}</button>)}</div><label className="block text-xs font-bold uppercase">Para<input className={field} maxLength={60} value={recipient} onChange={e=>setRecipient(e.target.value)} /></label><label className="block text-xs font-bold uppercase">De parte de<input className={field} maxLength={60} value={sender} onChange={e=>setSender(e.target.value)} /></label><label className="block text-xs font-bold uppercase">Dedicatoria<textarea className={field} maxLength={180} value={message} onChange={e=>setMessage(e.target.value)} /></label><button className="w-full bg-white p-4 text-xs font-bold uppercase text-black disabled:opacity-40" type="button" disabled={busy} onClick={create}>Continuar al pago</button></section><section>{active?.status === 'draft' && <div className="space-y-4 text-black"><div className="bg-white p-5 text-black"><h3 className="text-xs font-bold uppercase tracking-widest">Paga con QR</h3><img src="/assets/gift-card-qr.webp" alt="QR de pago para la gift card PASS" className="mx-auto mt-4 w-full max-w-64" /></div><div className="bg-white p-5"><p className="font-bold">Monto a pagar: Bs {Number(active.amount).toFixed(2)}</p><label className="mt-4 block text-sm">Sube tu comprobante<input className="mt-2 block w-full" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={e=>setReceipt(e.target.files?.[0] ?? null)} /></label><button className="mt-4 w-full bg-black p-4 text-xs font-bold uppercase text-white disabled:opacity-40" disabled={!receipt || busy} onClick={upload}>Enviar para revisión</button></div></div>}<h2 className="mt-6 text-lg font-bold">Mis gift cards</h2>{requests.map(card=><div key={card.id} className="mt-3 border border-white/20 p-4 text-sm"><p>Para {card.recipient_name} · Bs {Number(card.amount).toFixed(2)}</p><p className="mt-2 text-white/60">{card.status === 'draft' ? 'Comprobante pendiente' : card.status === 'pending' ? 'En revisión' : card.status === 'approved' ? 'Aprobada' : card.status === 'rejected' ? 'Rechazada' : 'Cancelada'}</p>{card.status==='draft' && <button className="mt-3 underline" onClick={()=>setSelected(card.id)}>Subir comprobante</button>}{card.issued_code && <><p className="mt-3 break-all font-mono">{card.issued_code}</p><p>Saldo: Bs {Number(card.balance ?? 0).toFixed(2)}</p><button className="mt-3 underline" onClick={()=>void share(card)}>Compartir regalo</button></>}</div>)}</section></div>}{error && <p role="alert" className="mt-5 text-red-300">{error}</p>}{notice && <p role="status" className="mt-5 text-white">{notice}</p>}</div></main>;
}
