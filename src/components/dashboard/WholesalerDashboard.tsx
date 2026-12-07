"use client";

import { useState } from "react";
import { LogOut, TrendingDown, Zap, Package, PlusCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import type { Profile } from "@/types";

interface Props {
  profile: Profile;
}

export default function WholesalerDashboard({ profile }: Props) {
  const router = useRouter();
  const [tab, setTab] = useState("active");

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
            <span className="text-xs bg-orange-100 text-brand-orange px-2 py-0.5 rounded-full font-medium">Atacadista</span>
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
      <div className="bg-gradient-to-r from-brand-orange to-orange-500 text-white py-6 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold">R$ 18.750</div>
            <div className="text-orange-100 text-xs">Vendido este mês</div>
          </div>
          <div>
            <div className="text-2xl font-bold">5</div>
            <div className="text-orange-100 text-xs">Ofertas ativas</div>
          </div>
          <div>
            <div className="text-2xl font-bold">-32%</div>
            <div className="text-orange-100 text-xs">Estoque encalhado</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-100 sticky top-16 z-30">
        <div className="max-w-5xl mx-auto px-4 flex">
          {[
            { id: "active", label: "Ofertas Ativas", icon: "⚡" },
            { id: "new", label: "Nova Oferta", icon: "➕" },
            { id: "stock", label: "Estoque", icon: "📦" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-5 py-4 text-sm font-medium border-b-2 transition-colors ${
                tab === t.id ? "border-brand-orange text-brand-orange" : "border-transparent text-gray-500"
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6">
        {tab === "active" && (
          <div>
            <h2 className="font-bold text-gray-800 text-lg mb-4">Ofertas no ar</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {[
                { emoji: "🥦", name: "Brócolis Ninja", type: "Salva-Safra", price: "R$ 1,80/maço", sold: 65, total: 150, discount: 42 },
                { emoji: "🥬", name: "Alface Americana", type: "Salva-Safra", price: "R$ 0,90/unid", sold: 80, total: 200, discount: 37 },
                { emoji: "🫑", name: "Pimentão Mix", type: "Salva-Safra", price: "R$ 4,50/kg", sold: 40, total: 100, discount: 38 },
                { emoji: "🥕", name: "Cenoura Baby", type: "Coletiva", price: "R$ 2,30/kg", sold: 120, total: 300, discount: 29 },
              ].map((offer) => (
                <div key={offer.name} className="bg-white rounded-2xl border border-gray-100 p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{offer.emoji}</span>
                      <div>
                        <div className="font-semibold text-gray-800">{offer.name}</div>
                        <div className="text-sm text-gray-400">{offer.type} · {offer.price}</div>
                      </div>
                    </div>
                    <span className="bg-brand-orange text-white text-xs font-bold px-2 py-1 rounded-full">
                      -{offer.discount}%
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-400 mb-1">
                    <span>Vendido: {offer.sold} / {offer.total}</span>
                    <span>{Math.round(offer.sold / offer.total * 100)}%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full">
                    <div
                      className="h-full bg-brand-orange rounded-full"
                      style={{ width: `${(offer.sold / offer.total) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "new" && (
          <div className="max-w-lg">
            <h2 className="font-bold text-gray-800 text-lg mb-6">Criar oferta Salva-Safra</h2>
            <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
              <div className="bg-orange-50 border border-orange-100 rounded-xl p-3 text-sm text-brand-orange">
                💡 Salva-Safra é ideal para escoar estoque rapidamente com desconto atrativo
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Produto</label>
                <input type="text" placeholder="Ex: Brócolis Ninja" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Estoque disponível</label>
                  <input type="number" placeholder="150" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Preço promocional (R$)</label>
                  <input type="number" placeholder="1.80" step="0.01" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Duração</label>
                <select className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-orange">
                  <option>6 horas</option>
                  <option>12 horas</option>
                  <option>24 horas</option>
                  <option>48 horas</option>
                </select>
              </div>
              <button className="w-full bg-brand-orange text-white py-3 rounded-xl font-semibold hover:bg-brand-orange-dark transition-colors flex items-center justify-center gap-2">
                <Zap size={18} />
                Publicar Salva-Safra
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
              <p className="text-sm text-gray-400 mt-1">Em breve você gerenciará seu estoque aqui</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
