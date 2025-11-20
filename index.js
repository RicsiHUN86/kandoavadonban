require("dotenv").config();
const {
    Client,
    GatewayIntentBits,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} = require("discord.js");
const Aternos = require("aternos");

// ─────────────────────────────────────────
//        DISCORD BOT INDÍTÁSA
// ─────────────────────────────────────────

const client = new Client({
    intents: [GatewayIntentBits.Guilds]
});

client.once("ready", async () => {
    console.log(`Bot bejelentkezett mint: ${client.user.tag}`);

    const channel = await client.channels.fetch(process.env.CHANNEL_ID);

    if (!channel) {
        console.error("A CHANNEL_ID hibás vagy nem található.");
        return;
    }

    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId("start_server")
            .setLabel("Aternos szerver indítása")
            .setStyle(ButtonStyle.Success)
    );

    await channel.send({
        content: "🟢 **Aternos vezérlés**\nKattints a gombra a szerver indításához:",
        components: [row]
    });

    console.log("A gomb ki lett küldve.");
});

// ─────────────────────────────────────────
//        GOMB KEZELÉSE
// ─────────────────────────────────────────

client.on("interactionCreate", async (interaction) => {
    if (!interaction.isButton()) return;

    if (interaction.customId === "start_server") {
        await interaction.reply({
            content: "⏳ A szerver indítása folyamatban...",
            ephemeral: true
        });

        try {
            // Aternos API cookie-val
            const account = new Aternos({
                cookies: {
                    ATERNOS_SESSION: process.env.ATERNOS_SESSION,
                    ATERNOS_USERNAME: process.env.ATERNOS_USERNAME
                }
            });

            const servers = await account.getServers();
            const server = servers[0];

            console.log("Aternos szerver indítása…");
            await server.start();

            await interaction.editReply("✅ A szerver indítása elindult!");
        } catch (err) {
            console.error(err);
            await interaction.editReply(
                "❌ Hiba történt. Ellenőrizd a cookie-kat vagy a logot."
            );
        }
    }
});

// ─────────────────────────────────────────
//        BOT TOKENNEL BELÉPÉS
// ─────────────────────────────────────────

client.login(process.env.TOKEN);
