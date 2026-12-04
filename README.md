# Morar Belém

Projeto acadêmico da equipe responsável pelo desenvolvimento de uma plataforma web para divulgação e busca de imóveis para venda e aluguel em Belém do Pará.

## Funcionalidades

- Busca com filtros por bairro, venda ou aluguel, faixa de preço, quantidade mínima de quartos e categoria de anúncio.
- Páginas de imóveis com fotos, endereço, descrição, características e contato direto pelo WhatsApp.
- Empreendimentos de construtoras com status **Na planta**, **Em obras** ou **Pronto**, plantas baixas e preço **a partir de**, sem controle de disponibilidade por unidade.
- Cadastro e login de anunciantes, com perfis de proprietário ou construtora e confirmação por e-mail.
- Painel **Meus anúncios**, com criação, edição e exclusão dos anúncios do próprio usuário.
- Controle de acesso aos anúncios e armazenamento privado de fotos, exibidas por links assinados.
- Interface adaptada a computadores e celulares, com manifesto para instalação na tela inicial em navegadores compatíveis.

## Dados de demonstração

O projeto recebeu 30 anúncios de exemplo para testes e apresentação acadêmica, distribuídos por bairros como Nazaré, Batista Campos, Umarizal, Marco e Pedreira.

Esses exemplos não representam ofertas reais: títulos, preços, endereços, características, nomes de anunciantes e contatos são fictícios; as fotos de exemplo foram geradas e as plantas são ilustrativas. Os bairros são reais, mas isso não confirma a existência dos imóveis anunciados. Não utilize os contatos desses exemplos para negociações.

Antes de disponibilizar o sistema para uso público real, os anúncios de demonstração devem ser removidos ou separados e claramente identificados. Essa observação se refere aos exemplos fornecidos pelo projeto, não aos anúncios cadastrados pelos usuários.

## Acesso e instalação

O sistema é acessado pelo navegador, sem necessidade de distribuição em lojas de aplicativos. Após a publicação, o endereço público do site poderá ser compartilhado com visitantes e anunciantes.

A instalação na tela inicial depende do suporte do navegador e do dispositivo. O projeto não inclui aplicativo nativo para Android ou iOS nem garante funcionamento sem conexão com a internet.

## Limitações do escopo

- Não inclui mapa interativo, pagamentos, chat interno ou gestão de unidades individuais de empreendimentos.
- O telefone é validado quanto ao formato; não há verificação de posse do número por código SMS.
- O contato pelo WhatsApp utiliza um link de abertura de conversa, não uma integração de envio automático de mensagens.

## Tecnologias

- React 19 e TypeScript.
- TanStack Start e TanStack Router.
- TanStack Query.
- Tailwind CSS 4 e componentes baseados em Radix UI.
- Lovable Cloud para autenticação, banco de dados e armazenamento.
- Vite para desenvolvimento e compilação.
- Vitest e Testing Library para testes automatizados.

## Desenvolvimento local

Com o Bun instalado, clone este repositório e, dentro da pasta do projeto, execute:

```sh
bun install
bun run dev
```

A conexão com os serviços exige a configuração do ambiente autorizado da equipe. Não publique senhas, chaves privadas ou arquivos de ambiente no repositório.

### Testes

```sh
bun run test
```

## Autoria

Projeto desenvolvido e mantido pela equipe acadêmica responsável pelo **Morar Belém**.
