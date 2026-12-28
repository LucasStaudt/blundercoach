import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";
import { siteConfig } from "@/config/site";
import { MINIMUM_AGE } from "@/core/account/age";

export const metadata: Metadata = {
  title: "Termos",
  alternates: { languages: { en: "/terms" } },
};

// A versão em português de /terms. As duas precisam dizer a mesma coisa.
const SECTIONS: LegalSection[] = [
  {
    title: "O que é o site",
    text: `O ${siteConfig.name} é um site de xadrez gratuito. Você pode jogar, treinar e seguir a história do Road To GM sem criar conta. Ao criar uma, você aceita estes termos. O site é em inglês.`,
  },
  {
    title: "Contas",
    text: `Para criar uma conta, você precisa ter ${MINIMUM_AGE} anos ou mais. Entrando com o Google, você encontra seu progresso em qualquer aparelho. Cuide bem da sua conta do Google, porque quem abrir essa conta consegue ver seu progresso. Você pode excluir sua conta quando quiser, no seu perfil.`,
  },
  {
    title: "Quem tem menos de 18 anos",
    text: "Se você tem menos de 18 anos, leia esta página com seu pai, sua mãe ou quem é responsável por você.",
  },
  {
    title: "Ratings e conselhos",
    text: "Os ratings daqui são estimativas nossas. Não são oficiais, não valem para nenhuma federação e podem ser diferentes do seu rating em outros sites. Os conselhos do computador também podem estar errados.",
  },
  {
    title: "Partidas que você traz",
    text: "Traga só partidas que você pode compartilhar, como as suas. O treinador lê essas partidas no seu navegador, e nós não as recebemos. Com uma conta, guardamos as anotações do treinador sobre elas.",
  },
  {
    title: "Uso correto do site",
    text: "Não ataque o site, não o sobrecarregue e não tente chegar aos dados de outras pessoas. Podemos encerrar contas que façam isso. Se encerrarmos a sua, vamos explicar o motivo por e-mail, e você pode responder.",
  },
  {
    title: "A história",
    text: "O Road To GM é ficção. Philidor, Anderssen e Morphy foram jogadores reais dos séculos 18 e 19, e as falas deles foram escritas por nós. Todos os outros personagens são inventados. O título de Grande Mestre que você ganha lá faz parte da história e não é um título da FIDE.",
  },
  {
    title: "O que é de quem",
    text: "A história, os personagens e a arte do Road To GM são nossos. O Stockfish e outras partes do site têm licenças próprias, listadas na página About.",
  },
  {
    title: "Sem garantias",
    text: "Cuidamos do site, mas ele pode sair do ar, mudar ou ter erros, e o oferecemos como ele é. Nada aqui tira os direitos que a lei do seu país dá a você.",
  },
  {
    title: "Mudanças",
    text: "A data no alto mostra quando esta página mudou pela última vez. Se uma mudança for importante, avisaremos aqui antes de ela começar a valer.",
  },
  {
    title: "Seus dados",
    text: "A página Privacy, no rodapé do site, explica como cuidamos deles. Ela também existe em português.",
  },
];

export default function TermosPage() {
  return (
    <LegalPage
      title="Termos"
      updated={`Última atualização: ${siteConfig.termsUpdated.pt}`}
      sections={SECTIONS}
      other={{ href: "/terms", lang: "en", name: "Read in English" }}
    />
  );
}
