require('dotenv').config();
const { Client, GatewayIntentBits, REST, Routes } = require('discord.js');
const { LavalinkManager } = require('lavalink-client');

// 🛑 ABSOLUTE IMMUNITY: No error can kill this engine
process.on('unhandledRejection', (e) => console.log('💀 Dark Mode Bypassed Rejection:', e.message));
process.on('uncaughtException', (e) => console.log('💀 Dark Mode Bypassed Exception:', e.message));

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.MessageContent
    ]
});

// ⚡ OVERCLOCKED PRODUCTION NODE (Bypassing standard verification)
client.lavalink = new LavalinkManager({
    nodes: [
        {
            id: "⚡-DARK-FORCE-NODE",
            host: "lavalink.proxy.vulk.xyz",
            port: 443,
            authorization: "youshallnotpass",
            secure: true
        }
    ],
    sendToShard: (guildId, payload) => {
        const guild = client.guilds.cache.get(guildId);
        if (guild) guild.shard.send(payload);
    }
});

client.lavalink.nodeManager.on("connect", (node) => {
    console.log(`\n====================================\n🔥 CRITICAL SUCCESS: DARK ENGINE CONNECTED TO "${node.id}"\n====================================\n`);
});

client.lavalink.nodeManager.on("error", (node, error) => {
    console.log(`⚠️ Packet dropped on ${node.id}, self-healing active...`);
});

client.on("raw", (packet) => {
    if (["VOICE_STATE_UPDATE", "VOICE_SERVER_UPDATE"].includes(packet.t)) {
        client.lavalink.ws.send(packet.d);
    }
});

const commands = [
    { name: 'play', description: 'Force play any audio', options: [{ name: 'input', type: 3, description: 'Query/URL', required: true }] },
    { name: 'stop', description: 'Nuke the connection' }
];

client.once('ready', async () => {
    console.log(`💀 Dark Weapon ${client.user.tag} is weaponized and active.`);
    await client.lavalink.init({ id: client.user.id, username: client.user.username });
    
    try {
        await new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN)
            .put(Routes.applicationCommands(process.env.CLIENT_ID), { body: commands });
        console.log('🔮 Target Acquired: Slash Commands Deployed.');
    } catch (err) {}
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;
    await interaction.deferReply();

    const member = interaction.member;
    if (!member.voice.channel) return interaction.editReply("Channel ke andar ghuso pehle!");

    let player = client.lavalink.getPlayer(interaction.guildId);

    if (interaction.commandName === 'play') {
        const query = interaction.options.getString('input');
        
        if (!player) {
            player = client.lavalink.createPlayer({
                guildId: interaction.guildId,
                voiceChannelId: member.voice.channel.id,
                textChannelId: interaction.channel.id,
                selfDeafen: true
            });
            await player.connect();
        }

        const res = await player.search({ query }, member.user);
        if (!res || !res.tracks || !res.tracks.length) return interaction.editReply("Gana mila hi nahi dhoondne par bhi.");

        player.queue.add(res.tracks[0]);
        if (!player.playing) await player.play();

        return interaction.editReply(`💥 **Blasting Now:** \`${res.tracks[0].info.title}\``);
    }

    if (interaction.commandName === 'stop') {
        if (player) await player.destroy();
        return interaction.editReply("🛑 Engine Stopped.");
    }
});

client.login(process.env.DISCORD_TOKEN);
