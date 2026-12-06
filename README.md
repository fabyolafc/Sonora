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

  <h3>
    <a href="https://ssonora.netlify.app/">🎧 Acesse o Sonora: ssonora.netlify.app</a>
  </h3>

  <p>
    <a href="https://ssonora.netlify.app/">
      <img src="https://img.shields.io/badge/Deploy-Netlify-00C7B7?logo=netlify&logoColor=white" alt="Deploy na Netlify" />
    </a>
  </p>
</div>

---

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

## De onde vêm os dados

O Sonora usa a **iTunes Search API**:

- é gratuita;
- não pede chave nem login;
- funciona direto do navegador (aceita CORS);
- traz prévias de 30 segundos das músicas.

Por isso qualquer pessoa que abrir o site consegue buscar e ouvir, sem configurar nada.

Os "Artistas populares" da página inicial vêm de `src/api-artists/artists.json`. Ao clicar em um deles, os dados completos são buscados na API.

Projeto de estudo, sem fins comerciais. A interface foi inspirada em apps de streaming de música. As prévias e capas pertencem aos seus detentores e são fornecidas pela iTunes Search API.
