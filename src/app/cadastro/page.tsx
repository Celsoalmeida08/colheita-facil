"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Leaf, Mail, Lock, Building2, Phone, MapPin, FileText } from "lucide-react";
import type { UserRole } from "@/types";

const ROLES: { value: UserRole; label: string; emoji: string; desc: string }[] = [
  { value: "restaurant", label: "Restaurante", emoji: "🍽️", desc: "Compro hortifrúti para meu negócio" },
  { value: "producer", label: "Produtor Rural", emoji: "🌾", desc: "Vendo minha produção diretamente" },
  { value: "wholesaler", label: "Atacadista", emoji: "🏭", desc: "Distribuo produtos em grande escala" },
];

const CITIES = [
  "São Paulo - SP",
  "Campinas - SP",
  "Ribeirão Preto - SP",
  "Sorocaba - SP",
  "Santos - SP",
  "Belo Horizonte - MG",
  "Curitiba - PR",
  "Porto Alegre - RS",
  "Rio de Janeiro - RJ",
  "Salvador - BA",
];

export default function CadastroPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    role: "" as UserRole | "",
    email: "",
    password: "",
    business_name: "",
    document_number: "",
    phone: "",
    city: "",
    neighborhood: "",
  });

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const supabase = createClient();

    // 1. Criar conta
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
    });

    if (authError || !authData.user) {
      setError(authError?.message || "Erro ao criar conta. Tente novamente.");
      setLoading(false);
      return;
    }

    // 2. Criar perfil
    const { error: profileError } = await supabase.from("profiles").insert({
      id: authData.user.id,
      role: formData.role,
      business_name: formData.business_name,
      document_number: formData.document_number,
      phone: formData.phone,
      city: formData.city,
      neighborhood: formData.neighborhood,
    });

    if (profileError) {
      setError("Conta criada, mas erro ao salvar perfil. Faça login e complete seu cadastro.");
      setLoading(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="text-3xl">🌿</span>
            <span className="font-bold text-2xl text-brand-green">ColheitaFácil</span>
          </Link>
          <p className="text-gray-500 mt-2 text-sm">Crie sua conta gratuita</p>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-2 mb-6">
          {[1, 2].map((s) => (
            <div
              key={s}
              className={`flex-1 h-2 rounded-full transition-colors ${
                s <= step ? "bg-brand-green" : "bg-gray-200"
              }`}
            />
          ))}
        </div>
        <p className="text-xs text-gray-400 mb-6 text-center">
          Passo {step} de 2 — {step === 1 ? "Tipo de conta" : "Seus dados"}
        </p>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 rounded-xl p-4 text-sm mb-5">
              {error}
            </div>
          )}

          {/* Step 1 — Tipo */}
          {step === 1 && (
            <div>
              <h2 className="font-bold text-xl text-gray-800 mb-2">Qual é o seu negócio?</h2>
              <p className="text-gray-500 text-sm mb-6">Escolha o perfil que melhor descreve você</p>
              <div className="space-y-3">
                {ROLES.map((role) => (
                  <button
                    key={role.value}
                    onClick={() => updateField("role", role.value)}
                    className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                      formData.role === role.value
                        ? "border-brand-green bg-brand-green-light"
                        : "border-gray-100 hover:border-gray-200 bg-brand-bg"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{role.emoji}</span>
                      <div>
                        <div className="font-semibold text-gray-800">{role.label}</div>
                        <div className="text-sm text-gray-500">{role.desc}</div>
                      </div>
                      {formData.role === role.value && (
                        <div className="ml-auto w-5 h-5 bg-brand-green rounded-full flex items-center justify-center">
                          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
              <button
                onClick={() => setStep(2)}
                disabled={!formData.role}
                className="w-full mt-6 bg-brand-green text-white py-3 rounded-xl font-semibold hover:bg-brand-green-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Continuar
              </button>
            </div>
          )}

          {/* Step 2 — Dados */}
          {step === 2 && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-bold text-xl text-gray-800 mb-4">Seus dados</h2>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome do negócio</label>
                <div className="relative">
                  <Building2 size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={formData.business_name}
                    onChange={(e) => updateField("business_name", e.target.value)}
                    required
                    placeholder="Restaurante Sabor da Terra"
                    className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-green"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">CNPJ / CPF</label>
                  <div className="relative">
                    <FileText size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      value={formData.document_number}
                      onChange={(e) => updateField("document_number", e.target.value)}
                      required
                      placeholder="00.000.000/0001-00"
                      className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-green"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp</label>
                  <div className="relative">
                    <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                      required
                      placeholder="(11) 99999-0000"
                      className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-green"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Cidade</label>
                <div className="relative">
                  <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <select
                    value={formData.city}
                    onChange={(e) => updateField("city", e.target.value)}
                    required
                    className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-green bg-white"
                  >
                    <option value="">Selecione sua cidade</option>
                    {CITIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Bairro</label>
                <input
                  type="text"
                  value={formData.neighborhood}
                  onChange={(e) => updateField("neighborhood", e.target.value)}
                  required
                  placeholder="Nome do bairro"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-green"
                />
              </div>

              <div className="border-t border-gray-100 pt-4">
                <div className="mb-3">
                  <label className="block text-sm font-medium text-gray-700 mb-1">E-mail</label>
                  <div className="relative">
                    <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      required
                      placeholder="seu@email.com"
                      className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-green"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Senha</label>
                  <div className="relative">
                    <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) => updateField("password", e.target.value)}
                      required
                      minLength={6}
                      placeholder="Mínimo 6 caracteres"
                      className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-green"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex-1 border border-gray-200 text-gray-600 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-colors text-sm"
                >
                  Voltar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-brand-green text-white py-3 rounded-xl font-semibold hover:bg-brand-green-dark transition-colors disabled:opacity-50 flex items-center justify-center gap-2 text-sm"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Leaf size={16} />
                  )}
                  {loading ? "Criando..." : "Criar conta"}
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 pt-6 border-t border-gray-100 text-center">
            <p className="text-sm text-gray-500">
              Já tem conta?{" "}
              <Link href="/login" className="text-brand-green font-semibold hover:underline">
                Fazer login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
