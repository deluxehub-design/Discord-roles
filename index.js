
require("dotenv").config();

const {
    Client,
    GatewayIntentBits,
    PermissionFlagsBits,
    SlashCommandBuilder
} = require("discord.js");

const client = new Client({
    intents: [GatewayIntentBits.Guilds]
});

// ORIGIN SMP OFFICIAL ROLES
const roles = [
    // STAFF & MANAGEMENT
    { name: "👑 Owner", color: "#FFD700", hoist: true },
    { name: "💎 Director", color: "#9B59B6", hoist: true },
    { name: "🛡️ Administrator", color: "#E74C3C", hoist: true },
    { name: "⚔️ Moderator", color: "#3498DB", hoist: true },
    { name: "🎧 Support Team", color: "#00FFFF", hoist: true },
    { name: "💻 Developer", color: "#2ECC71", hoist: true },

    // COMMUNITY & SURVIVAL
    { name: "🏆 Veteran", color: "#F1C40F" },
    { name: "💜 Survivor", color: "#9B59B6" },
    { name: "💀 Eliminated", color: "#555555" },
    { name: "🌱 Newcomer", color: "#2ECC71" },
    { name: "✅ Verified", color: "#3498DB" },
    { name: "🤖 Bot", color: "#808080" },

    // SPECIAL COMMUNITY ROLES
    { name: "🥇 First Generation", color: "#FFD700" },
    { name: "💠 Early Supporter", color: "#00CED1" },
    { name: "🏅 Event Champion", color: "#E67E22" },
    { name: "🎥 Content Creator", color: "#E74C3C" },
    { name: "📡 Streamer", color: "#9B59B6" },
    { name: "🏗️ Builder", color: "#2ECC71" },
    { name: "🧭 Explorer", color: "#3498DB" },
    { name: "🌟 Legend", color: "#F1C40F" },

    // NOTIFICATION ROLES
    { name: "📢 Announcements", color: "#F1C40F" },
    { name: "🎉 Events", color: "#E67E22" },
    { name: "⚔️ Survival Updates", color: "#9B59B6" },
    { name: "💀 Death Announcements", color: "#555555" },
    { name: "🏆 Leaderboard Updates", color: "#F1C40F" },
    { name: "🎮 Gaming Notifications", color: "#3498DB" },

    // VOICE ROLES
    { name: "🎙️ Voice Verified", color: "#00CED1" },
    { name: "🔊 Voice Access", color: "#3498DB" },
    { name: "🎵 Music Listener", color: "#9B59B6" },
    { name: "🎮 Gaming Voice", color: "#2ECC71" }
];

client.once("ready", async () => {
    console.log(`Logged in as ${client.user.tag}`);

    const guild = await client.guilds.fetch(process.env.GUILD_ID);

    await guild.commands.create(
        new SlashCommandBuilder()
            .setName("import-origin-roles")
            .setDescription("Import the official Origin SMP Discord roles")
            .setDefaultMemberPermissions(
                PermissionFlagsBits.Administrator
            )
            .toJSON()
    );

    console.log("Origin SMP role import command registered.");
});

client.on("interactionCreate", async interaction => {
    if (!interaction.isChatInputCommand()) return;
    if (interaction.commandName !== "import-origin-roles") return;

    if (!interaction.memberPermissions.has(
        PermissionFlagsBits.Administrator
    )) {
        return interaction.reply({
            content: "❌ You need Administrator permission.",
            ephemeral: true
        });
    }

    await interaction.deferReply({ ephemeral: true });

    const guild = interaction.guild;
    const existingRoles = await guild.roles.fetch();

    let created = 0;
    let skipped = 0;
    let failed = [];

    for (const roleData of roles) {
        try {
            const existing = existingRoles.find(
                role => role.name === roleData.name
            );

            if (existing) {
                skipped++;
                continue;
            }

            await guild.roles.create({
                name: roleData.name,
                color: roleData.color,
                hoist: roleData.hoist ?? false,
                mentionable: false,
                reason: "Origin SMP official role setup"
            });

            created++;

        } catch (error) {
            console.error(`Failed: ${roleData.name}`, error.message);
            failed.push(roleData.name);
        }
    }

    await interaction.editReply({
        content:
            `💜 **ORIGIN SMP ROLE IMPORT COMPLETE**\n\n` +
            `✅ Created: **${created}**\n` +
            `⏭️ Already existed: **${skipped}**\n` +
            `❌ Failed: **${failed.length}**\n\n` +
            (failed.length
                ? `Failed roles:\n${failed.join("\n")}`
                : "All missing roles were imported successfully!")
    });
});

client.login(process.env.DISCORD_TOKEN);
