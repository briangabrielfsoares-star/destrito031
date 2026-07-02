# Distrito 031 — MVP visual estilo Look Verde

Versão refeita para ficar no estilo do mockup verde original:

- Visual preto, cards escuros e detalhes por cor do look.
- Seções em tela cheia, sem efeito de tela curva exagerado.
- Scroll com efeito: o look fora do foco diminui/some e o look central ganha destaque.
- Hotspots clicáveis nas peças.
- Cards de produto com preço e botão Comprar.
- Bloco inferior “Monte esse look”, igual à referência do look verde.
- Comprar item separado ou look completo.
- Carrinho lateral.
- Checkout demo.
- Painel ADM para editar look, cor, produto e posição dos hotspots.
- Central de atendimento com mensagens salvas no ADM.
- Campo preparado para modelo 3D/GLB no produto.

## Como abrir

1. Extraia o ZIP.
2. Abra `index.html` no navegador.

Se quiser rodar melhor:

```bash
python -m http.server 8000
```

Depois abra `http://localhost:8000`.

## Importante

O checkout é demo. Ele salva pedidos no painel ADM, mas não cobra Pix/cartão real.
Para produção precisa conectar backend, banco de dados, autenticação de ADM e gateway como Mercado Pago ou Pagar.me.
