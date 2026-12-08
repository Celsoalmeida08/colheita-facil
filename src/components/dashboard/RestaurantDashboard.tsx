"use client";

import { useState, useEffect } from "react";
import { ShoppingCart, Zap, Package, RefreshCw, LogOut, MapPin, Bell, ChevronDown, Plus, Minus, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import type { Profile } from "@/types";

interface Props {
  profile: Profile;
}

const MOCK_DEALS = [
  {
    id: "1",
    type: "collective",
    name: "Batata Asterix Premium",
    unit: "kg",
    price: 1.89,
    original: 3.20,
    discount: 41,
    progress: 92,
    participants: 14,
    min: 500,
    current: 460,
    hub: "Hub Centro-SP",
    expires: new Date(Date.now() + 4 * 3600000 + 23 * 60000),
    emoji: "ð¥",
  },
  {
    id: "2",
    type: "collective",
    name: "Tomate Italiano Nobre",
    unit: "kg",
    price: 3.40,
    original: 5.80,
    discount: 41,
    progress: 58,
    participants: 8,
    min: 300,
    current: 174,
    hub: "Hub Leste-SP",
    expires: new Date(Date.now() + 7 * 3600000 + 45 * 60000),
    emoji: "ð",
  },
  {
    id: "3",
    type: "collective",
    name: "Cebola Pera Nacional",
    unit: "kg",
    price: 2.10,
    original: 3.50,
    discount: 40,
    progress: 28,
    participants: 4,
    min: 400,
    current: 112,
    hub: "Hub Norte-SP",
    expires: new Date(Date.now() + 10 * 3600000),
    emoji: "ð§",
  },
];

const MOCK_FLASH = [
  {
    id: "f1",
    name: "BrÃ³colis Ninja Especial",
    unit: "maÃ§o",
    price: 1.80,
    original: 3.10,
    discount: 42,
    stock: 85,
    expires: new Date(Date.now() + 2 * 3600000 + 15 * 60000),
    emoji: "ð¥¦",
  },
  {
    id: "f2",
    name: "Alface Americana Premium",
    unit: "unid",
    price: 0.90,
    original: 1.44,
    discount: 37,
    stock: 120,
    expires: new Date(Date.now() + 3600000 + 30 * 60000),
    emoji: "ð¥¬",
  },
  {
    id: "f3",
    name: "PimentÃ£o Mix Colorido",
    unit: "kg",
    price: 4.50,
    original: 7.20,
    discount: 38,
    stock: 60,
    expires: new Date(Date.now() + 4 * 3600000),
    emoji: "ð«",
  },
];

const MOCK_ORDERS = [
  { id: "p001", product: "Batata Asterix", qty: "50kg", total: "R$ 94,50", status: "delivered", date: "03/12" },
  { id: "p002", product: "Tomate Italiano", qty: "30kg", total: "R$ 102,00", status: "preparation", date: "05/12" },
  { id: "p003", product: "Cebola Pera", qty: "40kg", total: "R$ 84,00", status: "waiting", date: "07/12" },
];

function formatTimer(expires: Date) {
  const diff = expires.getTime() - Date.now();
  if (diff <= 0) return "00:00:00";
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function RestaurantDashboard({ profile }: Props) {
  const router = useRouter();
  const [tab, setTab] = useState("collective");
  const [tick, setTick] = useState(0);
  const [cart, setCart] = useState<{ id: string; name: string; qty: number; price: number; emoji: string }[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const addToCart = (item: { id: string; name: string; price: number; emoji: string }) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) return prev.map((c) => c.id === item.id ? { ...c, qty: c.qty + 10 } : c);
      return [...prev, { ...item, qty: 10 }];
    });
    showToast(`${item.emoji} ${item.name} adicionado ao carrinho`);
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) => prev.map((c) => c.id === id ? { ...c, qty: Math.max(10, c.qty + delta) } : c).filter((c) => c.qty > 0));
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((c) => c.id !== id));
  };

  const cartTotal = cart.reduce((sum, c) => sum + c.qty * c.price, 0);
  const cartCount = cart.reduce((sum, c) => sum + c.qty, 0);

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setSubmitting(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      showToast("Faca login novamente para finalizar");
      setSubmitting(false);
      return;
    }
    const { error } = await supabase.from("demo_orders").insert({
      buyer_id: user.id,
      items: cart.map((c) => ({ id: c.id, name: c.name, emoji: c.emoji, qty: c.qty, price: c.price })),
      total_price: cartTotal,
      total_items: cartCount,
    });
    setSubmitting(false);
    if (error) {
      showToast("Erro ao finalizar pedido: " + error.message);
      return;
    }
    setCart([]);
    setCartOpen(false);
    showToast("Pedido confirmado! Em breve voce recebera detalhes no WhatsApp");
  };

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const statusColors: Record<string, string> = {
    delivered: "bg-green-100 text-brand-green",
    preparation: "bg-blue-100 text-blue-600",
    waiting: "bg-yellow-100 text-yellow-600",
  };
  const statusLabels: Record<string, string> = {
    delivered: "Entregue",
    preparation: "Em separaÃ§Ã£o",
    waiting: "Aguardando meta",
  };

  return (
    <div className="min-h-screen bg-brand-bg">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">ð¿</span>
            <span className="font-bold text-brand-green">ColheitaFÃ¡cil</span>
          </div>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-1 text-sm text-gray-600 bg-gray-50 px-3 py-2 rounded-lg hover:bg-gray-100">
              <MapPin size={14} className="text-brand-green" />
              {profile.city.split(" - ")[0]}
              <ChevronDown size={12} />
            </button>
            <button className="relative bg-gray-50 p-2 rounded-lg hover:bg-gray-100">
              <Bell size={18} className="text-gray-500" />
            </button>
            <button
              onClick={() => setCartOpen(true)}
              className="relative bg-brand-green text-white p-2 rounded-lg hover:bg-brand-green-dark"
            >
              <ShoppingCart size={18} />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-orange text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {cart.length}
                </span>
              )}
            </button>
            <button onClick={handleLogout} className="text-gray-400 hover:text-gray-600 p-2">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Savings banner */}
      <div className="bg-gradient-to-r from-brand-green to-brand-green-dark text-white py-3 px-4 text-center text-sm">
        <span className="font-semibold">Economia acumulada este mÃªs: </span>
        <span className="bg-white/20 px-2 py-0.5 rounded-full font-bold">R$ 1.247,00</span>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-100 sticky top-16 z-30">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex">
            {[
              { id: "collective", label: "Compras Coletivas", icon: "ð¤" },
              { id: "flash", label: "Salva-Safra", icon: "â¡", badge: "7" },
              { id: "orders", label: "Meus Pedidos", icon: "ð¦" },
              { id: "reorder", label: "Recompra RÃ¡pida", icon: "ð" },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 px-4 py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  tab === t.id
                    ? "border-brand-green text-brand-green"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                {t.icon} {t.label}
                {t.badge && (
                  <span className="bg-brand-orange text-white text-xs rounded-full px-1.5 py-0.5 font-bold">
                    {t.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 py-6">
        {/* Compras Coletivas */}
        {tab === "collective" && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-gray-800 text-lg">Grupos abertos hoje</h2>
              <span className="text-sm text-gray-400">Fecham Ã s 18h00</span>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {MOCK_DEALS.map((deal) => (
                <div key={deal.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <span className="text-2xl">{deal.emoji}</span>
                        <h3 className="font-bold text-gray-800 mt-1">{deal.name}</h3>
                      </div>
                      <span className="bg-brand-orange text-white text-xs font-bold px-2 py-1 rounded-full">
                        -{deal.discount}%
                      </span>
                    </div>

                    {/* Participantes */}
                    <div className="flex gap-1 mb-3">
                      {Array.from({ length: Math.min(deal.participants, 8) }).map((_, i) => (
                        <div
                          key={i}
                          className="w-6 h-6 rounded-full bg-brand-green-light border-2 border-white flex items-center justify-center text-xs"
                          style={{ marginLeft: i > 0 ? "-4px" : "0" }}
                        >
                          {["ð½ï¸", "ð¥", "ð²", "ð«", "ð¥", "ð±", "ð¥", "ð®"][i]}
                        </div>
                      ))}
                      {deal.participants > 8 && (
                        <span className="text-xs text-gray-400 ml-1 self-center">+{deal.participants - 8}</span>
                      )}
                      <span className="text-xs text-gray-400 ml-1 self-center">{deal.participants} restaurantes</span>
                    </div>

                    {/* Progress */}
                    <div className="mb-3">
                      <div className="flex justify-between text-xs text-gray-400 mb-1">
                        <span>{deal.current}kg / {deal.min}kg mÃ­nimo</span>
                        <span className="font-semibold text-brand-green">{deal.progress}%</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${deal.progress}%`,
                            background: deal.progress >= 80 ? "#10B981" : deal.progress >= 50 ? "#F59E0B" : "#EF4444",
                          }}
                        />
                      </div>
                    </div>

                    {/* PreÃ§o */}
                    <div className="flex items-baseline gap-2 mb-3">
                      <span className="text-2xl font-bold text-brand-green">R$ {deal.price.toFixed(2)}</span>
                      <span className="text-sm text-gray-400 line-through">R$ {deal.original.toFixed(2)}</span>
                      <span className="text-xs text-gray-400">/{deal.unit}</span>
                    </div>

                    {/* Info pills */}
                    <div className="flex gap-2 flex-wrap mb-4">
                      <span className="bg-gray-50 text-gray-500 text-xs px-2 py-1 rounded-full">ð {deal.hub}</span>
                      <span className="bg-gray-50 text-gray-500 text-xs px-2 py-1 rounded-full">ð¦ MÃ­n 10kg</span>
                      <span className={`text-xs px-2 py-1 rounded-full font-mono font-bold ${deal.progress >= 80 ? "bg-green-100 text-brand-green" : "bg-orange-50 text-brand-orange"}`}>
                        â± {formatTimer(deal.expires)}
                      </span>
                    </div>

                    <button
                      onClick={() => addToCart({ id: deal.id, name: deal.name, price: deal.price, emoji: deal.emoji })}
                      className="w-full bg-brand-green text-white py-2.5 rounded-xl font-semibold text-sm hover:bg-brand-green-dark transition-colors"
                    >
                      Entrar no Grupo
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Salva-Safra */}
        {tab === "flash" && (
          <div>
            <div className="bg-gradient-to-r from-brand-orange to-orange-500 text-white rounded-2xl p-5 mb-5">
              <div className="flex items-center gap-3">
                <span className="text-3xl">â¡</span>
                <div>
                  <h2 className="font-bold text-xl">Salva-Safra</h2>
                  <p className="text-orange-100 text-sm">Excedente de safra com preÃ§os mÃ­nimos â estoque limitado!</p>
                </div>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {MOCK_FLASH.map((item) => (
                <div key={item.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                  <div className="flex items-start justify-between mb-3">
                    <span className="text-3xl">{item.emoji}</span>
                    <span className="bg-brand-orange text-white text-xs font-bold px-2 py-1 rounded-full animate-pulse">
                      FLASH -{item.discount}%
                    </span>
                  </div>
                  <h3 className="font-bold text-gray-800 mb-1">{item.name}</h3>
                  <div className="flex items-baseline gap-2 mb-3">
                    <span className="text-2xl font-bold text-brand-orange">R$ {item.price.toFixed(2)}</span>
                    <span className="text-sm text-gray-400 line-through">R$ {item.original.toFixed(2)}</span>
                    <span className="text-xs text-gray-400">/{item.unit}</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-400 mb-2">
                    <span>â± {formatTimer(item.expires)}</span>
                    <span>ð¦ {item.stock} disponÃ­veis</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full mb-4">
                    <div className="h-full bg-brand-orange rounded-full" style={{ width: `${(item.stock / 150) * 100}%` }} />
                  </div>
                  <button
                    onClick={() => addToCart({ id: item.id, name: item.name, price: item.price, emoji: item.emoji })}
                    className="w-full bg-brand-orange text-white py-2.5 rounded-xl font-semibold text-sm hover:bg-brand-orange-dark transition-colors"
                  >
                    Comprar agora
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Meus Pedidos */}
        {tab === "orders" && (
          <div>
            <h2 className="font-bold text-gray-800 text-lg mb-5">Meus Pedidos</h2>
            <div className="space-y-3">
              {MOCK_ORDERS.map((order) => (
                <div key={order.id} className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-gray-800">{order.product}</div>
                    <div className="text-sm text-gray-400">{order.qty} Â· {order.date}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-gray-800">{order.total}</div>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[order.status]}`}>
                      {statusLabels[order.status]}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recompra RÃ¡pida */}
        {tab === "reorder" && (
          <div>
            <h2 className="font-bold text-gray-800 text-lg mb-5">Recompra RÃ¡pida</h2>
            <p className="text-gray-400 text-sm mb-5">Baseado no seu histÃ³rico de compras</p>
            <div className="grid gap-4 md:grid-cols-2">
              {[
                { emoji: "ð¥", name: "Batata Asterix", qty: "50kg", price: "R$ 94,50", freq: "Comprado 3x" },
                { emoji: "ð", name: "Tomate Italiano", qty: "30kg", price: "R$ 102,00", freq: "Comprado 2x" },
                { emoji: "ð§", name: "Cebola Pera", qty: "40kg", price: "R$ 84,00", freq: "Comprado 2x" },
              ].map((item) => (
                <div key={item.name} className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{item.emoji}</span>
                    <div>
                      <div className="font-semibold text-gray-800">{item.name}</div>
                      <div className="text-sm text-gray-400">{item.qty} Â· {item.freq}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-gray-800 mb-1">{item.price}</div>
                    <button className="bg-brand-green text-white text-xs px-3 py-1.5 rounded-lg font-semibold hover:bg-brand-green-dark transition-colors">
                      Pedir igual
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Cart Sidebar */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/40" onClick={() => setCartOpen(false)} />
          <div className="relative bg-white w-full max-w-sm h-full flex flex-col shadow-2xl">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-bold text-lg text-gray-800">Carrinho</h2>
              <button onClick={() => setCartOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <ShoppingCart size={40} className="mx-auto mb-3 opacity-30" />
                  <p>Carrinho vazio</p>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 bg-brand-bg rounded-xl p-3">
                    <span className="text-2xl">{item.emoji}</span>
                    <div className="flex-1">
                      <div className="text-sm font-semibold text-gray-800">{item.name}</div>
                      <div className="text-xs text-gray-400">R$ {item.price.toFixed(2)}/kg</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => updateQty(item.id, -10)} className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200">
                        <Minus size={12} />
                      </button>
                      <span className="text-sm font-bold w-8 text-center">{item.qty}</span>
                      <button onClick={() => updateQty(item.id, 10)} className="w-7 h-7 rounded-full bg-brand-green text-white flex items-center justify-center hover:bg-brand-green-dark">
                        <Plus size={12} />
                      </button>
                    </div>
                    <button onClick={() => removeFromCart(item.id)} className="text-gray-300 hover:text-red-400">
                      <X size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>
            {cart.length > 0 && (
              <div className="p-5 border-t border-gray-100">
                <div className="flex justify-between mb-4">
                  <span className="text-gray-600">Total ({cartCount}kg)</span>
                  <span className="font-bold text-xl text-brand-green">R$ {cartTotal.toFixed(2)}</span>
                </div>
                <button
                  onClick={handleCheckout}
                  disabled={submitting}
                  className="w-full bg-brand-green text-white py-3 rounded-xl font-bold hover:bg-brand-green-dark transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    "Confirmar pedido"
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-5 py-3 rounded-xl text-sm font-medium shadow-lg z-50 animate-bounce">
          {toast}
        </div>
      )}
    </div>
  );
}
