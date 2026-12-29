# SNIPER X1 ELITE — Protótipo 0.1

Primeira base jogável 3D para navegador mobile.

## O que já funciona
- Cena 3D com cenário de treinamento.
- Câmera em primeira pessoa com controle por toque.
- Mira central e disparo por raycast.
- Cinco alvos, pontuação e recarga.
- Interface responsiva para celular.

## Como testar pelo iPhone
1. Envie estes arquivos para um repositório GitHub.
2. No repositório, abra **Settings → Pages**.
3. Em **Build and deployment**, selecione **Deploy from a branch**.
4. Escolha a branch `main` e a pasta `/ (root)`, depois salve.
5. Aguarde a publicação e abra o endereço do GitHub Pages no Safari.

Também pode testar em um ambiente de desenvolvimento que sirva arquivos estáticos por HTTPS.

## Estrutura
- `index.html`
- `src/style.css`
- `src/main.js`

## Observações técnicas
Esta é uma demonstração local de treinamento, não contém multiplayer, autenticação ou persistência online. Esses módulos serão adicionados em etapas posteriores.
O projeto usa Three.js via CDN, então precisa de conexão com a internet para carregar a biblioteca.
