"use client";

import { useState, useEffect } from "react";
import { LogOut, Zap, Package, Pencil, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getProductIcon } from "@/lib/productIcons";
import { useRouter } from "next/navigation";
import type { Profile } from "@/types";

interface Props { profile: Profile }

type Deal = { id: string; product_name: string; quantity: number; unit: string; unit_price: number; deal_type: string; duration_hours: number; status: string; created_at: string };

export default function WholesalerDashboard({ profile }: Props) {
  const router = useRouter();
  const [tab, setTab] = useState("active");
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ product_name: "", quantity: "", unit_price: "", duration_hours: "24" });

  useEffect(() => { void loadDeals(); }, []);

  const loadDeals = async () => {
    setLoading(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return; }
    const { data } = await supabase.from("published_deals").select("*").eq("creator_id", user.id).order("created_at", { ascending: false });
    setDeals(data || []);
    setLoading(false);
  };

  const showToast = (m: string) => { setToast(m); setTimeout(() => setToast(""), 3500); };

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({ product_name: "", quantity: "", unit_price: "", duration_hours: "24" });
  };

  const startEdit = (deal: Deal) => {
    setEditingId(deal.id);
    setForm({
      product_name: deal.product_name,
      quantity: String(deal.quantity),
      unit_price: String(deal.unit_price),
      duration_hours: String(deal.duration_hours || 24),
    });
    setTab("new");
  };

  const handleDelete = async (deal: Deal) => {
    if (!confirm("Excluir a oferta \"" + deal.product_name + "\"?")) return;
    const supabase = createClient();
    const { error } = await supabase.from("published_deals").delete().eq("id", deal.id);
    if (error) { showToast("Erro ao excluir: " + error.message); return; }
    showToast("Oferta excluída");
    void loadDeals();
  };

  const handlePublish = async () => {
    if (!form.product_name || !form.quantity || !form.unit_price) { showToast("Preencha todos os campos"); return; }
    setSubmitting(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setSubmitting(false); return; }
    
    const payload = {
      product_name: form.product_name,
      quantity: Number(form.quantity),
      unit: "kg",
      unit_price: Number(form.unit_price),
      deal_type: "flash_harvest",
      pickup_hub: "Hub Centro-SP",
      duration_hours: Number(form.duration_hours),
    };
    
    let error;
    if (editingId) {
      const res = await supabase.from("published_deals").update(payload).eq("id", editingId);
      error = res.error;
    } else {
      const res = await supabase.from("published_deals").insert({ ...payload, creator_id: user.id, creator_role: "wholesaler" });
      error = res.error;
    }
    
    setSubmitting(false);
    if (error) { showToast("Erro: " + error.message); return; }
    showToast(editingId ? "Oferta atualizada!" : "Salva-Safra publicado!");
    resetForm();
    setTab("active");
    void loadDeals();
  };

  return (
    <div className="min-h-screen bg-brand-bg">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-bold text-brand-green">ColheitaFácil</span>
            <span className="text-xs bg-orange-100 text-brand-orange px-2 py-0.5 rounded-full font-medium">Atacadista</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600 font-medium hidden sm:inline">{profile.business_name}</span>
            <button onClick={handleLogout} className="text-gray-400 hover:text-gray-600"><LogOut size={18} /></button>
          </div>
        </div>
      </header>

      <div className="bg-gradient-to-r from-brand-orange to-orange-500 text-white py-6 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-3 gap-4 text-center">
          <div><div className="text-2xl font-bold">{deals.filter(d => d.status === "open").length}</div><div className="text-orange-100 text-xs">Ofertas ativas</div></div>
          <div><div className="text-2xl font-bold">{deals.length}</div><div className="text-orange-100 text-xs">Publicadas</div></div>
          <div><div className="text-2xl font-bold">R$ {deals.reduce((s,d) => s + d.quantity * d.unit_price, 0).toFixed(0)}</div><div className="text-orange-100 text-xs">Potencial</div></div>
        </div>
      </div>

      <div className="bg-white border-b border-gray-100 sticky top-16 z-30">
        <div className="max-w-5xl mx-auto px-4 flex">
          {[
            { id: "active", label: "Ofertas Ativas" },
            { id: "new", label: editingId ? "Editar Oferta" : "Nova Oferta" },
            { id: "stock", label: "Estoque" }
          ].map(t => (
            <button key={t.id} onClick={() => { if (t.id !== "new") resetForm(); setTab(t.id); }} className={"flex items-center gap-2 px-5 py-4 text-sm font-medium border-b-2 transition-colors " + (tab === t.id ? "border-brand-orange text-brand-orange" : "border-transparent text-gray-500")}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6">
        {tab === "active" && (
          <div>
            <h2 className="font-bold text-gray-800 text-lg mb-4">Ofertas no ar</h2>
            {loading && <div className="text-gray-400 text-sm">Carregando...</div>}
            {!loading && deals.length === 0 && (
              <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
                <Zap size={40} className="mx-auto text-brand-orange mb-3" />
                <p className="text-gray-500">Sem ofertas Salva-Safra ainda</p>
                <button onClick={() => { resetForm(); setTab("new"); }} className="mt-3 bg-brand-orange text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-brand-orange-dark">Criar primeira oferta</button>
              </div>
            )}
            <div className="grid gap-4 md:grid-cols-2">
              {deals.map(d => (
                <div key={d.id} className="bg-white rounded-2xl border border-gray-100 p-5">
                  <div className="flex items-start justify-between mb-3 gap-2">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-14 h-14 bg-gradient-to-br from-orange-50 to-brand-bg rounded-lg flex items-center justify-center p-2 shrink-0">
                        <img src={getProductIcon(d.product_name)} alt={d.product_name} className="max-w-full max-h-full object-contain" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-gray-800 truncate">{d.product_name}</div>
                        <div className="text-sm text-gray-400">{d.quantity} {d.unit} - R$ {d.unit_price.toFixed(2)}/{d.unit}</div>
                      </div>
                    </div>
                    <span className="bg-brand-orange text-white text-xs font-bold px-2 py-1 rounded-full shrink-0">FLASH</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="text-xs text-gray-400">Duração: {d.duration_hours}h - {d.status === "open" ? "Ativo" : d.status}</div>
                    <div className="flex gap-1">
                      <button onClick={() => startEdit(d)} title="Editar" className="p-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors">
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => handleDelete(d)} title="Excluir" className="p-1.5 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "new" && (
          <div className="max-w-lg">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-bold text-gray-800 text-lg">{editingId ? "Editar oferta" : "Criar oferta Salva-Safra"}</h2>
              {editingId && <button onClick={() => { resetForm(); setTab("active"); }} className="text-sm text-gray-500 hover:text-gray-700">Cancelar</button>}
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
              <div className="bg-orange-50 border border-orange-100 rounded-xl p-3 text-sm text-brand-orange">
                Salva-Safra é ideal para escoar estoque rapidamente com desconto atrativo
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Produto</label>
                <input type="text" value={form.product_name} onChange={e => setForm({ ...form, product_name: e.target.value })} placeholder="Ex: Brócolis Ninja" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Estoque disponível</label>
                  <input type="number" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} placeholder="150" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Preço promocional (R$)</label>
                  <input type="number" step="0.01" value={form.unit_price} onChange={e => setForm({ ...form, unit_price: e.target.value })} placeholder="1.80" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Duração</label>
                <select value={form.duration_hours} onChange={e => setForm({ ...form, duration_hours: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-orange">
                  <option value="6">6 horas</option>
                  <option value="12">12 horas</option>
                  <option value="24">24 horas</option>
                  <option value="48">48 horas</option>
                </select>
              </div>
              <button onClick={handlePublish} disabled={submitting} className="w-full bg-brand-orange text-white py-3 rounded-xl font-semibold hover:bg-brand-orange-dark transition-colors flex items-center justify-center gap-2 disabled:opacity-50">
                {submitting ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Zap size={18} />}
                {submitting ? (editingId ? "Atualizando..." : "Publicando...") : (editingId ? "Salvar alterações" : "Publicar Salva-Safra")}
              </button>
            </div>
          </div>
        )}

        {tab === "stock" && (
          <div>
            <h2 className="font-bold text-gray-800 text-lg mb-4">Controle de estoque</h2>
            <div className="bg-white rounded-2xl border border-gray-100 p-6 text-center">
              <Package size={48} className="mx-auto text-brand-orange mb-3" />
              <p className="text-gray-500">Gestão de estoque em construção</p>
            </div>
          </div>
        )}
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-5 py-3 rounded-xl text-sm font-medium shadow-lg z-50">{toast}</div>
      )}
    </div>
  );
}
