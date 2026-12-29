# Ranking clássico no Road to GM

As abas World e Country abrem os rankings reais. Story preserva a classificação da campanha. Country busca até 100 jogadores ativos do país selecionado. A versão local inclui o [Top 100 brasileiro de dezembro de 2026](https://chesshunter.com/players/federation/bra) e os líderes disponíveis nos demais países. O Atlas e a viagem usam até três líderes ativos por país. A lista mundial mantém as siglas das federações. No mapa, Inglaterra, Escócia e País de Gales compartilham GB.

Em Country e World, Story insere o herói na mesma lista de xadrez clássico, preservando os jogadores reais à frente em caso de empate. FIDE Classical mostra apenas a fonte. Se o herói estiver abaixo do corte, a interface informa a diferença para entrar na lista disponível. Títulos da campanha, adversários, cidade, região e galáxia pertencem ao universo fictício do jogo.

## Ativação

1. Aplique `supabase/migrations/0004_fide_ratings.sql` no mesmo projeto Supabase usado pelo jogo.
2. Confira as variáveis públicas do aplicativo em `.env.example` e a condição de produção em `src/lib/supabase/env.ts`.
3. No GitHub, cadastre `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` nos secrets de Actions. A chave de serviço fica exclusivamente no job de publicação. Nunca a inclua no frontend ou no Git.
4. Com o workflow no branch padrão, execute **Actions → FIDE classical rankings → Run workflow**. Confira o log e a consulta abaixo. O agendamento roda às segundas, 09h17 UTC.
5. Recarregue o jogo. Em World, a fonte muda de WR Chess News para FIDE. Confira o perfil do líder e compare os ratings do Brasil no Atlas e na viagem.

```sql
select edition, jsonb_array_length(world), world -> 0, countries -> 'BR', jsonb_array_length(national -> 'BR')
from public.fide_ratings where id = 1;
```

## Verificação local

- `python -B -m unittest discover -s scripts -p test_sync_fide.py` testa o importador sem rede.
- `python scripts/sync_fide.py` baixa e valida a [lista combinada da FIDE](https://ratings.fide.com/download_lists.phtml) sem gravar. Use `--publish` somente com os secrets configurados no servidor.

O importador usa o rating clássico, exclui inativos e preserva a ordem do arquivo em empates. A posição em empates pode diferir da tabela oficial. O mês vem de Last-Modified ou, se ausente, da coleta em UTC. Quando o servidor aceita a consulta condicional, uma resposta 304 dispensa download e escrita. Uma falha antes da gravação mantém a linha anterior. A troca é feita em uma única operação.

O navegador compartilha uma leitura por carregamento do aplicativo. Se o banco estiver ausente, indisponível ou desatualizado, o jogo usa a cópia de dezembro de 2026 em `src/core/road/world-ranking.json` ([WR Chess News](https://wrchessnews.com/ratings)) e `src/core/road/federations.json` (OpenPawn e GeorgeLiChess).
