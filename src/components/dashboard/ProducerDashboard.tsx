"use client";

import { useState } from "react";
import { LogOut, TrendingUp, Package, PlusCircle, BarChart2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import type { Profile } from "@/types";

interface Props {
  profile: Profile;
}

export default function ProducerDashboard({ profile }: Props) {
  const router = useRouter();
  const [tab, setTab] = useState("offers");

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-brand-bg">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl">🌿</span>
            <span className="font-bold text-brand-green">ColheitaFácil</span>
            <span className="text-xs bg-green-100 text-brand-green px-2 py-0.5 rounded-full font-medium">Produtor</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600 font-medium">{profile.business_name}</span>
            <button onClick={handleLogout} className="text-gray-400 hover:text-gray-600">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Stats */}
      <div className="bg-gradient-to-r from-brand-green to-brand-green-dark text-white py-6 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold">R$ 4.280</div>
            <div className="text-green-200 text-xs">Este mês</div>
          </div>
          <div>
            <div className="text-2xl font-bold">3</div>
            <div className="text-green-200 text-xs">Ofertas ativas</div>
          </div>
          <div>
            <div className="text-2xl font-bold">28</div>
            <div className="text-green-200 text-xs">Restaurantes atendidos</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-100 sticky top-16 z-30">
        <div className="max-w-5xl mx-auto px-4 flex">
          {[
            { id: "offers", label: "Minhas Ofertas", icon: "📦" },
            { id: "new", label: "Nova Oferta", icon: "➕" },
            { id: "sales", label: "Vendas", icon: "📊" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-5 py-4 text-sm font-medium border-b-2 transition-colors ${
                tab === t.id ? "border-brand-green text-brand-green" : "border-transparent text-gray-500"
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6">
        {tab === "offers" && (
          <div>
            <h2 className="font-bold text-gray-800 text-lg mb-4">Suas ofertas ativas</h2>
            <div className="space-y-3">
              {[
                { emoji: "🥔", name: "Batata Asterix", qty: "500kg disponíveis", price: "R$ 1,89/kg", groups: 2, status: "active" },
                { emoji: "🧅", name: "Cebola Nacional", qty: "300kg disponíveis", price: "R$ 2,10/kg", groups: 1, status: "active" },
                { emoji: "🫚", name: "Alho Roxo Premium", qty: "100kg disponíveis", price: "R$ 12,00/kg", groups: 0, status: "pending" },
              ].map((offer) => (
                <div key={offer.name} className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4">
                  <span className="text-3xl">{offer.emoji}</span>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-800">{offer.name}</div>
                    <div className="text-sm text-gray-400">{offer.qty} · {offer.price}</div>
                    <div className="text-xs text-brand-green mt-0.5">{offer.groups} grupo(s) ativo(s)</div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${offer.status === "active" ? "bg-green-100 text-brand-green" : "bg-yellow-100 text-yellow-600"}`}>
                    {offer.status === "active" ? "Ativo" : "Aguardando"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "new" && (
          <div className="max-w-lg">
            <h2 className="font-bold text-gray-800 text-lg mb-6">Criar nova oferta</h2>
            <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Produto</label>
                <input type="text" placeholder="Ex: Batata Asterix" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-green" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Quantidade (kg)</label>
                  <input type="number" placeholder="500" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-green" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Preço por kg (R$)</label>
                  <input type="number" placeholder="1.89" step="0.01" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-green" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de oferta</label>
                <select className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-green bg-white">
                  <option value="collective_group">Compra Coletiva</option>
                  <option value="flash_harvest">Salva-Safra (Flash)</option>
                  <option value="stock_clearance">Liquidação de Estoque</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Hub de retirada</label>
                <select className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-green bg-white">
                  <option>Hub Centro-SP</option>
                  <option>Hub Leste-SP</option>
                  <option>Hub Norte-SP</option>
                  <option>Hub Sul-SP</option>
                </select>
              </div>
              <button className="w-full bg-brand-green text-white py-3 rounded-xl font-semibold hover:bg-brand-green-dark transition-colors flex items-center justify-center gap-2">
                <PlusCircle size={18} />
                Publicar oferta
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
    </div>
  );
}
