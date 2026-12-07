import Link from "next/link";
import { ShoppingCart, Users, Truck, TrendingDown, ArrowRight, Leaf } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen bg-brand-bg">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🌿</span>
            <span className="font-bold text-xl text-brand-green">ColheitaFácil</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-gray-600">
            <a href="#como-funciona" className="hover:text-brand-green transition-colors">Como funciona</a>
            <a href="#para-quem" className="hover:text-brand-green transition-colors">Para quem</a>
            <a href="#vantagens" className="hover:text-brand-green transition-colors">Vantagens</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm text-gray-600 hover:text-brand-green transition-colors font-medium"
            >
              Entrar
            </Link>
            <Link
              href="/cadastro"
              className="bg-brand-green text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-brand-green-dark transition-colors"
            >
              Começar grátis
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-green to-brand-green-dark text-white py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-2 text-sm mb-6">
            <span>🌱</span>
            <span>Marketplace B2B de Hortifrúti</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            Compre hortifrúti fresco{" "}
            <span className="text-yellow-300">até 40% mais barato</span>
          </h1>
          <p className="text-xl text-green-100 mb-10 max-w-2xl mx-auto">
            Restaurantes e negócios de alimentação se unem para comprar direto de produtores rurais e atacadistas com os melhores preços do mercado.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/cadastro"
              className="bg-brand-orange text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-brand-orange-dark transition-colors flex items-center gap-2 justify-center"
            >
              Quero economizar agora
              <ArrowRight size={20} />
            </Link>
            <Link
              href="/login"
              className="bg-white/20 text-white border border-white/30 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-white/30 transition-colors"
            >
              Já tenho conta
            </Link>
          </div>
          <p className="mt-6 text-green-200 text-sm">
            Sem mensalidade · Sem taxa de adesão · Pague só o que comprar
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white py-12 px-4 border-b border-gray-100">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { value: "R$ 250bi", label: "mercado de food service" },
            { value: "40%", label: "de economia média" },
            { value: "24h", label: "entrega cross-docking" },
            { value: "0%", label: "taxa de adesão" },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="text-3xl font-bold text-brand-green">{stat.value}</div>
              <div className="text-sm text-gray-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Como funciona */}
      <section id="como-funciona" className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Como funciona</h2>
            <p className="text-gray-500 text-lg">Simples, rápido e transparente</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                icon: "🛒",
                title: "Veja os grupos abertos",
                desc: "Produtores e atacadistas publicam ofertas com preço especial para compra coletiva. Você entra no grupo que quiser.",
              },
              {
                step: "02",
                icon: "👥",
                title: "Meta atingida, pedido confirmado",
                desc: "Quando o grupo atinge a quantidade mínima até as 18h, o pedido é confirmado automaticamente para todos.",
              },
              {
                step: "03",
                icon: "🚚",
                title: "Retirada no Hub",
                desc: "No dia combinado, seu pedido está disponível no Hub mais próximo, já separado e embalado. Rápido e fácil.",
              },
            ].map((item) => (
              <div key={item.step} className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm">
                <div className="text-4xl mb-4">{item.icon}</div>
                <div className="text-brand-green text-sm font-bold mb-2">PASSO {item.step}</div>
                <h3 className="font-bold text-lg text-gray-800 mb-3">{item.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Para quem */}
      <section id="para-quem" className="bg-white py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Para quem é o ColheitaFácil</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: "🍽️",
                title: "Restaurantes",
                subtitle: "e negócios de alimentação",
                items: [
                  "Reduza o custo de hortifrúti",
                  "Compre no grupo ou individualmente",
                  "Sem desperdício com Salva-Safra",
                  "Recompra com 1 clique",
                ],
                color: "brand-green",
              },
              {
                icon: "🌾",
                title: "Produtores Rurais",
                subtitle: "e agricultores",
                items: [
                  "Venda direto, sem intermediários",
                  "Garantia de pagamento antecipado",
                  "Escoamento total da safra",
                  "Acesso a compradores B2B",
                ],
                color: "brand-orange",
              },
              {
                icon: "🏭",
                title: "Atacadistas",
                subtitle: "e distribuidores",
                items: [
                  "Reduza estoque encalhado",
                  "Ofertas Salva-Safra de até 50% off",
                  "Acesso a restaurantes qualificados",
                  "Logística Hub simplificada",
                ],
                color: "brand-green",
              },
            ].map((card) => (
              <div key={card.title} className="bg-brand-bg rounded-2xl p-8 border border-gray-100">
                <div className="text-4xl mb-4">{card.icon}</div>
                <h3 className="font-bold text-xl text-gray-800">{card.title}</h3>
                <p className="text-gray-400 text-sm mb-4">{card.subtitle}</p>
                <ul className="space-y-2">
                  {card.items.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-gray-600">
                      <Leaf size={14} className="text-brand-green flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tipos de compra */}
      <section id="vantagens" className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">3 formas de economizar</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                emoji: "🤝",
                title: "Compra Coletiva",
                desc: "Restaurantes se unem para atingir quantidade mínima e garantir preço direto do produtor.",
                tag: "Economia até 35%",
                tagColor: "bg-brand-green-light text-brand-green",
              },
              {
                emoji: "⚡",
                title: "Salva-Safra",
                desc: "Ofertas relâmpago de excedente de safra com validade curta. Preços mínimos para escoamento rápido.",
                tag: "Até 50% de desconto",
                tagColor: "bg-orange-100 text-brand-orange",
              },
              {
                emoji: "🔄",
                title: "Recompra Rápida",
                desc: "Repita pedidos anteriores com 1 clique. O sistema lembra o que você compra sempre.",
                tag: "Praticidade máxima",
                tagColor: "bg-blue-50 text-blue-600",
              },
            ].map((type) => (
              <div key={type.title} className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm">
                <div className="text-4xl mb-4">{type.emoji}</div>
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${type.tagColor}`}>
                  {type.tag}
                </span>
                <h3 className="font-bold text-lg text-gray-800 mt-4 mb-3">{type.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{type.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="bg-brand-green py-20 px-4 text-white text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold mb-4">Pronto para economizar?</h2>
          <p className="text-green-100 text-lg mb-8">
            Cadastre-se agora e faça parte da rede B2B que está revolucionando a compra de hortifrúti no Brasil.
          </p>
          <Link
            href="/cadastro"
            className="inline-flex items-center gap-2 bg-brand-orange text-white px-10 py-4 rounded-xl font-bold text-lg hover:bg-brand-orange-dark transition-colors"
          >
            Criar minha conta grátis
            <ArrowRight size={20} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12 px-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🌿</span>
            <span className="font-bold text-white text-lg">ColheitaFácil</span>
          </div>
          <p className="text-sm text-center">
            Marketplace B2B de hortifrúti — conectando o campo à mesa
          </p>
          <p className="text-sm">© 2024 ColheitaFácil</p>
        </div>
      </footer>
    </main>
  );
}
