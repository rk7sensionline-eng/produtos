const {
  Client,
  GatewayIntentBits,
  Partials,
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionFlagsBits,
  ChannelType,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
} = require("discord.js");

// ─── CONFIGURAÇÕES ────────────────────────────────────────────────────────────
const TOKEN = process.env.TOKEN;
const EMBED_COLOR = "#e91e8c";
const TICKET_CATEGORY = "🎟️・ticket";
const TICKET_CANAL_ID = "1474035972571136093"; // Canal onde os tickets são criados
const SUPPORT_ROLE_ID = null;

// ─── PRODUTO ──────────────────────────────────────────────────────────────────
const PRODUTO_NOME = "AUXÍLIO ANDROID";
const PRODUTO_DESCRICAO = 
  "Melhore a precisão da sua mira com o melhor auxílio de mira desenvolvido por nós.\n\n" +
  "**Funções do app:**\n\n" +
  "**1 - Aimbot Legit**\nAumenta a precisão da arma em até 90%.\n\n" +
  "**2 - Precisão Avançada**\nDireciona o foco da mira para a cabeça.\n\n" +
  "**3 - Otimização rápida**\nRemover lags e travamentos visuais do seu jogo.";
const PRODUTO_PRECO = 19.99;

// ─── CUPONS (nome: porcentagem de desconto) ───────────────────────────────────
const CUPONS = {
  "PROMO10": 10,   // 10% de desconto
  "VIP20": 20,     // 20% de desconto
  // Adicione mais cupons aqui:
  // "CUPOM": 15,
};
// ─────────────────────────────────────────────────────────────────────────────

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
  partials: [Partials.Channel],
});

client.once("ready", () => {
  console.log(`✅ Bot online como ${client.user.tag}`);
});

// ─── Comando !loja ────────────────────────────────────────────────────────────
client.on("messageCreate", async (message) => {
  if (message.content !== "!loja") return;
  if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
    return message.reply("❌ Apenas administradores podem usar esse comando.");
  }

  await message.delete().catch(() => {});

  const embed = new EmbedBuilder()
    .setAuthor({
      name: "rk7s sensi",
      iconURL: message.guild.iconURL({ dynamic: true }),
    })
    .setTitle(PRODUTO_NOME)
    .setDescription(PRODUTO_DESCRICAO)
    .addFields(
      { name: "💰 Valor à vista", value: `R$ ${PRODUTO_PRECO.toFixed(2)}`, inline: true },
    )
    .setColor(EMBED_COLOR)
    .setFooter({ text: "Copyright © rk7sdev" });

  const comprarBtn = new ButtonBuilder()
    .setCustomId("comprar_produto")
    .setLabel("🛒 Comprar")
    .setStyle(ButtonStyle.Success);

  const cupomBtn = new ButtonBuilder()
    .setCustomId("usar_cupom")
    .setLabel("🎟️ Usar Cupom")
    .setStyle(ButtonStyle.Secondary);

  const row = new ActionRowBuilder().addComponents(comprarBtn, cupomBtn);

  await message.channel.send({ embeds: [embed], components: [row] });
});

// ─── Comando !ticket ──────────────────────────────────────────────────────────
client.on("messageCreate", async (message) => {
  if (message.content !== "!ticket") return;
  if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
    return message.reply("❌ Apenas administradores podem usar esse comando.");
  }

  await message.delete().catch(() => {});

  const embed = new EmbedBuilder()
    .setAuthor({
      name: "rk7s sensi",
      iconURL: message.guild.iconURL({ dynamic: true }),
    })
    .setDescription(
      "**| Informações**\n" +
      "> Olá, se você está lendo isso aqui, provavelmente está precisando de ajuda\n" +
      "> clique no botão abaixo para tirar suas dúvidas\n\n" +
      "Copyright © rk7sdev"
    )
    .setColor(EMBED_COLOR);

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId("ticket_select")
    .setPlaceholder("Selecione uma opção para abrir um ticket!")
    .addOptions([
      {
        label: "Abrir Ticket",
        description: "Clique aqui para abrir um novo ticket.",
        value: "abrir_ticket",
        emoji: "📁",
      },
    ]);

  const row = new ActionRowBuilder().addComponents(selectMenu);

  await message.channel.send({ embeds: [embed], components: [row] });
});

// ─── Interações ───────────────────────────────────────────────────────────────
client.on("interactionCreate", async (interaction) => {

  // ── Botão Comprar ──
  if (interaction.isButton() && interaction.customId === "comprar_produto") {
    await abrirTicket(interaction, `Compra: ${PRODUTO_NOME} — R$ ${PRODUTO_PRECO.toFixed(2)}`);
  }

  // ── Botão Cupom ──
  if (interaction.isButton() && interaction.customId === "usar_cupom") {
    const modal = new ModalBuilder()
      .setCustomId("cupom_modal")
      .setTitle("🎟️ Inserir Cupom de Desconto");

    const cupomInput = new TextInputBuilder()
      .setCustomId("cupom_codigo")
      .setLabel("Digite seu cupom")
      .setStyle(TextInputStyle.Short)
      .setPlaceholder("Ex: PROMO10")
      .setRequired(true);

    modal.addComponents(new ActionRowBuilder().addComponents(cupomInput));
    await interaction.showModal(modal);
  }

  // ── Modal Cupom Submit ──
  if (interaction.isModalSubmit() && interaction.customId === "cupom_modal") {
    const codigo = interaction.fields.getTextInputValue("cupom_codigo").toUpperCase().trim();
    const desconto = CUPONS[codigo];

    if (!desconto) {
      return interaction.reply({ content: "❌ Cupom inválido ou expirado!", ephemeral: true });
    }

    const precoFinal = PRODUTO_PRECO - (PRODUTO_PRECO * desconto / 100);

    await interaction.reply({
      content: `✅ Cupom **${codigo}** aplicado! **${desconto}% de desconto**\n💰 Valor final: **R$ ${precoFinal.toFixed(2)}**\n\nClique em 🛒 Comprar para continuar.`,
      ephemeral: true,
    });
  }

  // ── Select Menu Ticket ──
  if (interaction.isStringSelectMenu() && interaction.customId === "ticket_select") {
    await abrirTicket(interaction, null);
  }

  // ── Fechar Ticket ──
  if (interaction.isButton() && interaction.customId === "fechar_ticket") {
    await interaction.deferReply({ ephemeral: true });
    await interaction.editReply({ content: "🔒 Fechando o ticket em 5 segundos..." });
    setTimeout(async () => {
      await interaction.channel.delete().catch(console.error);
    }, 5000);
  }
});

// ─── Função: Abrir Ticket ─────────────────────────────────────────────────────
async function abrirTicket(interaction, motivo) {
  await interaction.deferReply({ ephemeral: true });

  const guild = interaction.guild;
  const member = interaction.member;
  const nomeCanal = `ticket-${member.user.username.toLowerCase().replace(/\s/g, "-")}`;

  const existing = guild.channels.cache.find(
    (c) => c.name === nomeCanal && c.type === ChannelType.GuildText
  );

  if (existing) {
    return interaction.editReply({
      content: `❌ Você já possui um ticket aberto: ${existing}`,
    });
  }

  let category = guild.channels.cache.find(
    (c) => c.name === TICKET_CATEGORY && c.type === ChannelType.GuildCategory
  );

  if (!category) {
    category = await guild.channels.create({
      name: TICKET_CATEGORY,
      type: ChannelType.GuildCategory,
    });
  }

  const permissionOverwrites = [
    { id: guild.id, deny: [PermissionFlagsBits.ViewChannel] },
    {
      id: member.id,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
      ],
    },
  ];

  if (SUPPORT_ROLE_ID) {
    permissionOverwrites.push({
      id: SUPPORT_ROLE_ID,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
      ],
    });
  }

  const ticketChannel = await guild.channels.create({
    name: nomeCanal,
    type: ChannelType.GuildText,
    parent: category.id,
    permissionOverwrites,
  });

  const ticketEmbed = new EmbedBuilder()
    .setAuthor({
      name: "rk7s sensi",
      iconURL: guild.iconURL({ dynamic: true }),
    })
    .setDescription(
      `Olá ${member}, obrigado por entrar em contato!\n\n` +
      (motivo ? `📦 **Pedido:** ${motivo}\n\n` : "") +
      "Nossa equipe irá te atender em breve.\n\n" +
      "Copyright © rk7sdev"
    )
    .setColor(EMBED_COLOR)
    .setTimestamp();

  const closeBtn = new ButtonBuilder()
    .setCustomId("fechar_ticket")
    .setLabel("Fechar Ticket")
    .setEmoji("🔒")
    .setStyle(ButtonStyle.Danger);

  const btnRow = new ActionRowBuilder().addComponents(closeBtn);

  await ticketChannel.send({
    content: `${member}`,
    embeds: [ticketEmbed],
    components: [btnRow],
  });

  await interaction.editReply({
    content: `✅ Ticket aberto! ${ticketChannel}`,
  });
}

client.login(TOKEN);
