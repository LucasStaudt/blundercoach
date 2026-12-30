import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";
import { siteConfig, soloOnly } from "@/config/site";
import { MINIMUM_AGE } from "@/core/account/age";

export const metadata: Metadata = {
  title: "Privacidade",
  alternates: { languages: { en: "/privacy" } },
};

// A versão em português de /privacy. As duas precisam dizer a mesma coisa.
const ONLINE = {
  title: "Partidas casuais online",
  text: "Abrir Play online conecta à Cloudflare com uma chave aleatória de sessão guardada nesta aba. Para formar pares e reconectar partidas, o servidor processa fila, convites, chaves de sessão, lances, relógios e resultados. O adversário vê lances, cores, relógios, estado da conexão e resultado. Não há conta nem chat nessa modalidade. A exclusão da partida é programada para cinco minutos após o resultado ou fim do tempo, ou antes ao sair da mesa encerrada. Compartilhe o link de convite apenas com quem deseja enfrentar.",
};
const SECTIONS: LegalSection[] = soloOnly ? [
  {
    title: "Beta sem conta",
    text: "Você joga sem conta. O jogo não envia seu progresso a um servidor, não carrega anúncios nem usa cookies de publicidade. Não vendemos dados. Links externos levam a sites com políticas próprias.",
  },
  ONLINE,
  {
    title: "Responsável e contato para exercer seus direitos",
    text: siteConfig.privacyContact ?? "Prévia interna. Contato de privacidade pendente.",
  },
  {
    title: "No seu navegador",
    text: "Para continuar o jogo, treinar e sugerir exercícios, usamos armazenamento local. Ele guarda partidas e posições, resultados, datas, estimativas de rating e estilo, anotações do treinador, conquistas, personagem, país, localização no jogo e preferências. A análise de partidas importadas acontece neste dispositivo. Use um apelido e evite dados pessoais, principalmente se compartilhar o aparelho.",
    after: "Os dados ficam neste navegador até você apagá-los ou o navegador removê-los. Em Profile, use Download my data para obter uma cópia ou Erase progress para apagar os dados locais. Arquivos baixados precisam ser excluídos separadamente.",
  },
  {
    title: "Acesso e segurança",
    text: "Para entregar as páginas e prevenir abusos, a hospedagem recebe IP, informações do navegador, horário e endereço solicitado. Nosso interesse legítimo é manter o serviço disponível e seguro. O provedor pode processar registros técnicos fora do Brasil. Apagar o progresso não remove esses registros.",
  },
  {
    title: "Enxadristas e rankings",
    text: "Usamos dados públicos de listas de xadrez, como nome, federação, título, identificador e rating, para contextualizar o jogo. A fonte e a edição aparecem nas listas. Partidas simuladas não representam participação ou apoio dos jogadores reais.",
  },
  {
    title: "Seus direitos",
    text: "Você ou seu responsável pode usar o contato acima para pedir confirmação, acesso, correção, informações sobre compartilhamento, oposição ou exclusão quando aplicável, inclusive sobre rankings. Também pode recorrer à ANPD. Não envie senhas nem arquivos de partidas para iniciar o pedido.",
  },
] : [
  ONLINE,
  {
    title:"Clube opcional de jogadores",
    text:"Ao participar, você compartilha apelido, avatar, ratings de Play e duelos, número de partidas, posição e presença online com jogadores autenticados. O avatar pode aparecer mesmo offline. Para jogar ao vivo, armazenamos convites, lances e resultados no servidor. O próximo convite limpa partidas expiradas. Sair do clube remove seu perfil público e as partidas associadas, mantendo sua conta e o progresso solo.",
  },
  {
    title: "Em poucas palavras",
    text: "Você pode jogar sozinho sem conta, e aí seu progresso nunca sai deste navegador. Com uma conta, guardamos seu nome, e-mail, foto e progresso, para você encontrar tudo em qualquer aparelho. Não vendemos seus dados. Anúncios são opcionais e começam desligados.",
  },
  {
    title: "Quem é responsável pelos seus dados",
    text: siteConfig.privacyContact ?? "Vamos pôr aqui quem cuida do site e como falar com a gente antes de abrir o login.",
  },
  {
    title: "Jogar sem conta",
    text: "Seu progresso fica neste navegador, e nós não o recebemos. Ele tem seu nível, ratings, resultados com data, peões ganhos, respostas de táticas e de abertura, anotações do treinador, conjuntos de peças, elementos do modo Powers, badges com a data em que você ganhou, os dias em que você jogou, a pontuação do Daily Five e o personagem do Road To GM (nome, aparência e país). O navegador também guarda suas últimas 10 partidas terminadas, o caderno do treinador (explicado abaixo), as partidas, a aula e a posição de táticas que você deixou pela metade, o treinador que você escolheu e onde você está na cidade. Resultados contra o rival, referências a erros no caderno, se você os corrigiu, medalhas e respostas do último Daily Five também ficam neste navegador.",
  },
  {
    title: "O que guardamos quando você tem conta",
    items: [
      {
        name: "Nome, e-mail, foto e identificação da sua conta do Google",
        text: "O Google nos passa isso quando você entra. Usamos para reconhecer sua conta e para escrever a você sobre ela.",
      },
      {
        name: "Seu progresso",
        text: "Nível, ratings, resultados com data, peões ganhos, respostas de táticas e de abertura, anotações do treinador, conjuntos de peças, elementos do modo Powers, badges com a data em que você ganhou, os dias em que você jogou, a pontuação do Daily Five e personagem do Road To GM. A conta também guarda dificuldades e vitórias da campanha, medalhas e os últimos 100 resultados contra o rival com ratings, temas de treino e estado da correção. As posições de revisão ficam no aparelho em que você jogou.",
      },
      {
        name: "Registros de entrada",
        text: "Quando você entrou, seu endereço IP e o tipo do seu navegador. Eles ajudam a proteger as contas.",
      },
    ],
    after: "Guardamos tudo isso até você excluir sua conta. Os lances das partidas solo e importadas ficam no seu navegador.",
  },
  {
    title: "Por que a lei nos deixa usar",
    text: "Usamos sua conta e seu progresso para entregar o serviço que você pediu (execução de contrato, art. 7º, V, da LGPD). Usamos os registros de entrada e de visita porque temos interesse legítimo em manter o site seguro (art. 7º, IX). Não usamos seus dados para mais nada.",
  },
  {
    title: "Sua idade",
    text: `Para criar uma conta, você precisa ter ${MINIMUM_AGE} anos ou mais. Perguntamos o mês e o ano em que você nasceu antes de você entrar e conferimos no seu navegador. Não guardamos a data. Quem é mais novo pode jogar sozinho sem conta.`,
  },
  {
    title: "Partidas que o treinador lê",
    text: "O treinador lê as partidas que você joga aqui sem ajuda, as aulas e as partidas que você traz. Tudo acontece no seu navegador. A análise do treinador fica neste dispositivo.",
    items: [
      {
        name: "Vai com seu progresso, e para sua conta, se você tiver uma",
        text: "De cada partida, um código curto feito com os lances (para não contar duas vezes), quando ela foi lida, quantos lances você fez, como você jogou e até três erros: o tipo, o número do lance e se você corrigiu. Usamos isso para estimar seu rating e mostrar o que você repete.",
      },
      {
        name: "Fica neste navegador: o caderno do treinador",
        text: "Até 60 posições em que você errou, para o desafio do dia. Os primeiros 16 lances, a data e o resultado de até 300 partidas, para mostrar como vão suas aberturas. Como você se saiu nos testes do treinador e o que você disse que estava pensando. Ele nunca vai para a conta, e some quando você apaga seu progresso.",
      },
    ],
  },
  {
    title: "Quem mais cuida dos seus dados",
    items: [
      { name: "Supabase", text: "Cuida do nosso banco de dados e das contas. Sua conta fica guardada nos Estados Unidos." },
      { name: "Google", text: "Cuida da entrada na conta e sabe que você entrou aqui." },
      {
        name: "Chess.com",
        text: "Onde a busca estiver disponível, só se você enviar um nome de usuário do Chess.com. Seu navegador pede ao Chess.com as partidas públicas desse jogador, então o Chess.com vê o nome de usuário e seu endereço IP.",
      },
      {
        name: "A empresa que hospeda as páginas",
        text: "Como em qualquer site, ela recebe seu endereço IP e o tipo do seu navegador, para entregar as páginas e manter o site seguro.",
      },
    ],
    after: "Essas empresas podem trabalhar nos Estados Unidos e em outros países, então seus dados podem sair do país onde você mora.",
  },
  {
    title: "Cookies e armazenamento do navegador",
    items: [
      {
        name: "Progresso e escolhas, no armazenamento do navegador",
        text: "Ficam até você apagar no perfil ou limpar os dados do navegador.",
      },
      {
        name: "Cookies de entrada, que começam com “sb-”",
        text: "Só existem se você entrar em uma conta. Mantêm você conectado, duram até 400 dias e somem quando você sai.",
      },
      {
        name: "A resposta da idade",
        text: "Se você não puder criar uma conta, esta aba lembra só isso até você fechá-la.",
      },
    ],
    after: "Quando disponíveis, anúncios do Google AdSense são opcionais e só para adultos que aceitarem. O Google pode receber IP e dados do navegador e usar cookies para exibir e medir anúncios. Altere sua escolha para esta aba no rodapé. Desligar recarrega o site e interrompe novos pedidos de anúncio, sem apagar cookies anteriores do Google.",
  },
  {
    title: "Seus direitos",
    text: "Você pode confirmar se temos dados seus, ver, baixar, corrigir e excluir esses dados, perguntar com quem os compartilhamos e se opor ao uso que fazemos. Baixar e excluir ficam na página do seu perfil. Seu nome e sua foto vêm do Google, então mude por lá e entre de novo. Para o resto, escreva para nós, e responderemos em até 15 dias. Você também pode reclamar à ANPD, a autoridade brasileira de proteção de dados, ou à autoridade do lugar onde mora.",
  },
  {
    title: "Excluir sua conta",
    text: "A exclusão tira sua conta e seu progresso do nosso banco de dados na hora, e não dá para desfazer. Registros de segurança e cópias de reserva das empresas acima podem durar um pouco mais. Você também pode remover o BlunderCoach das conexões da sua conta do Google.",
  },
  {
    title: "Como protegemos",
    text: "Somente o titular acessa o progresso privado da conta, e o site não lida com senhas. Nenhum site pode prometer que nada vai dar errado. Se um vazamento puder prejudicar você, vamos avisar você e a autoridade.",
  },
  {
    title: "Mudanças",
    text: "A data no alto mostra quando esta página mudou pela última vez. Se uma mudança for importante, avisaremos aqui antes de ela começar a valer.",
  },
];

export default function PrivacidadePage() {
  return (
    <LegalPage
      title="Privacidade"
      updated={`Última atualização: ${siteConfig.termsUpdated.pt}`}
      sections={SECTIONS}
      other={{ href: "/privacy", lang: "en", name: "Read in English" }}
    />
  );
}
