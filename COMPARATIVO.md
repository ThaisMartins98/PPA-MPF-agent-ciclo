# Comparativo Full potential × MVP H1’27

Dois builds lado a lado — mesmos dados e regras; só o **escopo de experiência** muda no MVP.

| | Full potential | MVP (este repo) |
|---|---|---|
| Pasta | `PPA-MPF-agent` | `PPA-MPF-agent-mvp` |
| Porta | **5176** | **5177** |
| Identidade | GPORT (sem pill) | GPORT + pill **MVP** + banner de escopo |

## Como rodar

```bash
# Terminal A — full potential
cd ~/…/PPA-MPF-agent && npm run dev
# → http://localhost:5176

# Terminal B — MVP
cd ~/…/PPA-MPF-agent-mvp && npm run dev
# → http://localhost:5177
```

## Recorte 1 aplicado no MVP

| Item | Full | MVP |
|---|---|---|
| Contexto MPF (A/B) | Na jornada / páginas | Fora da nav; `/mpf/contexto` → consenso |
| Árvore de dimensões | Em Explorar | Fora da nav; `/arvore` → mapa |
| Governança | Etapa da trilha PPA | Fora da trilha; só em “Outras análises” (sob validação) |
| Promo na Simulação | Flags 0–30% + cenários | Só impacto **sem promoção** |

Demais telas, mock, cálculos e ConfirmedActions permanecem iguais.
