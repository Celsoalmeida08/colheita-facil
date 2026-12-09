"use client";

import { useState, useEffect } from "react";
import { ShoppingCart, LogOut, MapPin, Bell, ChevronDown, Plus, Minus, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getProductIcon } from "@/lib/productIcons";
import { useRouter } from "next/navigation";
import type { Profile } from "@/types";

interface Props {
  profile: Profile;
}

const MOCK_DEALS = [
  { id: "1", name: "Batata Asterix Premium", unit: "kg", price: 1.89, original: 3.20, discount: 41, progress: 92, participants: 14, min: 500, current: 460, hub: "Hub Centro-SP", expires: new Date(Date.now() + 4 * 3600000 + 23 * 60000) },
  { id: "2", name: "Tomate Italiano Nobre", unit: "kg", price: 3.40, original: 5.80, discount: 41, progress: 58, participants: 8, min: 300, current: 174, hub: "Hub Leste-SP", expires: new Date(Date.now() + 7 * 3600000 + 45 * 60000) },
  { id: "3", name: "Cebola Pera Nacional", unit: "kg", price: 2.10, original: 3.50, discount: 40, progress: 28, participants: 4, min: 400, current: 112, hub: "Hub Norte-SP", expires: new Date(Date.now() + 10 * 3600000) },
  { id: "4", name: "Cenoura Baby", unit: "kg", price: 2.30, original: 3.80, discount: 39, progress: 65, participants: 11, min: 200, current: 130, hub: "Hub Centro-SP", expires: new Date(Date.now() + 5 * 3600000) },
  { id: "5", name: "Abacate Hass", unit: "kg", price: 4.20, original: 6.90, discount: 39, progress: 42, participants: 7, min: 150, current: 63, hub: "Hub Sul-SP", expires: new Date(Date.now() + 6 * 3600000) },
  { id: "6", name: "Arroz Branco T1", unit: "kg", price: 4.85, original: 7.20, discount: 33, progress: 78, participants: 19, min: 1000, current: 780, hub: "Hub Centro-SP", expires: new Date(Date.now() + 8 * 3600000) },
];

const MOCK_FLASH = [
  { id: "f1", name: "Brócolis Ninja Especial", unit: "maço", price: 1.80, original: 3.10, discount: 42, stock: 85, expires: new Date(Date.now() + 2 * 3600000 + 15 * 60000) },
  { id: "f2", name: "Alface Americana Premium", unit: "unid", price: 0.90, original: 1.44, discount: 37, stock: 120, expires: new Date(Date.now() + 3600000 + 30 * 60000) },
  { id: "f3", name: "Pimentão Mix Colorido", unit: "kg", price: 4.50, original: 7.20, discount: 38, stock: 60, expires: new Date(Date.now() + 4 * 3600000) },
  { id: "f4", name: "Banana Prata Madura", unit: "kg", price: 2.10, original: 3.80, discount: 45, stock: 95, expires: new Date(Date.now() + 2 * 3600000 + 40 * 60000) },
  { id: "f5", name: "Limão Taiti", unit: "kg", price: 1.80, original: 3.20, discount: 44, stock: 70, expires: new Date(Date.now() + 5 * 3600000) },
  { id: "f6", name: "Feijão Carioca", unit: "kg", price: 5.40, original: 8.20, discount: 34, stock: 200, expires: new Date(Date.now() + 10 * 3600000) },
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
  return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
}

function ProductIcon({ name, size = "lg" }: { name: string; size?: "lg" | "md" | "sm" }) {
  const dims = size === "lg" ? "w-full h-40" : size === "md" ? "w-16 h-16" : "w-14 h-14";
  const padding = size === "lg" ? "p-8" : "p-2";
  return (
    <div className={dims + " bg-gradient-to-br from-green-50 to-brand-bg flex items-center justify-center " + padding + " rounded-lg"}>
      <img src={getProductIcon(name)} alt={name} className="max-w-full max-h-full object-contain" />
    </div>
  );
}

export default function RestaurantDashboard({ profile }: Props) {
  const router = useRouter();
  const [tab, setTab] = useState("collective");
  const [, setTick] = useState(0);
  const [cart, setCart] = useState<{ id: string; name: string; qty: number; price: number }[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3500); };

  const addToCart = (item: { id: string; name: string; price: number }) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) return prev.map((c) => c.id === item.id ? { ...c, qty: c.qty + 10 } : c);
      return [...prev, { ...item, qty: 10 }];
    });
    showToast(item.name + " adicionado ao carrinho");
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) => prev.map((c) => c.id === id ? { ...c, qty: Math.max(10, c.qty + delta) } : c));
  };

  const removeFromCart = (id: string) => setCart((prev) => prev.filter((c) => c.id !== id));

  const cartTotal = cart.reduce((s, c) => s + c.qty * c.price, 0);
  const cartCount = cart.reduce((s, c) => s + c.qty, 0);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setSubmitting(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { showToast("Faça login novamente"); setSubmitting(false); return; }
    const { error } = await supabase.from("demo_orders").insert({
      buyer_id: user.id,
      items: cart.map((c) => ({ id: c.id, name: c.name, qty: c.qty, price: c.price })),
      total_price: cartTotal,
      total_items: cartCount,
    });
    setSubmitting(false);
    if (error) { showToast("Erro: " + error.message); return; }
    setCart([]);
    setCartOpen(false);
    showToast("Pedido confirmado! Em breve detalhes no WhatsApp");
  };

  const handleFlashBuy = async (item: { id: string; name: string; price: number }) => {
    setSubmitting(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setSubmitting(false); return; }
    const { error } = await supabase.from("demo_orders").insert({
      buyer_id: user.id,
      items: [{ id: item.id, name: item.name, qty: 10, price: item.price }],
      total_price: item.price * 10,
      total_items: 10,
    });
    setSubmitting(false);
    if (error) { showToast("Erro: " + error.message); return; }
    showToast(item.name + " comprado! Pedido registrado");
  };

  const statusColors: Record<string, string> = {
    delivered: "bg-green-100 text-brand-green",
    preparation: "bg-blue-100 text-blue-600",
    waiting: "bg-yellow-100 text-yellow-600",
  };
  const statusLabels: Record<string, string> = {
    delivered: "Entregue",
    preparation: "Em separação",
    waiting: "Aguardando meta",
  };

  return (
    <div className="min-h-screen bg-brand-bg">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-brand-green text-lg">ColheitaFácil</span>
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
            <button onClick={() => setCartOpen(true)} className="relative bg-brand-green text-white p-2 rounded-lg hover:bg-brand-green-dark">
              <ShoppingCart size={18} />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-orange text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">{cart.length}</span>
              )}
            </button>
            <button onClick={handleLogout} className="text-gray-400 hover:text-gray-600 p-2">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      <div className="bg-gradient-to-r from-brand-green to-brand-green-dark text-white py-3 px-4 text-center text-sm">
        <span className="font-semibold">Economia acumulada este mês: </span>
        <span className="bg-white/20 px-2 py-0.5 rounded-full font-bold">R$ 1.247,00</span>
      </div>

      <div className="bg-white border-b border-gray-100 sticky top-16 z-30">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex overflow-x-auto">
            {[
              { id: "collective", label: "Compras Coletivas" },
              { id: "flash", label: "Salva-Safra", badge: "7" },
              { id: "orders", label: "Meus Pedidos" },
              { id: "reorder", label: "Recompra Rápida" },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={"flex items-center gap-2 px-4 py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap " + (tab === t.id ? "border-brand-green text-brand-green" : "border-transparent text-gray-500 hover:text-gray-700")}
              >
                {t.label}
                {t.badge && <span className="bg-brand-orange text-white text-xs rounded-full px-1.5 py-0.5 font-bold">{t.badge}</span>}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6">
        {tab === "collective" && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-gray-800 text-lg">Grupos abertos hoje</h2>
              <span className="text-sm text-gray-400">Fecham às 18h00</span>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {MOCK_DEALS.map((deal) => (
                <div key={deal.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <ProductIcon name={deal.name} size="lg" />
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-bold text-gray-800 pr-2">{deal.name}</h3>
                      <span className="bg-brand-orange text-white text-xs font-bold px-2 py-1 rounded-full whitespace-nowrap">-{deal.discount}%</span>
                    </div>

                    <div className="text-xs text-gray-400 mb-3">{deal.participants} restaurantes no grupo</div>

                    <div className="mb-3">
                      <div className="flex justify-between text-xs text-gray-400 mb-1">
                        <span>{deal.current}kg / {deal.min}kg mínimo</span>
                        <span className="font-semibold text-brand-green">{deal.progress}%</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all" style={{ width: deal.progress + "%", background: deal.progress >= 80 ? "#10B981" : deal.progress >= 50 ? "#F59E0B" : "#EF4444" }} />
                      </div>
                    </div>

                    <div className="flex items-baseline gap-2 mb-3">
                      <span className="text-2xl font-bold text-brand-green">R$ {deal.price.toFixed(2)}</span>
                      <span className="text-sm text-gray-400 line-through">R$ {deal.original.toFixed(2)}</span>
                      <span className="text-xs text-gray-400">/{deal.unit}</span>
                    </div>

                    <div className="flex gap-2 flex-wrap mb-4">
                      <span className="bg-gray-50 text-gray-500 text-xs px-2 py-1 rounded-full">{deal.hub}</span>
                      <span className="bg-gray-50 text-gray-500 text-xs px-2 py-1 rounded-full">Mín 10kg</span>
                      <span className={"text-xs px-2 py-1 rounded-full font-mono font-bold " + (deal.progress >= 80 ? "bg-green-100 text-brand-green" : "bg-orange-50 text-brand-orange")}>
                        {formatTimer(deal.expires)}
                      </span>
                    </div>

                    <button onClick={() => addToCart({ id: deal.id, name: deal.name, price: deal.price })} className="w-full bg-brand-green text-white py-2.5 rounded-xl font-semibold text-sm hover:bg-brand-green-dark transition-colors">
                      Entrar no Grupo
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "flash" && (
          <div>
            <div className="bg-gradient-to-r from-brand-orange to-orange-500 text-white rounded-2xl p-5 mb-5">
              <h2 className="font-bold text-xl mb-1">Salva-Safra</h2>
              <p className="text-orange-100 text-sm">Excedente de safra com preços mínimos - estoque limitado!</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {MOCK_FLASH.map((item) => (
                <div key={item.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="relative">
                    <ProductIcon name={item.name} size="lg" />
                    <span className="absolute top-3 right-3 bg-brand-orange text-white text-xs font-bold px-2 py-1 rounded-full animate-pulse">FLASH -{item.discount}%</span>
                  </div>
                  <div className="p-5">
                    <h3 className="font-bold text-gray-800 mb-1">{item.name}</h3>
                    <div className="flex items-baseline gap-2 mb-3">
                      <span className="text-2xl font-bold text-brand-orange">R$ {item.price.toFixed(2)}</span>
                      <span className="text-sm text-gray-400 line-through">R$ {item.original.toFixed(2)}</span>
                      <span className="text-xs text-gray-400">/{item.unit}</span>
                    </div>
                    <div className="flex justify-between text-xs text-gray-400 mb-2">
                      <span>{formatTimer(item.expires)}</span>
                      <span>{item.stock} disponíveis</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full mb-4">
                      <div className="h-full bg-brand-orange rounded-full" style={{ width: (item.stock / 200) * 100 + "%" }} />
                    </div>
                    <button onClick={() => handleFlashBuy({ id: item.id, name: item.name, price: item.price })} disabled={submitting} className="w-full bg-brand-orange text-white py-2.5 rounded-xl font-semibold text-sm hover:bg-brand-orange-dark transition-colors disabled:opacity-50">
                      {submitting ? "Comprando..." : "Comprar agora"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "orders" && (
          <div>
            <h2 className="font-bold text-gray-800 text-lg mb-5">Meus Pedidos</h2>
            <div className="space-y-3">
              {MOCK_ORDERS.map((order) => (
                <div key={order.id} className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4">
                  <ProductIcon name={order.product} size="md" />
                  <div className="flex-1">
                    <div className="font-semibold text-gray-800">{order.product}</div>
                    <div className="text-sm text-gray-400">{order.qty} - {order.date}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-gray-800">{order.total}</div>
                    <span className={"text-xs px-2 py-1 rounded-full font-medium " + statusColors[order.status]}>
                      {statusLabels[order.status]}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "reorder" && (
          <div>
            <h2 className="font-bold text-gray-800 text-lg mb-2">Recompra Rápida</h2>
            <p className="text-gray-400 text-sm mb-5">Baseado no seu histórico de compras</p>
            <div className="grid gap-4 md:grid-cols-2">
              {[
                { id: "r1", name: "Batata Asterix", qty: "50kg", price: 94.50, freq: "Comprado 3x" },
                { id: "r2", name: "Tomate Italiano", qty: "30kg", price: 102.00, freq: "Comprado 2x" },
                { id: "r3", name: "Cebola Pera", qty: "40kg", price: 84.00, freq: "Comprado 2x" },
                { id: "r4", name: "Cenoura", qty: "20kg", price: 46.00, freq: "Comprado 2x" },
              ].map((item) => (
                <div key={item.id} className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-3">
                  <ProductIcon name={item.name} size="md" />
                  <div className="flex-1">
                    <div className="font-semibold text-gray-800">{item.name}</div>
                    <div className="text-sm text-gray-400">{item.qty} - {item.freq}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-gray-800 mb-1">R$ {item.price.toFixed(2)}</div>
                    <button onClick={() => handleFlashBuy({ id: item.id, name: item.name, price: item.price / 10 })} disabled={submitting} className="bg-brand-green text-white text-xs px-3 py-1.5 rounded-lg font-semibold hover:bg-brand-green-dark disabled:opacity-50">
                      Pedir igual
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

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
                    <ProductIcon name={item.name} size="sm" />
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
                <button onClick={handleCheckout} disabled={submitting} className="w-full bg-brand-green text-white py-3 rounded-xl font-bold hover:bg-brand-green-dark transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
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

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-5 py-3 rounded-xl text-sm font-medium shadow-lg z-50 animate-bounce">
          {toast}
        </div>
      )}
    </div>
  );
}
