export const GOOGLE_FORMS_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSecmp1lsFWW4HjnhLBHwMB2yQoQpsfokiGI3k1bma4Og0uVpQ/viewform?usp=publish-editor";

export type GamePhase = "title" | "cutscene" | "choices" | "feedback" | "gameover" | "victory";

export interface Choice {
  key: string;
  text: string;
  correct?: boolean;
  severity?: "grave" | "medio";
  feedbackTitle: string;
  feedbackText: string;
  lesson: string;
  damage: number;
}

export interface Line {
  who: string;
  text: string;
  /** posicao do balao: left = personagem, right = narrador/objeto */
  side: "left" | "right";
}

export interface SceneData {
  id: number;
  title: string;
  place: string;
  intro: Line[];
  choices: Choice[];
  hint: string;
  golpeEvitado: string;
}

export const SCENES: SceneData[] = [
  {
    id: 1,
    title: "A Compra do Celular",
    place: "Loja de eletrônicos — Balcão",
    intro: [
      { who: "Narrador", text: "Depois de meses economizando, você finalmente decide trocar o velho celular.", side: "left" },
      { who: "Vendedor", text: "Olhando os aparelhos, senhor? Tenho três propostas para você aqui...", side: "right" },
      { who: "Você", text: "Três preços muito diferentes... Qual será o caminho seguro?", side: "left" },
    ],
    hint: "O barato sai caro: aparelhos sem nota fiscal ou sem restauração completa podem vir com aplicativos espiões escondidos.",
    golpeEvitado: "Compra de celular usado ou de origem suspeita",
    choices: [
      {
        key: "A",
        text: "Comprar um aparelho USADO de um desconhecido, sem resetar de fábrica.",
        severity: "grave",
        feedbackTitle: "Você caiu no golpe do espião!",
        feedbackText:
          "O aparelho usado veio com aplicativos espiões escondidos. Em poucos dias, suas mensagens e senhas foram lidas por um estranho. Seus dados foram clonados!",
        lesson: "Aparelho usado só com restauração completa de fábrica e na sua frente.",
        damage: 50,
      },
      {
        key: "B",
        text: "Comprar um aparelho muito barato, de origem suspeita, na rua.",
        severity: "grave",
        feedbackTitle: "Você caiu no golpe da rua!",
        feedbackText:
          "Além de possivelmente roubado (com bloqueio e rastreamento da operadora), o aparelho veio infectado com malware. Você perdeu o dinheiro e a segurança.",
        lesson: "Aparelho sem nota fiscal pode ser roubado e bloqueado — e você ainda responde pelo crime.",
        damage: 50,
      },
      {
        key: "C",
        text: "Comprar um aparelho NOVO, lacrado e com nota fiscal em loja oficial.",
        correct: true,
        feedbackTitle: "Porta destrancada!",
        feedbackText:
          "Compra feita com nota fiscal, garantia e lacre intacto. Se algo der errado, você tem a quem recorrer.",
        lesson: "Sempre exija nota fiscal e compre em loja oficial ou revenda autorizada.",
        damage: 0,
      },
    ],
  },
  {
    id: 2,
    title: "Configuração em Casa",
    place: "Sala de estar — Poltrona e mesa",
    intro: [
      { who: "Narrador", text: "Em casa, com o celular novo na mesa, chegou a hora de criar sua conta de e-mail.", side: "left" },
      { who: "Você", text: "Escolher uma senha... e o que é essa 'Verificação em Duas Etapas'?", side: "left" },
      { who: "Narrador", text: "Este pequeno passo decidirá a segurança de tudo o que você fizer a partir de agora.", side: "right" },
    ],
    hint: "Mesmo se alguém descobrir sua senha, uma segunda camada de confirmação impede que entrem na sua conta.",
    golpeEvitado: "Senha fraca e ausência de verificação em duas etapas",
    choices: [
      {
        key: "A",
        text: "Usar a data de nascimento como senha para não esquecer, e pular a verificação.",
        severity: "medio",
        feedbackTitle: "Sua conta foi invadida!",
        feedbackText:
          "Data de nascimento é a primeira coisa que golpistas testam. Em poucos dias, alguém descobriu sua senha e leu seus e-mails.",
        lesson: "Nunca use datas de nascimento, nomes ou sequências simples como senha.",
        damage: 34,
      },
      {
        key: "B",
        text: "Criar senha forte e única e ativar a Verificação em Duas Etapas (2FA).",
        correct: true,
        feedbackTitle: "Porta destrancada!",
        feedbackText:
          "Senha forte + 2FA ativados. Mesmo que alguém descubra sua senha, ainda precisará do código no seu celular para entrar.",
        lesson: "Ative a verificação em duas etapas em todas as contas importantes.",
        damage: 0,
      },
      {
        key: "C",
        text: "Anotar todas as senhas em uma foto na galeria, com o nome 'SENHAS'.",
        severity: "medio",
        feedbackTitle: "Suas senhas vazaram!",
        feedbackText:
          "Uma foto na galeria pode ser copiada por qualquer aplicativo malicioso — ou vista por quem pegar seu celular emprestado. Todas as suas contas ficaram expostas.",
        lesson: "Use um gerenciador de senhas confiável, nunca fotos ou papéis soltos.",
        damage: 34,
      },
    ],
  },
  {
    id: 3,
    title: "A Mensagem no E-mail",
    place: "Tela do celular — Caixa de entrada",
    intro: [
      { who: "Narrador", text: "O celular vibra. Um e-mail urgente: 'SUA CONTA FOI BLOQUEADA! Ação imediata necessária!'", side: "left" },
      { who: "Você", text: "Meu Deus... bloqueada? Preciso resolver isso agora!", side: "left" },
      { who: "Narrador", text: "Respire fundo. É exatamente essa pressa que os golpistas querem provocar.", side: "right" },
    ],
    hint: "Golpistas criam senso de urgência. Sempre desconfie de links em mensagens inesperadas e cheque o remetente.",
    golpeEvitado: "Phishing por e-mail falso",
    choices: [
      {
        key: "A",
        text: "Clicar no link azul rapidamente para evitar o cancelamento da conta.",
        severity: "grave",
        feedbackTitle: "Você caiu no PHISHING!",
        feedbackText:
          "O link levou a uma página falsa idêntica ao site real. Você digitou sua senha, e o golpista a capturou na hora. Sua conta foi sequestrada!",
        lesson: "Página falsa copia o visual do site real. Digite o endereço você mesmo, nunca clique em links recebidos.",
        damage: 50,
      },
      {
        key: "B",
        text: "Baixar o arquivo anexo 'comprovante_final.zip' para ler os detalhes.",
        severity: "grave",
        feedbackTitle: "Malware instalado!",
        feedbackText:
          "O arquivo escondia um programa que tomou conta do seu celular. Bancos, e-mails e fotos: tudo agora é acessado pelo criminoso.",
        lesson: "Nunca abra anexos de mensagens que você não esperava, principalmente arquivos .zip ou .exe.",
        damage: 50,
      },
      {
        key: "C",
        text: "Não clicar em nada. Verificar o endereço real do remetente e consultar pelo site ou aplicativo oficial.",
        correct: true,
        feedbackTitle: "Porta destrancada!",
        feedbackText:
          "Era phishing: o endereço do remetente era falso, e sua conta estava perfeitamente normal no aplicativo oficial.",
        lesson: "Urgência é sinal de golpe. Sempre confira pelo app ou site oficial, nunca pelo link da mensagem.",
        damage: 0,
      },
    ],
  },
  {
    id: 4,
    title: "A Compra no Site X",
    place: "Mesa de trabalho — Computador",
    intro: [
      { who: "Narrador", text: "Na mesa do computador, você encontra um site vendendo o produto dos sonhos pela metade do preço.", side: "left" },
      { who: "Você", text: "Metade do preço?! E olha: 'o desconto acaba em 2 minutos'!", side: "left" },
      { who: "Narrador", text: "Descontos impossíveis e pressa combinados são a assinatura das lojas falsas.", side: "right" },
    ],
    hint: "Se o preço parece bom demais para ser verdade e só aceitam PIX na hora, pare e pesquise o nome da loja antes.",
    golpeEvitado: "Loja falsa / site de golpe",
    choices: [
      {
        key: "A",
        text: "Conferir o domínio correto, o cadeado HTTPS, buscar avaliações reais da loja e evitar PIX para conta desconhecida.",
        correct: true,
        feedbackTitle: "Porta destrancada!",
        feedbackText:
          "Boa pesquisa! O site X tinha reclamações de centenas de pessoas que pagaram e nunca receberam. Você escapou.",
        lesson: "Antes de pagar: confira o endereço do site, o cadeado e a reputação da loja em sites de reclamação.",
        damage: 0,
      },
      {
        key: "B",
        text: "Pagar imediatamente via PIX, porque o desconto 'acaba em 2 minutos'.",
        severity: "grave",
        feedbackTitle: "Você caiu na loja falsa!",
        feedbackText:
          "O PIX foi para uma conta de pessoa física, o site sumiu no dia seguinte e o produto nunca chegou. Dinheiro perdido sem chance de recuperação.",
        lesson: "Loja séria não pressa o cliente nem recusa cartão e boleto. Desconto relâmpago é isca.",
        damage: 50,
      },
      {
        key: "C",
        text: "Preencher todos os dados do cartão de crédito sem conferir o endereço do site.",
        severity: "grave",
        feedbackTitle: "Seu cartão foi clonado!",
        feedbackText:
          "O site falso guardou número, validade e código do seu cartão. Compras apareceram em minutos, em outro estado.",
        lesson: "Só digite dados de cartão em sites conhecidos, com endereço conferido letra por letra.",
        damage: 50,
      },
    ],
  },
  {
    id: 5,
    title: "O Falso Contato do Banco",
    place: "Sala — Telefone tocando",
    intro: [
      { who: "Narrador", text: "TRIM TRIM. O telefone toca. Uma voz preocupada do outro lado...", side: "left" },
      { who: "\"Banco\" (ligação)", text: "Central de segurança falando! Detectamos uma COMPRA SUSPEITA agora na sua conta!", side: "right" },
      { who: "Você", text: "Uma compra? Mas eu não comprei nada...", side: "left" },
      { who: "\"Banco\" (ligação)", text: "Para cancelar, preciso que você confirme alguns códigos que chegam no seu celular agora.", side: "right" },
    ],
    hint: "Bancos nunca pedem senhas, códigos de SMS ou instalação de aplicativos enviados por mensagem.",
    golpeEvitado: "Falsa central de segurança do banco",
    choices: [
      {
        key: "A",
        text: "Informar o código de 6 dígitos que acabou de chegar por SMS para 'cancelar a compra'.",
        severity: "grave",
        feedbackTitle: "Sua conta foi esvaziada!",
        feedbackText:
          "Esse código era o de autorização de transferência. Em segundos, todo o saldo da sua conta foi enviado para o golpista.",
        lesson: "Código recebido por SMS vale dinheiro. NUNCA informe para ninguém, nem se disserem ser do banco.",
        damage: 50,
      },
      {
        key: "B",
        text: "Desligar na hora e abrir você mesmo o aplicativo oficial do banco (ou ligar no número do verso do cartão).",
        correct: true,
        feedbackTitle: "Porta destrancada!",
        feedbackText:
          "No aplicativo oficial, nenhuma compra suspeita aparecia. Era a ligação falsa — e você não deu nenhuma informação.",
        lesson: "Na dúvida com o banco: desligue e ligue VOCÊ no número oficial. O banco nunca pede código de volta.",
        damage: 0,
      },
      {
        key: "C",
        text: "Baixar um aplicativo de 'suporte técnico' enviado por link, para o atendente 'olhar sua tela'.",
        severity: "grave",
        feedbackTitle: "Acesso remoto capturado!",
        feedbackText:
          "O aplicativo dava controle total do seu celular ao golpista. Ele mesmo digitou a transferência e esvaziou sua conta enquanto você olhava.",
        lesson: "Nenhum banco pede instalação de programas. Aplicativo de 'ajuda remota' na mão do golpista = chave da sua vida.",
        damage: 50,
      },
    ],
  },
  {
    id: 6,
    title: "Na Rua: Rede 5G ou Wi-Fi Aberto",
    place: "Rua à noite — Poste de luz",
    intro: [
      { who: "Narrador", text: "Você sai de casa à noite e precisa usar o celular na praça.", side: "left" },
      { who: "Narrador", text: "No ar: a rede móvel 5G... e um Wi-Fi aberto chamado 'GRATIS_PRACA'.", side: "right" },
      { who: "Você", text: "O Wi-Fi gratuito conecta na hora, mas será que é seguro usar ali?", side: "left" },
    ],
    hint: "Redes Wi-Fi abertas podem ser monitoradas para interceptar dados. Na rua, prefira seu 4G/5G.",
    golpeEvitado: "Interceptação em Wi-Fi público aberto",
    choices: [
      {
        key: "A",
        text: "Conectar no Wi-Fi aberto 'GRATIS_PRACA' para economizar dados móveis.",
        severity: "grave",
        feedbackTitle: "Dados interceptados!",
        feedbackText:
          "A rede era uma armadilha. Um criminoso na praça capturou sessões e acessos enquanto você navegava.",
        lesson: "Evite Wi-Fi aberto para bancos, e-mails ou compras; use 4G/5G ou VPN confiável.",
        damage: 50,
      },
      {
        key: "B",
        text: "Ignorar o Wi-Fi aberto e usar a rede móvel 5G.",
        correct: true,
        feedbackTitle: "Porta destrancada!",
        feedbackText: "Conexão mantida no 5G. Você seguiu pela rua sem expor o tráfego em rede pública.",
        lesson: "Na rua, 4G/5G é mais seguro que Wi-Fi gratuito sem senha.",
        damage: 0,
      },
      {
        key: "C",
        text: "Conectar no Wi-Fi aberto, mas abrir o banco mesmo assim porque 'é rápido'.",
        severity: "grave",
        feedbackTitle: "Sessão comprometida!",
        feedbackText: "Usar o banco em rede pública aberta abriu brecha para captura de dados e redirecionamento.",
        lesson: "Nunca acesse contas sensíveis em Wi-Fi público desconhecido.",
        damage: 50,
      },
    ],
  },
  {
    id: 7,
    title: "O Falso Parente no WhatsApp",
    place: "Rua à noite — Tela iluminada",
    intro: [
      { who: "Narrador", text: "Com a conexão ativa, uma mensagem chega no WhatsApp de um número desconhecido.", side: "left" },
      { who: "WhatsApp (nº desconhecido)", text: "Oi, sou eu! Troquei de número. Preciso de um PIX urgente, consegue agora?", side: "left" },
      { who: "Você", text: "Essa foto de perfil é do meu neto... será que é mesmo ele?", side: "left" },
    ],
    hint: "Golpistas copiam fotos de perfil e pedem urgência. Confirme pelo número antigo ou por chamada antes de transferir.",
    golpeEvitado: "Falso parente / clonagem de WhatsApp",
    choices: [
      {
        key: "A",
        text: "Ligar para o número antigo ou fazer uma videochamada para confirmar antes de mandar qualquer valor.",
        correct: true,
        feedbackTitle: "Porta destrancada!",
        feedbackText:
          "Na chamada, seu neto atendeu do número de sempre: 'Vô, clonaram minha foto! Que bom que ligou!'.",
        lesson: "Dinheiro por número novo = confirmar por canal conhecido antes.",
        damage: 0,
      },
      {
        key: "B",
        text: "Fazer o PIX na hora para ajudar o parente com urgência.",
        severity: "grave",
        feedbackTitle: "PIX perdido!",
        feedbackText: "Era um golpista usando a foto roubada. O dinheiro sumiu em segundos.",
        lesson: "Urgência em pedido de PIX por número novo é sinal clássico de golpe.",
        damage: 50,
      },
      {
        key: "C",
        text: "Mandar metade do valor agora e esperar a resposta depois.",
        severity: "grave",
        feedbackTitle: "Meio dinheiro, golpe inteiro!",
        feedbackText: "Golpista não devolve troco: qualquer quantia enviada a ele está perdida.",
        lesson: "Sem confirmação real de quem pede, nenhum valor deve ser transferido.",
        damage: 50,
      },
    ],
  },
  {
    id: 8,
    title: "De Volta em Casa: A Conta de Luz",
    place: "Cozinha — Lâmpada amarela",
    intro: [
      { who: "Narrador", text: "Em casa, na mesa da cozinha, a conta de luz do mês espera pelo pagamento.", side: "left" },
      { who: "Você", text: "Estranho... esse QR Code está um pouco torto. Parece até colado por cima do papel.", side: "left" },
      { who: "Narrador", text: "Alguém passou por aqui antes de você — e não para pedir café.", side: "right" },
    ],
    hint: "Antes de digitar a senha do PIX, olhe sempre o nome completo de quem vai receber o dinheiro.",
    golpeEvitado: "QR Code / boleto adulterado",
    choices: [
      {
        key: "A",
        text: "Escanear o QR Code e confirmar o pagamento rápido, sem ler quem vai receber.",
        severity: "grave",
        feedbackTitle: "Sua luz foi paga... pro golpista!",
        feedbackText:
          "O dinheiro foi para uma conta desconhecida. A conta de luz continua aberta, e no mês que vem vem outra, com o aviso de corte.",
        lesson: "Cinco segundos lendo o nome do beneficiário valem uma conta paga de verdade.",
        damage: 50,
      },
      {
        key: "B",
        text: "Pagar o código de barras que um número desconhecido mandou pelo WhatsApp, dizendo que 'o sistema mudou'.",
        severity: "grave",
        feedbackTitle: "Boleto falso pago!",
        feedbackText:
          "O 'sistema novo' não existia. O boleto apontava para a conta do golpista e sua energia elétrica foi cortada por falta de pagamento.",
        lesson: "Concessionária não envia boleto novo por WhatsApp de número desconhecido. 2ª via só no canal oficial.",
        damage: 50,
      },
      {
        key: "C",
        text: "Conferir o nome do beneficiário, CNPJ e banco no aplicativo do banco — ou puxar a 2ª via pelo site oficial da concessionária.",
        correct: true,
        feedbackTitle: "Porta destrancada!",
        feedbackText:
          "O QR Code apontava para 'JOAO S. DA SILVA' — nada a ver com a empresa de energia. Era uma etiqueta falsa colada sobre o código original.",
        lesson: "Leia sempre o nome de quem recebe no PIX antes de confirmar. QR colado em boleto é golpe clássico.",
        damage: 0,
      },
    ],
  },
  {
    id: 9,
    title: "A Falsa Vaga de Emprego",
    place: "Sofá — Noite, tela iluminada",
    intro: [
      { who: "Narrador", text: "Fim da noite. No sofá, o feed das redes sociais rola sem parar...", side: "left" },
      { who: "Anúncio", text: "VAGA FÁCIL! Ganhe bem trabalhando só 2h por dia! Cadastre-se já!", side: "right" },
      { who: "Você", text: "Que oportuni... mas o formulário pede foto do RG, frente e verso, CPF, comprovante... e uma selfie com o documento?", side: "left" },
      { who: "Narrador", text: "Nenhuma empresa séria precisa de TUDO isso antes mesmo de uma entrevista.", side: "right" },
    ],
    hint: "Nunca envie fotos do seu rosto com documentos para anúncios de redes sociais. Isso pode ser usado para abrir empréstimos no seu nome.",
    golpeEvitado: "Roubo de identidade por falsa vaga de emprego",
    choices: [
      {
        key: "A",
        text: "Enviar a selfie com o documento e o CPF para garantir a vaga antes que acabe.",
        severity: "grave",
        feedbackTitle: "Sua identidade foi roubada!",
        feedbackText:
          "Com suas fotos e dados, golpistas abriram contas e contrataram empréstimos no seu nome. O nome no seu CPF amanheceu sujo.",
        lesson: "Empréstimo no seu nome começa exatamente assim: uma foto sua segurando um documento.",
        damage: 50,
      },
      {
        key: "B",
        text: "Recusar e denunciar a publicação. Empresas sérias não exigem selfie com documento e todos os dados antes de uma entrevista real.",
        correct: true,
        feedbackTitle: "Porta final destrancada!",
        feedbackText:
          "Você denunciou o anúncio e saiu da rede. Semanas depois, o golpe foi notícia: dezenas de vítimas com empréstimos abertos em seu nome.",
        lesson: "Documento + selfie = chave para empréstimos no seu nome. Só envie em processos formais, de empresas comprovadas.",
        damage: 0,
      },
      {
        key: "C",
        text: "Pagar a 'taxa de cadastro' de R$ 29,90 para liberar o acesso ao treinamento.",
        severity: "grave",
        feedbackTitle: "Taxa de golpe paga!",
        feedbackText:
          "Depois dos R$ 29,90, vieram 'taxas' novas: uniforme, certificado, sistema... Vaga de emprego de verdade não cobra nada do candidato. O prejuízo cresceu a cada pagamento.",
        lesson: "Vaga que cobra taxa é golpe. Emprego sério paga você — nunca o contrário.",
        damage: 50,
      },
    ],
  },
];