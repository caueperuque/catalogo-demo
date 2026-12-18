-- Catálogo multi-loja. Pode rodar mais de uma vez: só cria o que falta.
create table if not exists lojas (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  nome text not null,
  ramo text not null default '',
  titulo text not null default '',
  subtitulo text not null default '',
  cidade text not null default '',
  whatsapp text not null,
  instagram text,
  categorias jsonb not null default '[]',
  tamanhos jsonb not null default '[]',
  cores jsonb not null default '[]',
  senha_hash text not null,
  tentativas integer not null default 0,
  bloqueada_ate timestamptz,
  criada_em timestamptz not null default now()
);

create table if not exists pecas (
  id uuid primary key,
  loja text not null references lojas (slug) on delete cascade,
  nome text not null,
  descricao text not null default '',
  preco integer not null check (preco >= 0),
  categoria text not null,
  tamanhos jsonb not null default '[]',
  cores jsonb not null default '[]',
  foto text,
  selo text,
  esgotada boolean not null default false,
  criada_em timestamptz not null default now()
);

-- Endereço da loja física (rua, número e bairro); vazio para quem vende só pela internet.
alter table lojas add column if not exists endereco text not null default '';

create index if not exists pecas_loja_idx on pecas (loja, criada_em desc);
