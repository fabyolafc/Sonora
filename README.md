# Spotifyy

Clone do Spotify feito com React, iniciado na Imersão da Alura e ampliado com dados reais, player e biblioteca.

## Funcionalidades

- **Busca em tempo real** de músicas, artistas e álbuns
- **Páginas de artista e de álbum** com músicas populares e discografia
- **Player** com prévias de 30 segundos: tocar/pausar, próxima/anterior, barra de progresso e volume
- **Biblioteca**: curtir músicas e criar, renomear e excluir playlists (salvas no navegador)
- **Login com Spotify** (opcional): mostra seus artistas mais ouvidos e suas playlists
- **Layout responsivo**: barra lateral no desktop, navegação inferior e player compacto no celular

## De onde vêm os dados

| Situação | Fonte |
| --- | --- |
| Sem login | [iTunes Search API](https://performance-partners.apple.com/search-api): gratuita, sem cadastro |
| Com login no Spotify | [Spotify Web API](https://developer.spotify.com/documentation/web-api) |
| Prévias de 30s | iTunes (o Spotify não envia mais prévias para apps novos) |

Assim o projeto funciona para qualquer visitante, mesmo sem conta.

## Como rodar

```bash
npm install
npm start
```

Abra http://127.0.0.1:3000.

## Login com Spotify (opcional)

Sem um Client ID configurado, o botão **Entrar** fica escondido e o app usa só o iTunes.

1. Crie um app em https://developer.spotify.com/dashboard (marque **Web API**).
2. Em **Redirect URIs**, adicione `http://127.0.0.1:3000/callback`.
   O Spotify não aceita `localhost`, por isso use `127.0.0.1`.
3. Copie `.env.example` para `.env.local` e preencha o Client ID:
   ```
   REACT_APP_SPOTIFY_CLIENT_ID=seu_client_id
   ```
4. Reinicie o `npm start` e clique em **Entrar**.

O login usa o fluxo *Authorization Code com PKCE*, então não precisa de backend nem de client secret.

> **Limites do modo desenvolvimento do Spotify (desde fev/2026):** o dono do app precisa ter Premium,
> e só até 5 usuários cadastrados no painel do app conseguem entrar. Alguns endpoints, como
> "top músicas do artista", não existem mais nesse modo; o projeto contorna isso com uma busca.

## Estrutura

```
src/
  services/    iTunes, Spotify e login (PKCE)
  context/     estado global: login, player e biblioteca
  pages/       Início, Busca, Artista, Álbum, Biblioteca, Playlist
  componentes/ Sidebar, Header, PlayerBar, TrackList, cards...
```

## Scripts

- `npm start`: servidor de desenvolvimento
- `npm test`: testes
- `npm run build`: build de produção na pasta `build`

Ao publicar o site, adicione também a URL de produção + `/callback` nas Redirect URIs do app no Spotify.
Em hospedagens estáticas, configure o redirecionamento de todas as rotas para `index.html`
(o app usa rotas como `/artist/...`).
