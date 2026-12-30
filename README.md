# Sistema Web de Personalização e Pré-atendimento

## 📌 Sobre o projeto

Sistema web desenvolvido para empresas especializadas na personalização de canecas, garrafas, camisetas e impressões 3D.

A proposta consiste em combinar uma landing page comercial com um configurador interativo de produtos, utilizando um funil de pré-atendimento para auxiliar o cliente na definição do seu pedido antes de iniciar o atendimento pelo WhatsApp.

**Status** — Protótipo local funcional. O roteiro abaixo registra o planejamento original. A galeria usa ilustrações de demonstração. Produtos, materiais, valores e opções precisam de validação comercial.

[Loja](preview/loja.png) · [Celular](preview/celular.png) · [Funil](preview/funil.png) · [Painel](preview/painel.png)

## 🎯 Objetivos

- Reduzir o tempo gasto no atendimento inicial.
- Auxiliar clientes que ainda não possuem uma ideia definida.
- Automatizar a coleta de informações necessárias para o orçamento.
- Qualificar potenciais clientes antes do contato comercial.
- Organizar as solicitações de produtos personalizados.
- Melhorar a experiência do cliente e aumentar as oportunidades de conversão.

## 💡 Problema e solução

Clientes de produtos personalizados frequentemente chegam ao WhatsApp sem saber qual produto, modelo, arte ou quantidade desejam. Isso exige diversas mensagens e consome tempo da equipe comercial.

O sistema propõe um atendimento guiado por perguntas condicionais, referências visuais e sugestões de produtos. Ao concluir o processo, o cliente recebe um resumo das escolhas e é direcionado ao WhatsApp da empresa com uma mensagem preenchida automaticamente.

O orçamento definitivo, a aprovação da arte, a viabilidade de produção e o fechamento da venda permanecem sob responsabilidade da empresa.

## 🔄 Fluxo de atendimento

```mermaid
flowchart TD
    A[Landing page] --> B[Escolha do produto]
    B --> C[Finalidade da personalização]
    C --> D[Modelo e características]
    D --> E{Cliente possui uma ideia definida?}
    E -->|Sim| F[Descrição da arte e referências]
    E -->|Não| G[Sugestões de modelos e estilos]
    G --> F
    F --> H[Quantidade, orçamento e prazo]
    H --> I[Revisão do pedido]
    I --> J[Redirecionamento para WhatsApp]
    J --> K[Atendimento e fechamento comercial]
```

### Etapas do funil

1. **Escolha do produto:** seleção entre canecas, garrafas, camisetas e impressões 3D.
2. **Finalidade:** presente, uso pessoal, evento, brinde empresarial ou revenda.
3. **Modelo:** seleção de características específicas do produto.
4. **Personalização:** escolha de cores, textos, estilos, artes e referências.
5. **Detalhes comerciais:** quantidade, faixa de orçamento e prazo desejado.
6. **Revisão:** conferência e possibilidade de alteração das respostas.
7. **WhatsApp:** envio voluntário do resumo pelo cliente após abrir a conversa.

## 🧩 Funil dinâmico

As perguntas serão exibidas conforme o produto e as respostas anteriores, utilizando lógica condicional.

| Produto | Informações coletadas |
| --- | --- |
| Canecas | Modelo, capacidade, cor, texto e estampa |
| Garrafas | Modelo, capacidade, material, cor e gravação |
| Camisetas | Tecido, tamanho, cor, quantidade e posição da estampa |
| Impressões 3D | Finalidade, dimensões, material, cor e referência ou arquivo 3D |

Clientes indecisos poderão selecionar opções como “Preciso de sugestões” e receber referências cadastradas pela empresa, filtradas por ocasião, estilo e orçamento. As sugestões não representam garantia de preço ou disponibilidade.

## 🚀 Funcionalidades previstas

### Área do cliente

- Landing page responsiva.
- Catálogo de produtos organizado por categorias.
- Galeria de referências e trabalhos realizados.
- Funil interativo com barra de progresso.
- Perguntas condicionais por produto.
- Sugestões de personalização para clientes indecisos.
- Navegação entre etapas sem perder respostas.
- Validação de campos e revisão do pedido.
- Geração de resumo personalizado.
- Integração com WhatsApp e Instagram.
- Até três imagens de referência por pedido, com prévia e remoção antes da confirmação.

### Área administrativa

- Autenticação de administradores.
- CRUD de categorias, produtos e modelos.
- Gerenciamento de opções de personalização e imagens.
- Cadastro de preços indicativos e sugestões.
- Configuração de perguntas e alternativas do funil.
- Consulta de solicitações registradas e indicadores de utilização.
- Configuração do número comercial do WhatsApp.

## 🛠️ Tecnologias

| Tecnologia | Aplicação |
| --- | --- |
| HTML5 | Estrutura semântica das páginas |
| CSS3 | Estilização, responsividade e animações |
| JavaScript (ES6+) | Interatividade, lógica condicional e validação |
| Node.js | Ambiente de execução do backend |
| Express.js | API REST e rotas administrativas |
| PostgreSQL | Banco de dados relacional |
| node-postgres (pg) | Comunicação entre Node.js e PostgreSQL |
| JWT | Autenticação da área administrativa |
| bcrypt | Hash de senhas |
| dotenv | Configuração de variáveis de ambiente |
| Cloudinary | Armazenamento de imagens, quando necessário |
| WhatsApp Click to Chat | Redirecionamento com mensagem preenchida |
| Git e GitHub | Versionamento e gerenciamento do código |
| VS Code | Ambiente de desenvolvimento |
| Postman | Testes dos endpoints da API |
| npm | Gerenciamento de dependências |

A primeira versão pode funcionar apenas com HTML, CSS e JavaScript. O backend e o banco de dados serão incorporados para permitir gerenciamento dinâmico e persistência das solicitações.

## 🏗️ Arquitetura

```mermaid
flowchart LR
    C[Cliente] --> F[Frontend HTML CSS JS]
    F --> B[API REST Node.js Express]
    B --> D[(PostgreSQL)]
    B --> I[Armazenamento de imagens]
    A[Painel administrativo] --> B
    F --> W[WhatsApp]
```

O frontend será responsável pela interface e pelo funil. O backend centralizará as regras de negócio, autenticação e gerenciamento dos dados. O PostgreSQL armazenará os registros necessários à operação.

## 📁 Estrutura proposta do projeto

```text
personalizacao-web/
├── frontend/
│   ├── index.html
│   ├── personalizar.html
│   ├── admin.html
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── catalogo.js
│   │   ├── funil.js
│   │   ├── whatsapp.js
│   │   └── admin.js
│   └── assets/
│       └── images/
├── backend/
│   ├── server.js
│   ├── db.js
│   ├── routes/
│   ├── controllers/
│   ├── services/
│   ├── middlewares/
│   ├── package.json
│   └── .env.example
├── database/
│   ├── schema.sql
│   └── seed.sql
├── .gitignore
└── README.md
```

## 🗄️ Modelagem inicial do banco de dados

| Tabela | Finalidade |
| --- | --- |
| categorias | Categorias de produtos |
| produtos | Produtos disponíveis |
| modelos | Variações e modelos dos produtos |
| perguntas | Perguntas e regras do funil |
| alternativas | Respostas possíveis e sugestões |
| solicitacoes | Solicitações de orçamento registradas |
| respostas | Escolhas associadas a cada solicitação |
| administradores | Usuários autorizados do painel |

A modelagem definitiva deverá ser ajustada às regras comerciais da empresa.

## 🔌 Endpoints previstos

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/api/categorias` | Listar categorias |
| GET | `/api/produtos` | Listar produtos |
| GET | `/api/produtos/:id` | Consultar produto |
| GET | `/api/produtos/:id/perguntas` | Consultar perguntas do funil |
| POST | `/api/solicitacoes` | Registrar solicitação |
| POST | `/api/admin/login` | Autenticar administrador |
| GET | `/api/admin/solicitacoes` | Consultar solicitações |
| POST | `/api/admin/produtos` | Cadastrar produto |
| PUT | `/api/admin/produtos/:id` | Atualizar produto |
| DELETE | `/api/admin/produtos/:id` | Remover ou desativar produto |

As rotas administrativas deverão exigir autenticação e autorização.

## 📱 Integração com WhatsApp

A integração inicial utilizará o recurso Click to Chat, sem necessidade de contratar a API oficial do WhatsApp Business para esse redirecionamento.

```javascript
const numero = '55DDDNUMERO'; // Substituir pelo número comercial, apenas dígitos
const mensagem = `Olá! Gostaria de solicitar um orçamento.
Produto: Caneca
Modelo: Cerâmica branca
Finalidade: Presente de aniversário
Personalização: Foto e nome
Quantidade: 2
Orçamento: Até R$ 100
Prazo: A combinar`;

const url = `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
window.location.href = url;
```

O cliente deverá confirmar o envio no WhatsApp. O link não envia mensagens automaticamente nem anexa arquivos. O painel mostra os anexos do pedido. O resumo enviado ao WhatsApp informa a quantidade de imagens.

## 🔒 Segurança e privacidade

- Validação de dados no frontend e no backend.
- Consultas SQL parametrizadas.
- Hash de senhas e proteção das rotas administrativas.
- Variáveis de ambiente fora do repositório.
- HTTPS em produção e configuração restritiva de CORS.
- Coleta mínima de dados pessoais, aviso de privacidade e definição de retenção conforme a LGPD.
- Validação de tipo e tamanho de arquivos, antes da gravação de imagens.
- Não armazenar dados de pagamento na versão inicial.

## 📊 Indicadores de desempenho

- Taxa de conclusão do funil.
- Taxa de abandono por etapa.
- Produtos mais selecionados.
- Cliques no botão de WhatsApp.
- Tempo médio de preenchimento.
- Tempo médio de atendimento comercial antes e depois da implantação.
- Conversão de solicitações em vendas, mediante registro do resultado comercial.

Um clique no WhatsApp não comprova o envio da mensagem nem a realização de uma venda.

## 📅 Roadmap

### Fase 1 — MVP

- [ ] Levantar produtos e regras comerciais com a empresa.
- [ ] Criar landing page responsiva.
- [ ] Desenvolver catálogo inicial.
- [ ] Implementar funil condicional em JavaScript.
- [ ] Criar sugestões visuais e resumo do pedido.
- [ ] Integrar redirecionamento para WhatsApp.
- [ ] Testar em computadores e celulares.

### Fase 2 — Backend e administração

- [ ] Criar API REST com Node.js e Express.
- [ ] Implementar banco PostgreSQL.
- [ ] Desenvolver autenticação administrativa.
- [ ] Implementar CRUD de produtos, modelos e perguntas.
- [ ] Registrar solicitações e indicadores.
- [ ] Implementar gerenciamento de imagens.
- [ ] Realizar testes de segurança e integração.

### Fase 3 — Evoluções

- [ ] Assistente de personalização com inteligência artificial.
- [ ] Sugestões de produtos e artes baseadas na descrição do cliente.
- [ ] Geração de prévias conceituais de personalização.
- [ ] Upload de arquivos 3D.
- [ ] Orçamentos estimados conforme regras comerciais.
- [ ] Avaliar evolução para e-commerce ou SaaS multiempresa.

A integração com IA é opcional e dependerá de avaliação de custos, privacidade e viabilidade. Prévias geradas não substituem a aprovação técnica da arte.

## Execução local com Docker

Use Docker Engine com Compose v2.20.2 ou mais recente e OpenSSL. No terminal, na raiz do projeto, faça a primeira configuração e inicie os serviços.

```bash
sh docker/configurar.sh
docker compose up -d --build --wait
```

Abra [a loja](http://127.0.0.1:3001) ou [o painel](http://127.0.0.1:3001/admin.html). O serviço `app` usa Node.js 24 e serve a interface e a API. O serviço `db` usa PostgreSQL 16 na rede interna. A loja local dispensa o login Google e só está publicada no endereço de loopback. Mantenha essa configuração para desenvolvimento local.

O script cria um `.env` privado na raiz com chaves aleatórias e a porta local. Guarde esse arquivo enquanto usar o volume. O Compose não usa o `backend/.env` nem conecta ao Neon. Para trocar a porta, altere `NUVIZION_PORT` no arquivo da raiz e execute `docker compose up -d`.

O volume `nuvizion_dados` guarda pedidos, anexos e contas mesmo após parar ou recriar os contêineres. Na primeira inicialização, o PostgreSQL executa `database/install.sql` e carrega o catálogo de exemplo. As contas do ambiente online ficam separadas. Para criar um administrador local, use Bash e substitua o e-mail abaixo.

```bash
read -rs -p "Senha do painel (mínimo de 12 caracteres): " senha
printf '%s' "$senha" | docker compose exec -T app node admin.js admin@example.com
unset senha
```

| Tarefa | Comando |
| --- | --- |
| Iniciar novamente | `docker compose up -d --wait` |
| Atualizar após editar o código | `docker compose up -d --build --wait` |
| Verificar serviços | `docker compose ps` |
| Acompanhar logs | `docker compose logs -f app` |
| Rodar testes | `docker compose exec app npm test` |
| Parar e preservar os dados | `docker compose down` |

Evite `docker compose down -v` se precisar dos dados locais. A opção `-v` apaga o volume do banco.

## Execução local sem Docker

Para o banco já migrado, execute `cd backend && npm run dev` na raiz do projeto. Abra http://127.0.0.1:3000 e /admin.html para o painel. A verificação de saúde está em /api/health. O Express serve as duas interfaces.

Para uma instalação nova em banco vazio, execute a partir da raiz, ajustando o usuário do PostgreSQL.

```bash
createdb nuvizion
psql -X -d nuvizion -f database/install.sql
cd backend
npm ci
cp .env.example .env
```

Preencha as credenciais no arquivo local e use um JWT_SECRET aleatório longo. Para gerar um valor, use `openssl rand -hex 48`. Para criar um administrador no Bash, substitua o e-mail e escolha uma senha de pelo menos 12 caracteres.

```bash
read -rs -p "Senha do painel: " senha
printf '%s' "$senha" | npm run admin -- admin@example.com
unset senha
npm test
npm start
```

Em Contatos, configure WhatsApp com país e DDD, apenas dígitos, e Instagram sem @. O envio é manual. Use URLs HTTPS para imagens. Para condições, cadastre uma pergunta de escolha, suas alternativas e uma pergunta posterior associada à alternativa. Para retirar itens do catálogo, desmarque Ativo.

Antes de publicar, revise HTTPS, permissões, limites contra abuso, informações de privacidade e política de retenção. No protótipo, pedidos e eventos ficam no banco até exclusão manual. As etapas registram sessões únicas por abertura do funil. O tempo médio vai da abertura à confirmação. Cliques não confirmam envio. IA, envio de arquivos 3D, preços automáticos e vendas online continuam no roteiro futuro.

## 📈 Resultados esperados

Espera-se que o cliente chegue ao atendimento comercial com informações mais completas, reduzindo perguntas repetitivas e permitindo que a empresa concentre seu tempo na validação da personalização, elaboração do orçamento e fechamento da venda.

## 👨‍💻 Desenvolvedor

João Gabriel Ferreira Silva

## 📄 Licença

A definir conforme o acordo comercial e a titularidade do código. Nenhuma licença de código aberto foi atribuída nesta etapa.

## Demonstração privada no Render

Use um banco Neon separado e vazio com dados de exemplo. Execute
`psql -X -f database/install.sql` com as variáveis PGHOST, PGDATABASE,
PGUSER, PGSSLMODE=verify-full e a senha do banco de demonstração.
Não importe backups de clientes. Use a URL do Neon com SSL em DATABASE_URL.

No Render, use o Blueprint render.yaml a partir da raiz. Configure
VIEWER_EMAILS com os dois Gmail separados por vírgula. Para obter o endereço
inicial sem liberar acesso, use temporariamente o valor pendente em
GOOGLE_CLIENT_ID. O servidor responderá 503 até a configuração estar completa.
Mantenha a checagem padrão TCP. O Blueprint gera duas chaves distintas.

No Google Cloud, crie um cliente OAuth do tipo aplicativo Web e cadastre a
origem HTTPS exata do Render sem caminho. Configure os dois usuários de teste
se usar o modo de teste. Substitua GOOGLE_CLIENT_ID no Render pelo ID do cliente.
Não inclua segredos ou e-mails no Git. Não publique frontend separadamente.
A sessão dura quatro horas. O painel ainda exige uma conta administrativa
separada. Para encerrar a demonstração, suspenda o serviço.


## Anexos da personalização

Na etapa de arte, o cliente pode selecionar até três imagens estáticas JPG, PNG ou WebP, de até 5 MiB e 25 megapixels cada. Basta uma imagem ou uma descrição. Ao confirmar, o servidor grava imagens e pedido juntos. Os originais preservam metadados, inclusive localização quando presente.

O servidor executa a migração idempotente `database/migrations/003_anexos.sql` na inicialização. O banco precisa ter a estrutura inicial instalada e permitir a criação da tabela e do índice. No painel, abra **Solicitações** para visualizar as miniaturas e baixar os originais. A exclusão do registro do pedido no banco remove os anexos. Monitore a cota do PostgreSQL, pois cada pedido pode adicionar até 15 MiB mais as miniaturas.
