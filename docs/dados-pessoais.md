# Dados pessoais: registro, avisos e plano para incidentes

Escrito em 25/12/2026. Não substitui um advogado. Se o código mudar o que guarda, mude este arquivo, `/privacy` e `/privacidade` juntos.

## Beta sem conta em 29/12/2026

Play online usa um Durable Object da Cloudflare para a fila e as mesas casuais. A chave aleatória da aba fica em sessionStorage e vai no primeiro frame WebSocket. O convite usa outro identificador, no fragmento do link. A fila e o convite dependem de uma conexão ativa. As chaves dos jogadores, lances, relógios e resultado ficam em SQLite durante o jogo e por até cinco minutos previstos após o fim, com limpeza por alarme ou saída da mesa encerrada. Sem chat, login, nomes, anúncios ou atualização do ranking. Conferir retenção de backups e logs do provedor separadamente.

Antes da publicação, configurar NEXT_PUBLIC_PRIVACY_CONTACT com nome e e-mail público do responsável. Conferir /privacidade e /privacy no build final. Manter NEXT_PUBLIC_ACCOUNTS_ENABLED, NEXT_PUBLIC_ADSENSE_ENABLED e NEXT_PUBLIC_CHESSCOM_IMPORT em false. Não enviar .env.local nem chaves ao provedor. Não habilitar métricas ou scripts adicionais sem rever o aviso.

O progresso e as preferências ficam no navegador até a limpeza. No perfil, testar download e exclusão em um navegador de teste. A hospedagem recebe IP, horário, URL e dados do navegador para entrega e segurança. Documentar o fornecedor, retenção efetiva, base legal, salvaguardas e eventual transferência internacional antes de abrir o acesso. Avaliar o melhor interesse de menores, inclusive nos rankings. Documentar finalidade, fontes, base legal e revisão de pedidos de correção ou remoção de nomes, federações, títulos, ratings e identificadores públicos nas listas distribuídas.

## Inventário geral, incluindo recursos opcionais

| Dado | De onde vem | Para quê | Base legal | Onde fica | Até quando |
| --- | --- | --- | --- | --- | --- |
| Nome, e-mail, foto e ID do Google | Login do Google | Reconhecer a conta | Contrato (LGPD art. 7º, V; GDPR art. 6(1)(b)) | Supabase, Estados Unidos (us-east-1) | Exclusão da conta |
| Progresso: nível, ratings, resultados com data, respostas de táticas e de abertura, anotações do treinador, conjuntos de peças, elementos do modo Powers, badges com data, dias em que jogou (o primeiro e os 400 mais recentes), pontuação dos 100 Daily Five mais recentes, personagem | A pessoa jogando | Achar o progresso em qualquer aparelho | Contrato | Supabase, só com conta. Sem conta, só no navegador | Exclusão da conta, ou limpeza do navegador |
| IP, navegador e hora da entrada | Acesso | Segurança | Legítimo interesse (LGPD art. 7º, IX; GDPR art. 6(1)(f)) | Registros do Supabase e da hospedagem | Prazo de cada empresa |
| Mês e ano de nascimento | A pessoa, antes do login | Conferir a idade mínima | Obrigação legal | Só no navegador, não é guardado | Na hora |
| Usuário do Chess.com e IP | A pessoa, no treinador, se a integração for ativada | Buscar partidas públicas | A pedido da pessoa | Vai do navegador direto ao Chess.com | Não guardamos |

A busca por nome de usuário do Chess.com vem desligada. O jogador ainda pode colar um PGN que tenha autorização para usar.

O progresso sincronizado com a conta inclui as campanhas por dificuldade, a escolha de tabuleiro e efeito, medalhas e um resumo dos 100 duelos mais recentes (data, capítulo, resultado, dificuldade, ratings, foco, tipo de erro e estado da correção). O resumo exclui o identificador do erro, a posição e os lances.

O caderno local também inclui os últimos 100 duelos contra Victor (data, capítulo, resultado, foco e, quando disponível, uma referência ao erro de maior impacto no caderno e se já foi corrigido), as medalhas e o resultado de cada posição do Daily Five mais recente. A partida em andamento fica em `blundercoach.rival` até terminar ou o progresso local ser apagado. O placar para compartilhar só vai para a área de transferência a pedido do jogador.

A integração opcional do AdSense vem desligada. Quando configurada em produção, guarda a escolha na aba em `sessionStorage` (`blundercoach.ads-choice`). Só carrega o script de anúncios após aceite de um adulto. O Google pode receber IP e dados do navegador e usar cookies para entregar e medir anúncios. A revogação no rodapé recarrega a página e impede novos pedidos. Os cookies já gravados pelo Google têm gestão e prazos próprios. Antes de ativar, revisar as bases legais, os fornecedores, as transferências, os prazos, as mensagens de consentimento e a configuração de uma CMP nos mercados atendidos.

Os PGNs e os nomes dos jogadores não saem do navegador.

O caderno do treinador (`blundercoach.notebook`, em `src/core/coach/notebook.ts`) também fica só no navegador, porque tem posições e lances: até 60 erros com a posição, o começo e o resultado de até 300 partidas, os testes e o que a pessoa disse que estava pensando. Ele entra no arquivo de "Download my data" e some com "Erase progress" ou ao sair da conta. A consequência é que o desafio do dia e as aberturas próprias não passam de um aparelho para outro.

## Avisos

- **Hoje:** não há banner de cookies. Só usamos o que o site precisa para funcionar, e pedir consentimento para isso não seria certo: o guia de cookies da ANPD diz que o consentimento não é a base adequada para cookies necessários. As páginas de privacidade explicam cada um.
- **No login:** idade, o que o Google envia, onde fica guardado, e os links dos termos e da privacidade.
- **Na busca do Chess.com:** o que o Chess.com passa a ver.
- **Quando houver anúncios ou estatísticas:** perguntar antes de carregar qualquer coisa de terceiros, com "não" tão fácil quanto "sim", e nunca personalizar anúncios para menores.
- **Em português:** `/privacidade` e `/termos`, porque o guia da ANPD desaconselha política só em idioma estrangeiro.

## Antes de abrir o login ao público

- Ativar NEXT_PUBLIC_ACCOUNTS_ENABLED somente após validar o contato, as chaves públicas, a autenticação e as políticas do banco.
- Pôr o nome da hospedagem nas duas páginas de privacidade.
- Aceitar o contrato de proteção de dados (DPA) do Supabase, no painel da organização, e ver com o advogado as cláusulas-padrão da Resolução CD/ANPD nº 19/2024, porque os dados vão para os Estados Unidos.
- Advogado: termos, privacidade, nomes das lendas e idade mínima. Hoje só quem tem 18 anos ou mais cria conta, porque o art. 24 do ECA Digital (Lei 15.211/2025) pede conta vinculada a um responsável para quem tem "até 16 anos", e vale para serviços que menores provavelmente usam. Se o advogado liberar menos idade, basta trocar `MINIMUM_AGE` em `src/core/account/age.ts`.
- Verificação em duas etapas nas contas do Supabase, do Google, do GitHub e da hospedagem.

## Se houver um vazamento

1. **Conter:** pausar o projeto no painel do Supabase ou tirar o login do ar, e trocar as chaves.
2. **Anotar:** o que aconteceu, quando soubemos, quais dados e quantas pessoas. Guardar o registro por 5 anos.
3. **Avisar:** se houver risco relevante às pessoas, comunicar a ANPD e quem foi afetado em até 3 dias úteis. O prazo conta em dobro para agente de pequeno porte (Resolução CD/ANPD nº 15/2024). Pelo GDPR, são 72 horas.
4. **Corrigir** a causa antes de voltar.

## Clube de jogadores

Adesão opcional. Contas autenticadas veem apelido escolhido, avatar, presença, ratings, posição e contagem de duelos. A API do servidor valida a sessão, restringe partidas aos participantes e confere os lances. O banco guarda convites por um minuto de validade, partidas por até 15 minutos de inatividade e resultados visíveis por dois minutos. A limpeza dos registros expirados ocorre no próximo convite. Sair do clube apaga o perfil e as partidas vinculadas. Excluir a conta também remove a inscrição.

Para ativar, aplicar supabase/migrations/0003_player_ladder.sql e configurar SUPABASE_SERVICE_ROLE_KEY exclusivamente no ambiente do servidor, além da configuração pública normal do Supabase. Nunca colocar o segredo em NEXT_PUBLIC. No localhost em desenvolvimento sem Supabase, cada aba usa uma identidade temporária e os dados ficam em memória no processo.
