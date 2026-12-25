---
name: revisar-entrega
description: Revisão final antes de fechar uma etapa, fazer commit ou enviar ao GitHub. Use quando a Anne disser que quer salvar, enviar, publicar ou fechar uma etapa.
---

# Revisar antes de entregar

1. **O que mudou:** rode `git status` e leia todo o diff, incluindo arquivos novos. Aponte o que não faz parte da etapa.
2. **Verificação:** rode `npm run lint`, `npm test` e `npm run build`. Se algo falhar, corrija e repita só o que falhou.
3. **Acabamento:** se o código da etapa ficou confuso, use `melhorar-codigo`. Se há tela nova, use `polir-tela`. Se algo mudou, repita a verificação.
4. **Revisores:** chame apenas os agentes que a mudança pede.
   - Tela ou texto visível: `designer-ux`
   - Bots, engine ou análise: `treinador-xadrez`
   - Login, dados, cookies, anúncios ou dependência nova: `seguranca-lgpd`
   - História ou diálogo: `roteirista`
   - Fim de etapa: `testador`
5. **Regras do projeto:** confira o diff contra o `CLAUDE.md`, principalmente a separação de `src/core` e a posição dos anúncios.
6. **Segredos:** nenhum `.env`, chave ou dado pessoal entre os arquivos.
7. **Resumo para a Anne:** o que ficou pronto, como testar no navegador, problemas corrigidos e o que ficou pendente. Seja claro sobre o que não foi verificado.
8. **Commit e envio:** proponha a mensagem, em português e no imperativo, e espere o ok. Um ok para o commit não vale para o push. Nunca use `--force` nem `--no-verify`.
