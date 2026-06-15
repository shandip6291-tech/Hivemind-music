require('dotenv').config();
const { Client, GatewayIntentBits, Partials } = require('discord.js');
const { DisTube } = require('distube');
const { SpotifyPlugin } = require('@distube/spotify');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

const distube = new DisTube(client, {
    emitNewSongOnly: true,
    emitAddSongWhenCreatingQueue: false,
    plugins: [new SpotifyPlugin()]
});

client.once('ready', () => {
    console.log(`💀 BOT IS WEAPONIZED: ${client.user.tag}`);
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;

    if (interaction.commandName === 'play') {
        const query = interaction.options.getString('input');
        if (!interaction.member.voice.channel) return interaction.reply("❌ VC join kar pehle!");
        
        await interaction.deferReply();
        distube.play(interaction.member.voice.channel, query, {
            member: interaction.member,
            textChannel: interaction.channel
        });
        interaction.editReply(`✅ **Searching:** \`${query}\``);
    }
});

client.login(process.env.DISCORD_TOKEN);
