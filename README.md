# Ouro & Imposto

Página interativa: ouro do Brasil colônia (cenários históricos) × carga tributária brasileira atual.

- GitHub (privado): https://github.com/jorgejuniordev/ouro-colonial-impostos
- Produção: https://ouro-colonial-impostos.vercel.app
- Feito por [Jorge Souza](https://www.linkedin.com/in/jorgejuniordeveloper/) ([@jorgejuniordev](https://github.com/jorgejuniordev))

## Rodar

```bash
cd /media/jorge/1TB/ouro-colonial-impostos
python3 -m http.server 8765
```

Abra `http://127.0.0.1:8765`

Ou abra `index.html` direto no navegador.

## Temas (reversível)

- Default: `imperio` — verde floresta + ouro imperial (paleta do mapa mental Brasil Império).
- Alternativo: `atlântico` — tema original azul/ouro.
- Toggle no canto superior direito; preferência em `localStorage` (`ouro-theme`).
- Referência visual: `assets/mapa-mental-brasil-imperio.jpg`.

## Dados base

| Fonte | Número |
| --- | --- |
| Remessas a Lisboa 1720–1807 | 557 t |
| Produção séc. XVIII (faixa central) | ~900 t |
| Teto produção + contrabando | ~1.000 t |
| Cotação ouro (dez/2026) | ~R$ 678/g (ajustável) |
| CTB Brasil 2025 (STN) | 32,40% · R$ 4,127 bi |
| CTB Brasil 2024 (RFB, ref.) | 32,20% · R$ 3,782 bi |
