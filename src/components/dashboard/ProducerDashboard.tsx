"use client";

import { useState, useEffect } from "react";
import { LogOut, PlusCircle, BarChart2, Package, Pencil, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getProductIcon } from "@/lib/productIcons";
import { useRouter } from "next/navigation";
import type { Profile } from "@/types";

interface Props { profile: Profile }

type Deal = { id: string; product_name: string; quantity: number; unit: string; unit_price: number; deal_type: string; pickup_hub: string; status: string; created_at: string };

export default function ProducerDashboard({ profile }: Props) {
  const router = useRouter();
  const [tab, setTab] = useState("offers");
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    product_name: "", quantity: "", unit_price: "",
    deal_type: "collective_group", pickup_hub: "Hub Centro-SP",
  });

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
    setForm({ product_name: "", quantity: "", unit_price: "", deal_type: "collective_group", pickup_hub: "Hub Centro-SP" });
  };

  const startEdit = (deal: Deal) => {
    setEditingId(deal.id);
    setForm({
      product_name: deal.product_name,
      quantity: String(deal.quantity),
      unit_price: String(deal.unit_price),
      deal_type: deal.deal_type,
      pickup_hub: deal.pickup_hub,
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
      deal_type: form.deal_type,
      pickup_hub: form.pickup_hub,
    };
    
    let error;
    if (editingId) {
      const res = await supabase.from("published_deals").update(payload).eq("id", editingId);
      error = res.error;
    } else {
      const res = await supabase.from("published_deals").insert({ ...payload, creator_id: user.id, creator_role: "producer" });
      error = res.error;
    }
    
    setSubmitting(false);
    if (error) { showToast("Erro: " + error.message); return; }
    showToast(editingId ? "Oferta atualizada!" : "Oferta publicada com sucesso!");
    resetForm();
    setTab("offers");
    void loadDeals();
  };

  const dealTypeLabel = (t: string) => ({
    collective_group: "Compra Coletiva",
    flash_harvest: "Salva-Safra",
    stock_clearance: "Liquidação",
  }[t] || t);

  const totalRevenue = deals.reduce((s, d) => s + d.quantity * d.unit_price, 0);

  return (
    <div className="min-h-screen bg-brand-bg">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-bold text-brand-green">ColheitaFácil</span>
            <span className="text-xs bg-green-100 text-brand-green px-2 py-0.5 rounded-full font-medium">Produtor</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600 font-medium hidden sm:inline">{profile.business_name}</span>
            <button onClick={handleLogout} className="text-gray-400 hover:text-gray-600"><LogOut size={18} /></button>
          </div>
        </div>
      </header>

      <div className="bg-gradient-to-r from-brand-green to-brand-green-dark text-white py-6 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-3 gap-4 text-center">
          <div><div className="text-2xl font-bold">R$ {totalRevenue.toFixed(0)}</div><div className="text-green-200 text-xs">Valor potencial</div></div>
          <div><div className="text-2xl font-bold">{deals.filter(d => d.status === "open").length}</div><div className="text-green-200 text-xs">Ofertas ativas</div></div>
          <div><div className="text-2xl font-bold">{deals.length}</div><div className="text-green-200 text-xs">Total publicado</div></div>
        </div>
      </div>

      <div className="bg-white border-b border-gray-100 sticky top-16 z-30">
        <div className="max-w-5xl mx-auto px-4 flex">
          {[
            { id: "offers", label: "Minhas Ofertas" },
            { id: "new", label: editingId ? "Editar Oferta" : "Nova Oferta" },
            { id: "sales", label: "Vendas" },
          ].map(t => (
            <button key={t.id} onClick={() => { if (t.id !== "new") resetForm(); setTab(t.id); }}
              className={"flex items-center gap-2 px-5 py-4 text-sm font-medium border-b-2 transition-colors " + (tab === t.id ? "border-brand-green text-brand-green" : "border-transparent text-gray-500")}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6">
        {tab === "offers" && (
          <div>
            <h2 className="font-bold text-gray-800 text-lg mb-4">Suas ofertas ativas</h2>
            {loading && <div className="text-gray-400 text-sm">Carregando...</div>}
            {!loading && deals.length === 0 && (
              <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
                <Package size={40} className="mx-auto text-gray-300 mb-3" />
                <p className="text-gray-500">Você ainda não publicou ofertas</p>
                <button onClick={() => { resetForm(); setTab("new"); }} className="mt-3 bg-brand-green text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-brand-green-dark">
                  Publicar primeira oferta
                </button>
              </div>
            )}
            <div className="space-y-3">
              {deals.map(d => (
                <div key={d.id} className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-green-50 to-brand-bg rounded-lg flex items-center justify-center p-2 shrink-0">
                    <img src={getProductIcon(d.product_name)} alt={d.product_name} className="max-w-full max-h-full object-contain" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-gray-800 truncate">{d.product_name}</div>
                    <div className="text-sm text-gray-400">{d.quantity} {d.unit} - R$ {d.unit_price.toFixed(2)}/{d.unit}</div>
                    <div className="text-xs text-brand-green mt-0.5 truncate">{dealTypeLabel(d.deal_type)} - {d.pickup_hub}</div>
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span className={"text-xs px-2 py-1 rounded-full font-medium " + (d.status === "open" ? "bg-green-100 text-brand-green" : "bg-gray-100 text-gray-500")}>
                      {d.status === "open" ? "Ativo" : d.status}
                    </span>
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
              <h2 className="font-bold text-gray-800 text-lg">{editingId ? "Editar oferta" : "Publicar nova oferta"}</h2>
              {editingId && <button onClick={() => { resetForm(); setTab("offers"); }} className="text-sm text-gray-500 hover:text-gray-700">Cancelar</button>}
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Produto</label>
                <input type="text" value={form.product_name} onChange={e => setForm({ ...form, product_name: e.target.value })} placeholder="Ex: Batata Asterix" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-green" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Quantidade (kg)</label>
                  <input type="number" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} placeholder="500" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-green" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Preço por kg (R$)</label>
                  <input type="number" step="0.01" value={form.unit_price} onChange={e => setForm({ ...form, unit_price: e.target.value })} placeholder="1.89" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-green" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de oferta</label>
                <select value={form.deal_type} onChange={e => setForm({ ...form, deal_type: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-green bg-white">
                  <option value="collective_group">Compra Coletiva</option>
                  <option value="flash_harvest">Salva-Safra (Flash)</option>
                  <option value="stock_clearance">Liquidação de Estoque</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Hub de retirada</label>
                <select value={form.pickup_hub} onChange={e => setForm({ ...form, pickup_hub: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-green bg-white">
                  <option>Hub Centro-SP</option>
                  <option>Hub Leste-SP</option>
                  <option>Hub Norte-SP</option>
                  <option>Hub Sul-SP</option>
                </select>
              </div>
              <button onClick={handlePublish} disabled={submitting} className="w-full bg-brand-green text-white py-3 rounded-xl font-semibold hover:bg-brand-green-dark transition-colors flex items-center justify-center gap-2 disabled:opacity-50">
                {submitting ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <PlusCircle size={18} />}
                {submitting ? (editingId ? "Atualizando..." : "Publicando...") : (editingId ? "Salvar alterações" : "Publicar oferta")}
              </button>
            </div>
          </div>
        )}

        {tab === "sales" && (
          <div>
            <h2 className="font-bold text-gray-800 text-lg mb-4">Histórico de vendas</h2>
            <div className="bg-white rounded-2xl border border-gray-100 p-6 text-center">
              <BarChart2 size={48} className="mx-auto text-brand-green mb-3" />
              <p className="text-gray-500">Relatório de vendas em construção</p>
              <p className="text-sm text-gray-400 mt-1">Em breve você verá seus números aqui</p>
            </div>
          </div>
        )}
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-5 py-3 rounded-xl text-sm font-medium shadow-lg z-50">
          {toast}
        </div>
      )}
    </div>
  );
}
