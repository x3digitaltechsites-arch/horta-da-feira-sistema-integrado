# AMS Granjeiro Hortifruti

Loja virtual independente, preparada para hospedagem estática no Cloudflare Pages.

## Conteúdo
- Catálogo com os 20 produtos da planilha `A M DE SARGES C(1).xlsx`.
- Busca e filtros por categorias de navegação.
- Carrinho com quantidades e subtotal estimado.
- Montagem de pedido e encaminhamento para o WhatsApp comercial.
- Layout responsivo para celular e computador.

## Executar localmente
A página usa `fetch()` para carregar `products.json`, portanto precisa ser servida por um servidor HTTP local (não abrir `index.html` diretamente).

Com Node.js instalado:
```bash
npx serve .
```
Abra o endereço local informado pelo comando.

## Publicar no Cloudflare Pages
1. Envie o conteúdo desta pasta para um repositório GitHub próprio.
2. Crie um projeto Pages separado chamado `ams-granjeiro-hortifruti`.
3. Como é um site estático sem etapa de compilação, use:
   - Build command: deixar vazio
   - Build output directory: `/` (raiz do repositório)
4. Faça o deploy e teste o catálogo e o link do WhatsApp.

## Atualizar preços
Edite `products.json`, mantendo os campos `id`, `name`, `unit`, `price`, `category` e `emoji`. Os preços exibidos são os da planilha datada de 18/11/2026 e devem ser confirmados com a empresa antes de uso comercial.

## Observações importantes
- As categorias são agrupamentos de navegação criados para facilitar a busca; não são uma classificação presente na planilha.
- O carrinho fica na memória da página e não é um sistema de pedidos persistente.
- O subtotal é estimado. Disponibilidade, quantidades e valor final devem ser confirmados no atendimento.
- Não há painel administrativo ou banco de dados nesta primeira versão.
- WhatsApp: `5591982326092`.
