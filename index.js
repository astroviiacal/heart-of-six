
require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  Events,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  MessageFlags,
  EmbedBuilder
} = require("discord.js");

const questions = require("./questions");
const { sortStudent } = require("./sorting");

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const activeQuizzes = new Map();

client.once(Events.ClientReady, () => {
  console.log("The Heart of Six is online!");
});

client.on(Events.InteractionCreate, async (interaction) => {
  try {

    // START THE ASCENSION CEREMONY
    if (interaction.isChatInputCommand()) {
      if (interaction.commandName !== "ascension") return;

      const quizId = interaction.id;

      activeQuizzes.set(quizId, {
        userId: interaction.user.id,
        answers: [],
        questionIndex: 0
      });

      await interaction.reply(createQuestion(quizId));

      const message = await interaction.fetchReply();

   const collector = message.createMessageComponentCollector({
  time: 1800000
});

      collector.on("collect", async (selection) => {
        const quiz = activeQuizzes.get(quizId);

        // ONLY THE STUDENT WHO STARTED CAN ANSWER
        if (!quiz || selection.user.id !== quiz.userId) {
          await selection.reply({
            content: "✨ This is someone else's Ascension ceremony!",
            flags: MessageFlags.Ephemeral
          });
          return;
        }

        // ACKNOWLEDGE THE ANSWER
        await selection.deferUpdate();

        quiz.answers.push(selection.values[0]);
        quiz.questionIndex++;

        // MOVE TO THE NEXT QUESTION
        if (quiz.questionIndex < questions.length) {
          await message.edit(createQuestion(quizId));
        }

        // COMPLETE THE CEREMONY
        else {
          const result = sortStudent(quiz.answers);

          // DRAMATIC SUSPENSE MESSAGE
          await message.edit({
            content:
              "✨ **THE HEART BEGINS TO AWAKEN** ✨\n\n" +
              "*The ancient artifact glows softly...*\n\n" +
              "The room falls silent as its magic begins to stir.\n\n" +
              "*The Heart is searching for your true affinity...*",
            components: []
          });

          // WAIT THREE SECONDS BEFORE THE REVEAL
          await new Promise(resolve => setTimeout(resolve, 3000));

          // HOUSE INFORMATION
          const houseDetails = {
            Solstice: {
              title: "The Vanguard",
              symbol: "🦁",
              color: 0x7A1F3D,
              colors: "Burgundy and Antique Gold",
              description:
                "You belong among the courageous. Solstice values ambition, leadership, determination, and the strength to face challenges head-on."
            },

            Aether: {
              title: "The Scholars",
              symbol: "🦉",
              color: 0x172A55,
              colors: "Midnight Blue and Silver",
              description:
                "You belong among the curious. Aether values wisdom, creativity, discovery, and the endless pursuit of knowledge."
            },

            Verdant: {
              title: "The Guardians",
              symbol: "🦌",
              color: 0x214D35,
              colors: "Forest Green and Ivory",
              description:
                "You belong among the loyal. Verdant values compassion, perseverance, community, and the desire to protect what matters."
            },

            Nocturne: {
              title: "The Unbound",
              symbol: "🐦‍⬛",
              color: 0x39234F,
              colors: "Deep Violet and Black",
              description:
                "You belong among the independent. Nocturne values individuality, adaptability, resourcefulness, and the courage to forge your own path."
            },

            Elysian: {
              title: "The Empaths",
              symbol: "🦢",
              color: 0xC9879B,
              colors: "Pearl White and Dusty Rose",
              description:
                "You belong among the empathetic. Elysian values intuition, harmony, authenticity, and the power of human connection."
            },

            Ignis: {
              title: "The Renegades",
              symbol: "🔥",
              color: 0xC45A24,
              colors: "Burnt Orange and Teal",
              description:
                "You belong among the resilient. Ignis values innovation, freedom, transformation, and the ability to rise again."
            }
          };

          // GET THE CHOSEN HOUSE
          const house = houseDetails[result.house];

          // CREATE THE HOUSE REVEAL
          const embed = new EmbedBuilder()
            .setColor(house.color)
            .setTitle(
              `${house.symbol} THE HEART HAS CHOSEN ${result.house.toUpperCase()} ${house.symbol}`
            )
            .setDescription(
              `*The ancient artifact has recognized your true affinity.*\n\n` +
              `# ${house.title}\n\n` +
              `${house.description}`
            )
            .addFields({
              name: "House Colors",
              value: house.colors
            })
            .setFooter({
              text: "THE HEART OF SIX • ASCENSION CEREMONY"
            });

          // ANNOUNCE THE FINAL HOUSE
          await message.edit({
            content: "✨ **Your Ascension is complete.** ✨",
            embeds: [embed],
            components: []
          });

          activeQuizzes.delete(quizId);
          collector.stop();
        }
      });

      collector.on("end", () => {
        activeQuizzes.delete(quizId);
      });
    }

  } catch (error) {
    console.error("An error occurred:", error);

    if (!interaction.replied && !interaction.deferred) {
      await interaction.reply({
        content: "Something went wrong during the Ascension ceremony. Please try again.",
        flags: MessageFlags.Ephemeral
      }).catch(console.error);
    }
  }
});

// CREATE EACH QUIZ QUESTION
function createQuestion(quizId) {
  const quiz = activeQuizzes.get(quizId);
  const question = questions[quiz.questionIndex];

  const menu = new StringSelectMenuBuilder()
    .setCustomId(`answer_${quizId}`)
    .setPlaceholder("Choose your answer...")
    .addOptions(
      question.answers.map(answer => ({
        label: answer.text,
        value: answer.house
      }))
    );

  return {
    content:
      `✨ **THE HEART OF SIX** ✨\n\n` +
      `**Reflection ${quiz.questionIndex + 1} of ${questions.length}**\n\n` +
      question.question,
    components: [
      new ActionRowBuilder().addComponents(menu)
    ]
  };
}

// LOG IN
client.login(process.env.DISCORD_TOKEN);
