import { supabase } from '../lib/supabase';

export interface GiftCardRequest {
  id: string;
  amount: number;
  status: 'draft' | 'pending' | 'approved' | 'rejected' | 'cancelled';
  recipient_name: string;
  sender_name: string;
  gift_message: string;
  issued_code: string | null;
  created_at: string;
  balance: number | null;
}

export const giftCardService = {
  async list(): Promise<GiftCardRequest[]> {
    const { data, error } = await supabase.rpc('gift_card_my_requests');
    if (error) throw error;
    return (data ?? []) as GiftCardRequest[];
  },
  async create(amount: number, recipient: string, sender: string, message: string): Promise<string> {
    const { data, error } = await supabase.rpc('gift_card_create_request', {
      p_amount: amount, p_recipient: recipient, p_sender: sender, p_message: message,
    });
    if (error) throw error;
    return data as string;
  },
  async submitReceipt(requestId: string, file: File): Promise<void> {
    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError) throw authError;
    if (!auth.user) throw new Error('Inicia sesión para continuar.');
    const types: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf' };
    const extension = types[file.type];
    if (!extension || file.size > 10 * 1024 * 1024) throw new Error('Sube una imagen o PDF de hasta 10 MB.');
    const path = `${auth.user.id}/${requestId}/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage.from('gift-card-receipts').upload(path, file, { contentType: file.type, upsert: false });
    if (uploadError) throw uploadError;
    const { error } = await supabase.rpc('gift_card_submit_receipt', { p_id: requestId, p_path: path });
    if (error) throw error;
  },
};
