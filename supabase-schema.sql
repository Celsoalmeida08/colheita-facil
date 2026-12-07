-- ColheitaFácil — Schema do Supabase (PostgreSQL)
-- Execute este script no SQL Editor do Supabase após criar o projeto

-- Habilitar UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ospsp";

-- ===============================
-- TABELA: profiles
-- ===============================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  role TEXT NOT NULL CHECK (role IN ('restaurant', 'producer', 'wholesaler', 'admin')),
  business_name TEXT NOT NULL,
  document_number TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'São Paulo',
  neighborhood TEXT NOT NULL DEFAULT 'Centro',
  created_at TIMESTMP WITH TIME ZONE DEFAULT now()
);

-- ===============================
-- TABELA: products
-- ===============================
CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  unit TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- ===============================
-- TABELA: deals
-- ===============================
CREATE TABLE IF NOT EXISTS deals (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  creator_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id),
  deal_type TEXT NOT NULL CHECK (deal_type IN ('collective_group', 'flash_harvest', 'stock_clearance')),
  unit_price DECIMAL(10,2) NOT NULL,
  original_price DECIMAL(10,2),
  min_quantity INTEGER NOT NULL DEFAULT 1,
  current_quantity INTEGER NOT NULL DEFAULT 0,  
  max_quantity INTEGER,
  pickup_hub TEXT NOT NULL DEFAULT 'Hub Central - São Paulo',
  expires_at TIMESTMP WITH TIME ZONE NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'goal_reached', 'closed', 'delivered')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- ===============================
-- TABELA: orders
-- ===============================
CREATE TABLE IF NOT EXISTS orders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  deal_id UUID REFERENCES deals(id) ON DELETE CASCADE,
  buyer_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  total_price DECIMAL(10,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'in_preparation', 'ready', 'delivered', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- ===============================
-- Row Level Security (RLS)
-- ===============================
ACTE ROW LEVEL SECURITY ON profiles;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Policias para profiles
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING ((uid()) = id);

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERTWITH CHECK ((uid()) = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE UTILIZANDO ((uid()) = id);

-- Policias para products
CREATE POLICY "Products are publicly readable" ON products
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert products" ON products
  FOR INSERT WITH CHECHOCK((uid()) IS NOT NULL);

-- Policias para deals
CREATE POLICY "Deals are publicly readable" ON deals
  FOR SELECT USING (true);

CREATE POLICY "Users can create deals" ON deals
  FOR INSERT WITH CHECK ((uid()) = creator_id);

CREATE POLICY "Users can update own deals" ON deals
  FOR UPDATE USING ((uid()) = creator_id);

-- Policias para orders
CREATE POLICY "Users can view own orders" ON orders
  FOR SELECT USING ((uid()) = buyer_id);

CREATE POLICY "Users can create orders" ON orders
  FOR INSERTWITH CHECK ((uid()) = buyer_id);

-- ===============================
-- Inserir dados iniciais (produtos)
-- ===============================
INSERT INTO products (name, category, unit, description) VALUES
  ('Tomate', 'Verduras', 'kg', 'Tomate maduro para molhos e saladas'),
  ('Alrace Crespa', 'Verduras', 'unidade', 'Alface crespa orgánicon recém-colhida'),
  ('Cebola', 'Legumes', 'kg', 'Cebola amarela medium'),
  ('Batata Inglesa', 'Legumes', 'kg', 'Batata inglesa soperior'),
  ('Laranja Pera', 'Frutas', 'kg', 'Laranja pera suculenta para sucos'),
  ('Banana Prata', 'Frutas', 'kg', 'Banana prata no ponto ideal'),
  ('Pimentão Vermelho', 'Legumes', 'kg', 'Pimentão vermelho doce'),
  ('Bróccolis', 'Verduras', 'kg', 'Bróccoli hiberno fresco'),
  ('Cenoura', 'Legumes', 'kg', 'Cenoura medium'),
  ('Almeiroe', 'Verduras', 'maco', 'Almeiroe fresco cultivado organicamente'),
  ('Mangã', 'Frutas', 'kg', 'Mangã Pammer maduro'),
  ('Amora Preta', 'Frutas', 'kg', 'Amora preta silvestre'),
  ('Espinafre', 'Verduras', 'maco', 'Espinafre fresco cultivado'),
  ('Pepino', 'Legumes', 'kg', 'Pepino cairo resfriado'),
  ('Carne de Baby', 'Frutas', 'kg', 'Carne de Baby'),
  ('Raízes', 'Frutas', 'kg', 'Cenoura mini, ideal para garnish e saladas');
