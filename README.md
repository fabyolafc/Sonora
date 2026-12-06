<div align="center">
  <img src="public/logo192.png" alt="Logo do Sonora" width="96" />

  <h1>Sonora</h1>

  <p>App de música feito com React: busque artistas, ouça prévias de 30 segundos, curta músicas e monte suas playlists. Funciona no computador e no celular.</p>

  <p>
    <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white" alt="React 18" />
    <img src="https://img.shields.io/badge/React_Router-6-CA4245?logo=reactrouter&logoColor=white" alt="React Router 6" />
    <img src="https://img.shields.io/badge/CSS-responsivo-1572B6?logo=css3&logoColor=white" alt="CSS responsivo" />
    <img src="https://img.shields.io/badge/API-iTunes_Search-000000?logo=apple&logoColor=white" alt="iTunes Search API" />
  </p>
</div>

---

## Sumário

- [Sobre o projeto](#sobre-o-projeto)
- [Telas](#telas)
- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Como rodar](#como-rodar)
- [De onde vêm os dados](#de-onde-vêm-os-dados)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Decisões técnicas](#decisões-técnicas)
- [Login com conta Spotify (opcional)](#login-com-conta-spotify-opcional)
- [Scripts](#scripts)
- [Publicação](#publicação)
- [Próximos passos](#próximos-passos)
- [Autora](#autora)

## Sobre o projeto

O Sonora começou como um projeto estático da **Imersão Front-end da Alura** e virou um app completo. Ele ganhou:

- **dados reais**, buscados na hora em uma API pública de música;
- **player** com fila de reprodução;
- **biblioteca pessoal**, com curtidas e playlists que ficam salvas no navegador;
- **layout responsivo**, pensado também para o celular.

Não precisa de cadastro nem de backend: basta abrir e usar.

## Telas

### Computador

| Início | Busca | Artista |
| --- | --- | --- |
| ![Página inicial no computador](docs/screenshots/desktop-home.png) | ![Busca no computador](docs/screenshots/desktop-search.png) | ![Página de artista no computador](docs/screenshots/desktop-artist.png) |

### Celular

| Início | Busca | Artista |
| --- | --- | --- |
| <img src="docs/screenshots/mobile-home.png" alt="Página inicial no celular" width="240" /> | <img src="docs/screenshots/mobile-search.png" alt="Busca no celular" width="240" /> | <img src="docs/screenshots/mobile-artist.png" alt="Página de artista no celular" width="240" /> |

## Funcionalidades

- **Busca em tempo real:** músicas, artistas e álbuns aparecem enquanto você digita.
- **Navegar por estilos:** cards de gênero (MPB, samba, rock, funk...) que abrem uma busca daquele estilo.
- **Página de artista:** músicas populares e discografia.
- **Página de álbum:** lista de faixas com a duração total.
- **Player de prévias:**
  - tocar/pausar, próxima e anterior;
  - barra de progresso e volume (o volume fica salvo);
  - fila de reprodução: ao terminar uma música, toca a próxima da lista;
  - quando uma música não tem prévia, avisa e pula para a seguinte.
- **Músicas curtidas:** um toque no coração e a música vai para a sua lista.
- **Playlists:** criar, renomear, excluir, adicionar e remover músicas.
- **Saudação pelo horário:** "Bom dia", "Boa tarde" ou "Boa noite", com atualização automática.
- **Responsivo:**
  - no computador: barra lateral com a biblioteca;
  - no celular: navegação inferior, player compacto, botão de voltar e cards que rolam para o lado.
- **Acessibilidade:** botões com rótulos para leitores de tela, foco visível no teclado e menus que fecham com `Esc`.

## Tecnologias

- [React 18](https://react.dev/) com hooks e Context API
- [React Router 6](https://reactrouter.com/) para as rotas
- [Font Awesome](https://fontawesome.com/) para os ícones
- CSS puro com variáveis, Grid, Flexbox e media queries (sem framework de CSS)
- [iTunes Search API](https://performance-partners.apple.com/search-api) como fonte de dados
- `localStorage` para salvar curtidas, playlists e volume
- [Testing Library](https://testing-library.com/) + Jest para testes
- Criado com [Create React App](https://create-react-app.dev/)

## Como rodar

Pré-requisito: [Node.js](https://nodejs.org/) 18 ou mais recente.

```bash
# 1. Clone o repositório
git clone https://github.com/fabyolafc/Sonora.git
cd Sonora

# 2. Instale as dependências
npm install

# 3. Rode em modo de desenvolvimento
npm start
```

Abra http://127.0.0.1:3000 no navegador.

## De onde vêm os dados

O Sonora usa a **iTunes Search API**:

- é gratuita;
- não pede chave nem login;
- funciona direto do navegador (aceita CORS);
- traz prévias de 30 segundos das músicas.

Por isso qualquer pessoa que abrir o site consegue buscar e ouvir, sem configurar nada.

Os "Artistas populares" da página inicial vêm de `src/api-artists/artists.json`. Ao clicar em um deles, os dados completos são buscados na API.

## Estrutura de pastas

```
src/
├── api-artists/      lista de artistas em destaque da página inicial
├── assets/           logo e capas dos cards de gênero
├── componentes/      peças da interface
│   ├── Header/         busca, voltar/avançar, login
│   ├── Sidebar/        navegação e biblioteca (computador)
│   ├── MobileNav/      navegação inferior (celular)
│   ├── PlayerBar/      player de prévias
│   ├── TrackList/      lista de músicas com curtir e adicionar à playlist
│   ├── MediaCard/      cards de artista, álbum e playlist
│   ├── PageHero/       topo das páginas de artista, álbum e playlist
│   ├── GenreGrid/      cards de gênero
│   ├── PremiumBanner/  faixa de boas-vindas no rodapé
│   └── Status/         carregando, erro e títulos de seção
├── context/          estado global
│   ├── PlayerContext.js   fila, áudio, progresso e volume
│   ├── LibraryContext.js  curtidas e playlists
│   └── AuthContext.js     login opcional
├── data/             categorias de gênero
├── hooks/            useAsync (requisições com carregando/erro)
├── pages/            Início, Busca, Artista, Álbum, Biblioteca, Playlist
├── services/         comunicação com as APIs
└── utils/            formatação de duração, saudação e plural
```

## Decisões técnicas

- **Context API em vez de Redux:** são só três estados globais (player, biblioteca e login), e o Context resolve sem dependência extra.
- **Um formato único para os dados:** cada serviço converte a resposta da API para o mesmo formato de música, artista e álbum. Assim, as telas não dependem de onde os dados vieram.
- **Requisições sem corrida:** o hook `useAsync` ignora respostas antigas. Se você digitar rápido, só aparece o resultado da última busca. O player faz o mesmo ao trocar de música.
- **Busca com atraso de 400 ms:** a busca só dispara quando você para de digitar, para não fazer uma requisição a cada tecla.
- **Rolagem só no conteúdo:** a barra lateral e o player ficam fixos na tela, e só a área de conteúdo rola.
- **Testes:** um teste confere se a página inicial carrega com a navegação e os artistas em destaque.

## Login com conta Spotify (opcional)

O código já vem pronto para conectar a uma conta Spotify. Com o login, você vê seus artistas mais ouvidos e suas playlists. Ele usa o fluxo *Authorization Code com PKCE*, que dispensa backend e client secret.

Sem um Client ID configurado, o botão **Entrar** fica escondido e o Sonora usa só o iTunes.

> **Atenção:** desde fevereiro de 2026, o Spotify exige que o dono do app tenha conta **Premium**. O modo de desenvolvimento também aceita no máximo 5 usuários cadastrados.

Para ativar o login:

1. Crie um app em https://developer.spotify.com/dashboard e marque **Web API**.
2. Em **Redirect URIs**, adicione `http://127.0.0.1:3000/callback`. O Spotify não aceita `localhost`.
3. Copie `.env.example` para `.env.local` e preencha:
   ```
   REACT_APP_SPOTIFY_CLIENT_ID=seu_client_id
   ```
4. Reinicie o `npm start`.

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm start` | Servidor de desenvolvimento em http://127.0.0.1:3000 |
| `npm test` | Roda os testes |
| `npm run build` | Gera a versão de produção na pasta `build` |

## Publicação

O app é um site estático: dá para publicar em Vercel, Netlify ou GitHub Pages.

- **Rotas:** o app usa rotas como `/artist/...`, então configure a hospedagem para mandar todas as rotas para o `index.html`.
  - Na Netlify: crie o arquivo `public/_redirects` com a linha `/*  /index.html  200`.
  - Na Vercel: isso já funciona sem configuração para projetos Create React App.
- **Login (se usar):** adicione a URL publicada + `/callback` nas Redirect URIs do app no Spotify.

## Próximos passos

- [ ] Publicar o site e adicionar o link aqui
- [ ] Mais testes (player, biblioteca e busca)
- [ ] Reordenar músicas na playlist arrastando
- [ ] Histórico de músicas tocadas recentemente
- [ ] Modo aleatório e repetir no player

## Autora

Feito por **Fabyola Campos**.

[![GitHub](https://img.shields.io/badge/GitHub-fabyolafc-181717?logo=github)](https://github.com/fabyolafc)

---

Projeto de estudo, sem fins comerciais. A interface foi inspirada em apps de streaming de música. As prévias e capas pertencem aos seus detentores e são fornecidas pela iTunes Search API.
