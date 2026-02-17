require("dotenv").config();
const {
  Client,
  GatewayIntentBits,
  Collection,
  REST,
  Routes,
} = require("discord.js");
const axios = require("axios");

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages],
});

client.commands = new Collection();

const comandos = [
  {
    name: "vagas",
    description: "Pesquisa vagas de programação no Brasil",
    options: [
      {
        name: "cargo",
        type: 3, // STRING
        description: "Ex: programador, junior, react",
        required: true,
      },
    ],
  },
];

client.once("ready", async () => {
  const rest = new REST().setToken(process.env.BOT_TOKEN);
  try {
    await rest.put(Routes.applicationCommands(client.user.id), {
      body: comandos,
    });
    console.log("Comandos registrados!");
  } catch (error) {
    console.error(error);
  }
  console.log(`${client.user.tag} online!`);
});

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === "vagas") {
    const cargo = interaction.options.getString("cargo");

    await interaction.deferReply(); // Para respostas longas

    try {
      const response = await axios.get(
        `https://api.codante.io/jobs?search=${encodeURIComponent(cargo)}`,
      );
      const vagas = response.data.slice(0, 5); // Top 5 vagas

      if (vagas.length === 0) {
        return interaction.editReply(
          'Nenhuma vaga encontrada. Tente "programador" ou "junior".',
        );
      }

      let msg = `**Vagas para "${cargo}"** (fonte: Codante.io) [web:22]:\n\n`;
      vagas.forEach((vaga, i) => {
        msg += `${i + 1}. **${vaga.title}** - ${vaga.company}\n   Local: ${vaga.location}\n   Salário: ${vaga.salary || "Não informado"}\n   Link: ${vaga.url || "API sem link"}\n\n`;
      });
      interaction.editReply(msg);
    } catch (error) {
      interaction.editReply("Erro ao buscar vagas. Tente novamente!");
      console.error(error);
    }
  }
});

client.login(process.env.BOT_TOKEN);
