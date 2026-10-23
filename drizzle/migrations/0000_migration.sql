CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  account_type text NOT NULL DEFAULT 'proprietario' CHECK (account_type IN ('proprietario','construtora')),
  company_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own profile read" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "own profile insert" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "own profile update" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);

CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone, account_type, company_name)
  VALUES (NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name',''),
    COALESCE(NEW.raw_user_meta_data->>'phone',''),
    CASE WHEN NEW.raw_user_meta_data->>'account_type' = 'construtora' THEN 'construtora' ELSE 'proprietario' END,
    NEW.raw_user_meta_data->>'company_name');
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE public.listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid,
  kind text NOT NULL CHECK (kind IN ('imovel','empreendimento')),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  neighborhood text NOT NULL,
  address text NOT NULL DEFAULT '',
  deal text NOT NULL DEFAULT 'venda' CHECK (deal IN ('venda','aluguel')),
  property_type text NOT NULL DEFAULT 'Apartamento',
  price numeric NOT NULL,
  bedrooms int NOT NULL DEFAULT 0,
  bathrooms int NOT NULL DEFAULT 0,
  area numeric,
  status text CHECK (status IN ('na_planta','em_obras','pronto')),
  photos text[] NOT NULL DEFAULT '{}',
  floor_plans text[] NOT NULL DEFAULT '{}',
  advertiser_name text NOT NULL DEFAULT '',
  whatsapp text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.listings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.listings TO authenticated;
GRANT ALL ON public.listings TO service_role;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read" ON public.listings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "owner insert" ON public.listings FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "owner update" ON public.listings FOR UPDATE TO authenticated USING (auth.uid() = owner_id);
CREATE POLICY "owner delete" ON public.listings FOR DELETE TO authenticated USING (auth.uid() = owner_id);

INSERT INTO public.listings (kind,title,description,neighborhood,address,deal,property_type,price,bedrooms,bathrooms,area,status,photos,floor_plans,advertiser_name,whatsapp) VALUES
('empreendimento','Residencial Mangueiras','Torre única com lazer completo, varandas gourmet e vista para a Praça da República.','Nazaré','Av. Nazaré, 1200','venda','Apartamento',780000,3,3,112,'na_planta','{seed:3,seed:1,seed:2}','{seed:plan}','Construtora Amazônia','5591988880001'),
('empreendimento','Edifício Batista Garden','Apartamentos de 2 e 3 quartos ao lado da Praça Batista Campos.','Batista Campos','Tv. Padre Eutíquio, 980','venda','Apartamento',620000,2,2,78,'em_obras','{seed:3,seed:2,seed:1}','{seed:plan}','Incorporadora Guajará','5591988880002'),
('empreendimento','Umarizal Prime','Alto padrão com 4 suítes, a poucos metros da Doca.','Umarizal','Rua Domingos Marreiros, 450','venda','Apartamento',1450000,4,5,186,'pronto','{seed:3,seed:1,seed:2}','{seed:plan}','Construtora Amazônia','5591988880001'),
('empreendimento','Marco Parque Clube','Condomínio clube com 3 torres e mais de 20 itens de lazer.','Marco','Av. Almirante Barroso, 3100','venda','Apartamento',390000,2,1,58,'em_obras','{seed:3,seed:2,seed:1}','{seed:plan}','Incorporadora Guajará','5591988880002'),
('empreendimento','Pedreira Vida','Primeiro imóvel com lazer e segurança, perto da Av. Pedro Miranda.','Pedreira','Av. Pedro Miranda, 1500','venda','Apartamento',299000,2,1,52,'na_planta','{seed:3,seed:1,seed:2}','{seed:plan}','Construtora Ver-o-Rio','5591988880003'),
('empreendimento','Doca Lounge Residence','Studios e 1 quarto ideais para investimento perto da Doca.','Umarizal','Av. Visconde de Souza Franco, 700','venda','Studio',410000,1,1,38,'na_planta','{seed:3,seed:2,seed:1}','{seed:plan}','Construtora Ver-o-Rio','5591988880003'),
('imovel','Apartamento 3 quartos com varanda','Nascente, 2 vagas, andar alto, condomínio com piscina.','Nazaré','Rua Ó de Almeida, 300','venda','Apartamento',690000,3,2,105,NULL,'{seed:1,seed:2}','{}','Carlos Monteiro','5591999990001'),
('imovel','Apartamento mobiliado perto da Basílica','Pronto para morar, mobiliado, 1 vaga.','Nazaré','Av. Generalíssimo Deodoro, 520','aluguel','Apartamento',3200,2,2,70,NULL,'{seed:2,seed:1}','{}','Ana Paula Souza','5591999990002'),
('imovel','Kitnet para estudante','Ideal para estudantes, próximo a faculdades.','Nazaré','Tv. 14 de Março, 1100','aluguel','Kitnet',1200,1,1,28,NULL,'{seed:2}','{}','Rui Barata','5591999990003'),
('imovel','Casa reformada com quintal','Casa térrea com quintal amplo e área gourmet.','Batista Campos','Rua dos Mundurucus, 2100','venda','Casa',850000,4,3,220,NULL,'{seed:4,seed:2}','{}','Helena Pinto','5591999990004'),
('imovel','Apartamento de frente para a praça','Vista definitiva para a Praça Batista Campos.','Batista Campos','Tv. Padre Eutíquio, 1500','venda','Apartamento',540000,2,2,80,NULL,'{seed:1,seed:2}','{}','Marcos Lobato','5591999990005'),
('imovel','Apartamento 2 quartos para alugar','Condomínio com portaria 24h, 1 vaga.','Batista Campos','Rua dos Tamoios, 800','aluguel','Apartamento',2500,2,1,65,NULL,'{seed:2,seed:1}','{}','Júlia Farias','5591999990006'),
('imovel','Sala comercial','Sala com recepção e banheiro, prédio comercial.','Batista Campos','Av. Serzedelo Corrêa, 400','aluguel','Comercial',1800,0,1,35,NULL,'{seed:1}','{}','Pedro Tavares','5591999990007'),
('imovel','Cobertura duplex no Umarizal','Cobertura com piscina privativa e 3 vagas.','Umarizal','Rua Boaventura da Silva, 1300','venda','Cobertura',1980000,4,5,290,NULL,'{seed:1,seed:2}','{}','Fernanda Leão','5591999990008'),
('imovel','Apartamento alto padrão para alugar','Suítes, varanda gourmet, perto da Doca.','Umarizal','Av. Visconde de Souza Franco, 1100','aluguel','Apartamento',6500,3,4,140,NULL,'{seed:2,seed:1}','{}','Roberto Dias','5591999990009'),
('imovel','Studio moderno','Studio decorado com lazer no rooftop.','Umarizal','Rua Antônio Barreto, 900','aluguel','Studio',2700,1,1,36,NULL,'{seed:2}','{}','Lívia Cardoso','5591999990010'),
('imovel','Apartamento 2 quartos reformado','Cozinha planejada, 1 vaga, perto de tudo.','Umarizal','Tv. Quintino Bocaiúva, 600','venda','Apartamento',480000,2,2,75,NULL,'{seed:1,seed:2}','{}','Bruno Rocha','5591999990011'),
('imovel','Casa em vila fechada','Vila segura com 3 quartos e garagem.','Marco','Tv. Mauriti, 2500','venda','Casa',420000,3,2,130,NULL,'{seed:4}','{}','Sandra Melo','5591999990012'),
('imovel','Apartamento perto da Almirante Barroso','2 quartos, varanda, condomínio com lazer.','Marco','Av. Almirante Barroso, 2000','aluguel','Apartamento',1900,2,1,60,NULL,'{seed:2,seed:1}','{}','Thiago Nunes','5591999990013'),
('imovel','Casa ampla com 4 quartos','Terreno grande, ideal para família.','Marco','Tv. Humaitá, 1800','venda','Casa',560000,4,3,250,NULL,'{seed:4,seed:2}','{}','Cláudia Ramos','5591999990014'),
('imovel','Kitnet no Marco','Kitnet com entrada independente.','Marco','Pass. São Pedro, 45','aluguel','Kitnet',900,1,1,25,NULL,'{seed:2}','{}','José Batista','5591999990015'),
('imovel','Apartamento 3 quartos com suíte','Condomínio clube, 2 vagas.','Marco','Av. Duque de Caxias, 1500','venda','Apartamento',450000,3,2,90,NULL,'{seed:1,seed:2}','{}','Renata Oliveira','5591999990016'),
('imovel','Casa térrea na Pedreira','Casa com 2 quartos e área de serviço.','Pedreira','Tv. Lomas Valentinas, 1700','venda','Casa',280000,2,1,110,NULL,'{seed:4}','{}','Antônio Lima','5591999990017'),
('imovel','Casa para alugar na Pedreira','3 quartos, garagem para 2 carros.','Pedreira','Tv. Vileta, 2200','aluguel','Casa',2200,3,2,150,NULL,'{seed:4,seed:2}','{}','Mariana Costa','5591999990018'),
('imovel','Apartamento 2 quartos','Prédio pequeno, sem condomínio alto.','Pedreira','Av. Pedro Miranda, 900','aluguel','Apartamento',1500,2,1,55,NULL,'{seed:2,seed:1}','{}','Gustavo Reis','5591999990019'),
('imovel','Sobrado com ponto comercial','Térreo comercial e residência no piso superior.','Pedreira','Av. Marquês de Herval, 1200','venda','Casa',390000,3,2,180,NULL,'{seed:4}','{}','Lúcia Ferreira','5591999990020'),
('imovel','Apartamento compacto','1 quarto, ideal para solteiros ou casais.','Nazaré','Tv. Quintino Bocaiúva, 1400','aluguel','Apartamento',1800,1,1,42,NULL,'{seed:2}','{}','Daniel Matos','5591999990021'),
('imovel','Casa de esquina','Casa de esquina com 3 quartos e jardim.','Batista Campos','Rua Arcipreste Manoel Teodoro, 600','aluguel','Casa',4200,3,3,200,NULL,'{seed:4,seed:2}','{}','Patrícia Alves','5591999990022'),
('imovel','Apartamento vista baía','Vista para a Baía do Guajará, 3 suítes.','Umarizal','Rua Dom Romualdo de Seixas, 1600','venda','Apartamento',1150000,3,4,150,NULL,'{seed:1,seed:2}','{}','Eduardo Sales','5591999990023'),
('imovel','Apartamento térreo com área privativa','Área externa privativa, aceita pet.','Marco','Tv. Enéas Pinheiro, 2600','venda','Apartamento',350000,2,1,68,NULL,'{seed:2,seed:1}','{}','Vanessa Moraes','5591999990024');