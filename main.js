import { Client, GatewayIntentBits, EmbedBuilder } from 'discord.js'
import 'dotenv/config'
import fs from 'fs'
import Ffmpeg from 'fluent-ffmpeg';
import { menu_array, find_list } from './find_menu.js'
import stiker_handle from './handle/stiker_handle.js'
import { stiker, img, vid, game, cari_anim, pulsa, vcr, topup, char, cek } from './menu_array.js'
import format from './handle/format_buffer.js'
import create_stiker from './handle/create_stiker.js'
import get_surah from './islamic_dataset/quran.js';
import get_audio from './islamic_dataset/audio_surah.js';
import get_time from './islamic_dataset/solat_schedule.js';
import img_handle from './handle/img_handle.js';
import create_img from './handle/create_img.js';
import get_musik from './handle/get_music.js';
import get_lirik from './handle/get_lyrc.js';
import get_vidio from './handle/get_vidio.js';
import get_info from './handle/info_anim_handle.js';
import search_Anime from './handle/search_anime.js';
import gemini from './handle/gemini.js';
import anime_chat from './handle/anime_chat.js';
import handle_cek from './handle/cek_handle.js';
import audiomaker from './handle/get_audio.js';
import generateImage from './handle/get_img.js';
import { verify, url_banner, nameBot } from './verif.js';
import menu from './menu.js';

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.MessageContent,
    ],
});
client.once('ready', () => {
    console.log(`Siap! Login sebagai ${client.user.tag}`);
});
client.on('messageCreate', async (message) => {
    const indexGuild = verify(message.guildId)
    if (indexGuild === false) return 
    if (message.author.bot) return;

    const msg = message.content;
    if (msg === '.menu') {
        console.log(`memproses pesan: ${msg}`)
        try {
            await message.reply({
                content: menu(nameBot(indexGuild)),
                files: [url_banner(indexGuild)]
            })
        } catch (error) {
            console.error(error)
        }
    }

    const find_menu = menu_array.find(m => m === msg)
    if (find_menu) {
        console.log(`memproses pesan: ${msg}`)
        try {
            await message.reply(fs.readFileSync(
                find_list(msg), 'utf-8'
            ))
        } catch (error) {
            console.error(error)
        }
    }

    if (msg.startsWith('.makepolling')) {
        console.log(`memproses pesan: ${msg}`)
        try {
            const content = msg.replace('.makepolling', '').trim();
            if (!content) return message.reply('❌ Format salah!\nContoh: *.makepolling Warna | Merah🍎/oren🍊/ungu🍇*');
            const [judul, opsi] = content.split('|');
            if (!judul || !opsi) return message.reply("❌ Gunakan tanda | untuk memisahkan judul dan pilihan.");
            const choices = opsi.split('/').map(v => v.trim()).filter(v => v !== '');
            if (choices.length < 2) return message.reply('❌ Berikan minimal 2 pilihan jawaban!');
            if (choices.length > 10) return message.reply('❌ Maksimal 10 pilihan jawaban!');
            const pollAnswers = choices.map(choice => {
                const emojiMatch = choice.match(/\p{Extended_Pictographic}/gu);
                const emoji = emojiMatch ? emojiMatch[0] : null;
                const cleanText = choice.replace(/\p{Extended_Pictographic}/gu, "").trim();
                return {
                    text: cleanText,
                    emoji: emoji
                };
            });
            await message.reply({
                poll: {
                    question: { text: judul.trim() },
                    answers: pollAnswers,
                    duration: 24,
                    allowMultiselect: false
                }
            });

        } catch (error) {
            console.error(error);
            message.reply('⚠️ Terjadi kesalahan saat membuat poling.');
        }
    }
    if (msg === '.tagall') {
        console.log(`memproses pesan: ${msg}`)
        try {
            await message.reply({
                content: '@everyone',
                allowedMentions: { parse: ['everyone'] }
            });
        } catch (error) {
            console.error(error)
        }
    }
    if (msg === '.member') {
        console.log(`memproses pesan: ${msg}`)
        console.log(message.guild)
        try {
            const members = await message.guild.members.fetch();
            let mentionString = "";
            members.forEach(member => {
                if (!member.user.bot) {
                    mentionString += `<@${member.id}> `;
                }
            });
            if (mentionString.length > 2000) {
                return message.reply("❌ Gagal: Terlalu banyak member untuk di-tag satu per satu.");
            }
            message.reply(`📌 Daftar anggota:\n${mentionString}`);
        } catch (error) {
            console.error(error);
        }
    }
    if (msg === '.linkserver') {
        console.log(`memproses pesan: ${msg}`)
        try {
            const invite = await message.channel.createInvite({
                maxAge: 0,
                maxUses: 0
            });
            message.reply(`Ini link invite server ini: ${invite.url}`);
        } catch (error) {
            console.error(error);
            message.reply("❌ Bot tidak memiliki izin `CREATE_INSTANT_INVITE`.");
        }
    }
    if (msg === '.time') {
        console.log(`memproses pesan: ${msg}`)
        try {
            const now = new Date();
            const waktuWIB = new Intl.DateTimeFormat("id-ID", {
                timeZone: "Asia/Jakarta",
                dateStyle: "full",
                timeStyle: "medium"
            }).format(now);
            message.reply(waktuWIB)
        }
        catch (error) {
            console.error(error)
        }
    }
    if (msg === '.ppserver') {
        console.log(`memproses pesan: ${msg}`)
        try {
            const iconUrl = message.guild.iconURL({
                dynamic: true,
                size: 1024
            });
            if (!iconUrl) {
                return message.reply("❌ Server ini tidak memiliki foto profil (icon).");
            }
            message.reply({
                content: `🖼️ **Icon Server ${message.guild.name}**`,
                files: [iconUrl]
            });
        } catch (error) {
            console.error(error)
        }
    }
    if (msg === '.serverinfo') {
        console.log(`memproses pesan: ${msg}`)
        try {
            const guild = message.guild;

            const embed = new EmbedBuilder()
                .setColor(0x5865F2)
                .setTitle(`Info Server: ${guild.name}`)
                .setThumbnail(guild.iconURL({ dynamic: true }))
                .addFields(
                    { name: '📝 Nama Server', value: guild.name, inline: true },
                    { name: '🆔 Server ID', value: guild.id, inline: true },
                    { name: '👥 Total Member', value: `${guild.memberCount} anggota`, inline: true },
                    { name: '📖 Deskripsi', value: guild.description || "Server ini tidak memiliki deskripsi resmi." },
                    { name: '📅 Dibuat Pada', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:R>`, inline: true }
                )
                .setFooter({ text: `Requested by ${message.author.username}` });

            message.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error)
        }
    }

    const stiker_msg = stiker.find(p => p === msg)
    if (stiker_msg) {
        console.log(`memproses pesan: ${msg}`)
        try {
            const res = await stiker_handle(msg)
            if (!res) return message.reply('!stiker tidak di temukan')
            const stiker = await message.guild.stickers.create({
                file: res,
                name: 'from bot',
                tags: 'from lucas',
                description: 'Stiker buatan bot'
            })
            await message.reply({ stickers: [stiker.id] })
            console.log('berhasil membuat stikers')
        } catch (error) {
            console.error(error)
        }
    }

    if (msg === '.img2stiker') {
        try {
            if (message.attachments.size > 0) {
                const image = message.attachments.first();
                if (image.contentType?.startsWith('image/')) {
                    console.log('mengunduh gambar...');
                    const buffer = await format(image.url)
                    console.log('membuat gambar.....');
                    const stiker = await message.guild.stickers.create({
                        file: buffer,
                        name: 'from bot',
                        tags: 'lucas',
                        description: 'Stiker buatan bot'
                    })
                    await message.reply({ stickers: [stiker] })
                    console.log('berhasil mengirim stiker');
                } else {
                    await message.reply("itu bukan file gambar.!");
                }
            } else {
                await message.reply("Kirim gambar nya!, Kamu harus upload gambar bareng sama pesan `.img2stiker`.");
            }
        } catch (error) {
            console.error(error)
            message.reply("Gagal membuat stiker. Pastikan gambar formatnya PNG/JPG dan ukuran file tidak terlalu besar.");
        }
    }
    if (msg.startsWith('.text2stiker')) {
        console.log(`memproses pesan: ${msg}`)
        try {
            const isiteks = msg.replace('.text2stiker', '').trim();
            if (!isiteks) return await message.reply("Masukkan teksnya! Contoh: .teks2stiker Teks/baris2/baris3");
            const stikerBuffer = await create_stiker(isiteks)
            console.log('membuat gambar.....');
            const stiker = await message.guild.stickers.create({
                file: stikerBuffer,
                name: 'from bot',
                tags: 'lucas',
                description: 'Stiker buatan bot'
            })
            await message.reply({ stickers: [stiker] })
            console.log('berhasil mengirim stiker');
        } catch (error) {
            console.error(error)
            message.reply("Gagal membuat stiker. Pastikan gambar formatnya PNG/JPG dan ukuran file tidak terlalu besar.");
        }
    }
    if (msg === '.vidio2stiker') {
        console.log(`memproses pesan: ${msg}`)
        try {
            const attachment = message.attachments.first();
            if (!attachment || !attachment.contentType?.startsWith('video/')) {
                return message.reply("Kirim video bareng perintah `.vidio2stiker`!");
            }
            const inputPath = `./temp_${attachment.name}`;
            const outputPath = `./stiker_${Date.now()}.png`;
            console.log('Mengunduh video...');
            const response = await fetch(attachment.url);
            const buffer = Buffer.from(await response.arrayBuffer());
            fs.writeFileSync(inputPath, buffer);
            console.log('Memproses video ke APNG...');
            Ffmpeg(inputPath)
                .setStartTime('00:00:00')
                .setDuration(2)
                .outputOptions([
                    "-f apng",
                    "-plays 0",
                    "-q:v 1",
                    "-compression_level 10",
                    "-an",
                    "-preset default",
                    "-vf", "scale=320:320:force_original_aspect_ratio=decrease,pad=320:320:(320-iw)/2:(320-ih)/2:color=0x00000000,fps=6,split[s0][s1];[s0]palettegen=reserve_transparent=on[p];[s1][p]paletteuse"
                ])
                .on('end', async () => {
                    const finalBuffer = fs.readFileSync(outputPath);
                    console.log(finalBuffer.length)
                    if (finalBuffer.length > 512000) {
                        message.reply("Video terlalu berat! Hasil konversi lebih dari 512KB.");
                    } else {
                        const stiker = await message.guild.stickers.create({
                            file: finalBuffer,
                            name: 'animated bot',
                            tags: 'lucas',
                            description: 'Stiker bergerak'
                        });
                        await message.reply({ stickers: [stiker] });
                        console.log('Stiker berhasil terkirim');
                    }
                    fs.unlinkSync(inputPath);
                    fs.unlinkSync(outputPath);
                })
                .on('error', (err) => {
                    console.error(err);
                    message.reply("Gagal memproses video.");
                })
                .save(outputPath);

        } catch (error) {
            console.error(error);
            message.reply("Terjadi kesalahan teknis.");
        }
    }

    //islami menu 
    if (msg.startsWith('.kisahnabi')) {
        console.log(`memproses pesan: ${msg}`)
        try {
            const isiTeks = msg.replace('.kisahnabi', '').trim().toLowerCase();
            if (!isiTeks) return message.reply("Ketik nama nabi! contoh: `.kisahnabi adam` ");

            const dataJson = JSON.parse(fs.readFileSync('./islamic_dataset/islamic_dataset.json', 'utf-8'));
            const data_nabi = dataJson.prophet_story[isiTeks];
            if (!data_nabi) return message.reply(`Data nabi "${isiTeks}" tidak ditemukan.`);

            const format = `✨ **Kisah ${data_nabi.nama}** ✨\n\n` +
                `📍 **Tempat Lahir:** ${data_nabi.tempat_lahir}\n` +
                `⏳ **Usia:** ${data_nabi.usia}\n` +
                `🛡️ **Mukjizat:** ${data_nabi.mukjizat}\n\n` +
                `📖 **Kisah:** \n${data_nabi.kisah_lengkap}`;

            await message.reply(format);
        } catch (error) {
            console.error(error)
        }
    }
    if (msg.startsWith('.asmaulhusna')) {
        console.log(`memproses pesan: ${msg}`)
        try {
            const isiTeks = msg.replace('.asmaulhusna', '').trim();
            const index = parseInt(isiTeks);

            if (!isiTeks || isNaN(index) || index < 1 || index > 99) {
                return message.reply("Ketik urutannya! Contoh: **.asmaulhusna 10** (Pilih angka 1 - 99)");
            }

            const json = JSON.parse(fs.readFileSync('./islamic_dataset/islamic_dataset.json', 'utf-8'));
            const asmaulhusna = json.asmaul_husna[isiTeks];

            if (!asmaulhusna) return message.reply("Data tidak ditemukan.");

            const format = `✨ **Asmaul Husna Ke-${isiTeks}** ✨\n\n` +
                `**Nama:** ${asmaulhusna.nama}\n` +
                `**Arab:** ${asmaulhusna.arab}\n` +
                `**Arti:** ${asmaulhusna.arti}\n\n` +
                `**Deskripsi:** \n${asmaulhusna.deskripsi}`;
            await message.reply(format);
        } catch (error) {
            console.error(error)
        }
    }
    if (msg === ".quotesislami") {
        console.log(`memproses pesan: ${msg}`)
        try {
            const json = JSON.parse(fs.readFileSync('./islamic_dataset/islamic_dataset.json', 'utf-8'));
            const allQuotes = json.quotes[0];
            const angka_random = Math.floor(Math.random() * 7) + 1;
            const quoteText = allQuotes[angka_random.toString()];
            if (!quoteText) return message.reply("Data tidak ditemukan.");
            await message.reply(`✨ **Quotes hari ini**\n\n"${quoteText}"`);
        } catch (error) {
            console.error(error)
        }
    }
    if (msg.startsWith('.alquran')) {
        console.log(`memproses pesan: ${msg}`)
        try {
            const isiTeks = msg.replace('.alquran', '').trim();
            if (!isiTeks) return message.reply("Ketik nama surah! Contoh: `.alquran alfatihah` ");
            const hasilQuran = await get_surah(isiTeks);
            if (hasilQuran.length > 2000) return message.reply(`Maaf surah **${isiTeks}** Terlalu panjang .`);
            if (!hasilQuran) return message.reply(`Surah **${isiTeks}** tidak ditemukan.`);
            await message.reply(hasilQuran);
        } catch (error) {
            console.error(error)
        }
    }
    if (msg.startsWith('.audiosurah')) {
        console.log(`memproses pesan: ${msg}`)
        try {
            const isiTeks = msg.replace('.audiosurah', '').trim();
            if (!isiTeks) return message.reply("Ketik nama surah! Contoh: `.audiosurah alfatihah` ");

            const urlAudio = await get_audio(isiTeks);
            if (!urlAudio) return message.reply(`Audio surah **${isiTeks}** tidak ditemukan.`);

            await message.reply({
                content: `Ini adalah audio untuk surah **${isiTeks}**`,
                files: [urlAudio]
            });
        } catch (error) {
            console.error(error)
        }
    }
    if (msg === '.jadwalsholat') {
        console.log(`memproses pesan: ${msg}`)
        try {
            const time = await get_time();
            await message.reply(time);
        } catch (error) {
            console.error(error)
        }
    }

    //img menu
    const img_ms = img.find(p => msg.startsWith(p))
    if (img_ms) {
        console.log(`memproses pesan: ${msg}`)
        try {
            const result = await img_handle(img_ms);
            await message.reply({
                files: [result]
            })
        } catch (error) {
            console.error(error)
        }
    }
    if (msg.startsWith('.teks2img')) {
        console.log(`memproses pesan: ${msg}`)
        try {
            const isiteks = msg.replace('.teks2img', '').trim();
            if (!isiteks) return message.reply("Masukkan teksnya! Contoh: .teks2img Teks/baris2/baris3")
            const buffer = await create_img(isiteks);

            await message.reply({
                files: [buffer]
            })
        } catch (error) {
            console.error(error)
        }
    }
    //musik menu
    if (msg.startsWith('.carimsk')) {
        console.log(`memproses pesan: ${msg}`)
        try {
            const name_musik = msg.replace('.carimsk', '').trim();
            if (!name_musik) return message.reply("Ketik nama lagu, contoh: .carimsk ghost")
            const musik = await get_musik(name_musik)
            if (!musik) return message.reply('tidak menemukan lagu yang anda cari')
            await message.reply({
                files: [musik]
            })
        } catch (error) {
            console.log(error)
        }
    }
    if (msg.startsWith('.carilirik')) {
        console.log(`memproses pesan: ${msg}`)
        try {
            const name_musik = msg.replace('.carilirik', '').trim();
            if (!name_musik) return message.reply("Ketik nama lagu, contoh: .carilirik ghost")
            const lirik = await get_lirik(name_musik);
            if (!lirik) return message.reply('tidak menemukan lagu yang anda cari')
            await message.reply(lirik)
        } catch (error) {
            console.log(error)
        }
    }
    // vidio menu
    const vid_ms = vid.find(p => msg.startsWith(p))
    if (vid_ms) {
        console.log(`memproses pesan: ${msg}`)
        try {
            const vidio = await get_vidio(vid_ms)
            await message.reply({
                files: [vidio]
            })
        } catch (error) {
            console.error(error)
        }
    }

    //game menu
    const game_ms = game.find(p => p.game === msg)
    if (game_ms) {
        console.log(`memproses pesan: ${msg}`)
        try {
            const name_game = game_ms.game.replace('.', '').trim();
            await message.reply(`Silahkan klik link di bawah ini untuk memainkan game *${name_game}*\n${game_ms.link}`);

        } catch (error) {
            console.error(error)
        }
    }
    //anime 
    if (msg.startsWith('.carianime')) {
        console.log(`memproses pesan: ${msg}`)
        try {
            const isiTeks = msg.replace('.carianime', '').trim();
            if (!isiTeks) return await message.reply("Contoh: .carianime solo leveling");
            const data = await search_Anime(isiTeks);
            if (!data) return await message.reply("Anime tidak ditemukan.");
            const animeEmbed = new EmbedBuilder()
                .setColor(0x0099FF)
                .setTitle(`🎬 ANIME INFORMATION`)
                .setThumbnail(data.poster)
                .addFields(
                    { name: '🇯🇵 Judul', value: data.title || '-', inline: true },
                    { name: '🇺🇸 English', value: data.english || '-', inline: true },
                    { name: '⭐ Score', value: String(data.score), inline: true },
                    { name: '📊 Status', value: data.status, inline: true },
                    { name: '🏷️ Genre', value: data.genres.join(', '), inline: false },
                    { name: '📺 Streaming Resmi', value: data.link, inline: false },
                    { name: '🔔 Info', value: data.nextepi ? `Eps ${data.nextepi} akan tayang.` : 'Sudah Tamat.' }
                )
                .setDescription(`**📖 Sinopsis:**\n*${data.description.substring(0, 1000)}...*`) // Batasi karakter agar tidak error
                .setImage(data.poster);
            await message.reply({ embeds: [animeEmbed] });
        } catch (err) {
            console.error(err);
            await message.reply('Terjadi kesalahan sistem.');
        }
    }
    const info_anim_ms = cari_anim.find(c => msg.startsWith(c.msg))?.msg;
    if (info_anim_ms) {
        console.log(`memproses pesan: ${msg}`)
        try {
            const isiTeks = msg.replace(info_anim_ms, '').trim();
            if (!isiTeks) return await message.reply(`Ketik nama anime! contoh nya: ${info_anim_ms} naruto`);
            const answer = await get_info(msg.replace(isiTeks, '').trim(), isiTeks);
            if (!answer) return await message.reply('Anime tidak ditemukan!');

            await message.reply(answer);
            console.log('Jawaban berhasil dikirim!');
        } catch (err) {
            console.error(err);
            await message.reply('Gagal membuat jawaban.');
        }
    }
    if (msg === '.chatanime') {
        console.log(`memproses pesan: ${msg}`)
        try {
            message.reply(fs.readFileSync('./list/chatanime.txt', 'utf-8'))
        } catch (error) {
            console.error(error)
        }
    }
    //top up
    const user_name = message.author.username;
    const sender_id = message.author.id;
    const adminId = '1206171864657952802';
    const prosesTransaksi = async (item, jenis, namaItem) => {
        try {
            await message.reply({
                content: `Halo <@${sender_id}>, permintaan ${jenis} kamu sudah diteruskan ke Admin. Silahkan cek DM kamu.`
            });
            await message.author.send({
                content: `Halo ${user_name}, permintaan ${jenis} *${namaItem}* kamu sedang diproses oleh Admin. Tunggu sebentar ya.`
            });

            const admin = await client.users.fetch(adminId);
            const infoUntukAdmin = `**NOTIFIKASI TOP UP**\n\n` +
                `👤 Nama: ${user_name}\n` +
                `🆔 ID Discord: ${sender_id}\n` +
                `💬 Pesan: Ingin melakukan ${jenis} ${namaItem}.\n\n` +
                `Silahkan hubungi user tersebut: <@${sender_id}>`;
            await admin.send({ content: infoUntukAdmin });
        } catch (err) {
            console.error(err);
            message.channel.send('Terjadi kesalahan sistem (mungkin DM kamu tertutup).');
        }
    };
    const tp_ms = topup.find(p => p.msg === msg);
    if (tp_ms) return prosesTransaksi(tp_ms, 'top up game', tp_ms.game);
    const puls_ms = pulsa.find(p => p.msg === msg);
    if (puls_ms) return prosesTransaksi(puls_ms, 'top up pulsa', puls_ms.puls);
    const vcr_ms = vcr.find(p => p.msg === msg);
    if (vcr_ms) return prosesTransaksi(vcr_ms, 'pembelian voucher', vcr_ms.value);

    //chat ai menu
    if (msg.startsWith('.chatai')) {
        console.log(`memproses pesan: ${msg}`)
        try {
            const isiteks = msg.replace('.chatai', '').trim();
            if (!isiteks) return message.reply('ketik pertanyaan! contoh: .chatai ini hari apa?')
            const answer = await gemini(isiteks);
            await message.reply(answer)
        } catch (error) {
            console.error(error)
        }
    }
    //chat anime menu
    const anim_ms = char.find(c => msg.startsWith(c))
    if (anim_ms) {
        console.log(`memproses pesan: ${msg}`)
        try {
            const isiteks = msg.replace(anim_ms, '').trim();
            if (!isiteks) return message.reply(`Tanyakan sesuatu! contoh: ${anim_ms} besok hari apa?`)
            const answer = await anime_chat(isiteks, anim_ms.replace('.', '').trim())
            const result_answer = answer.length > 1965 ? answer.slice(0, 1965) + ' ....(teks terlalu panjnag)' : answer;
            await message.reply(result_answer)
        } catch (error) {
            console.error(error)
        }
    }

    //cek 
    const cek_ms = cek.find(p => msg.startsWith(p))
    if (cek_ms) {
        console.log(`memproses pesan: ${msg}`)
        try {
            const nama = msg.replace(cek_ms, '').trim();
            if (!nama) return message.reply(`ketik nama mu! contoh: ${cek_ms} budi`)
            await message.reply(handle_cek(cek_ms, nama))
        } catch (eror) {
            console.error(eror)
        }
    }
    //audio maker
    if (msg.startsWith('.audiomaker')) {
        console.log(`memproses pesan: ${msg}`)
        try {
            const isiteks = msg.replace('.audiomaker', '').trim();
            if (!isiteks) return message.reply('ketik teks yg ingin di ubah menjadi suara! contoh: .audiomaker halo semua apa kabar')
            const voice = await audiomaker(isiteks);
            await message.reply({
                files: [{
                    attachment: voice,
                    name: 'hasil_audio.wav'
                }]
            })
        } catch (error) {
            console.error(error)
        }
    }
    //img maker
    if (msg.startsWith('.imgmaker')) {
        console.log(`memproses pesan: ${msg}`)
        try {
            const isiteks = msg.replace('.imgmaker', '').trim();
            if (!isiteks) return message.reply('ketik prompt untuk di ubah ke gamba! contoh: .imgmaker mobil merah terbang')
            const img_buffer = await generateImage(isiteks)
            await message.reply({
                files: [img_buffer]
            })
        } catch (error) {
            console.error(error)
        }
    }
    //admin menu
    if (msg.startsWith('.mute')) {
        console.log(`memproses pesan: ${msg}`)
        try {
            const data = msg.split(' ');
            const channelId = data[1];
            const kondisi = data[2];
            console.log(data)
            if (!channelId || !kondisi) {
                return message.reply('Format salah! Contoh: `.mute 123322 on`');
            }
            const channel = message.guild.channels.cache.get(channelId);
            if (!channel) return message.reply('Chennel tidak ditemukan!');
            if (kondisi === 'on') {
                await channel.permissionOverwrites.edit(message.guild.roles.everyone, {
                    SendMessages: false,
                    AddReactions: false
                });
                await message.reply(`✅ Mute untuk sekarang **ON**.`);
            }
            else if (kondisi === 'off') {
                await channel.permissionOverwrites.edit(message.guild.roles.everyone, {
                    SendMessages: true,
                    AddReactions: false
                });
                await message.reply(`❌ Mute sekarang **OFF**.`);
            }
            else {
                await message.reply('Gunakan kondisi `on` atau `off`!');
            }

        } catch (error) {
            console.error(error);
            message.reply('Terjadi kesalahan internal.');
        }
    }

    const args = msg.trim().split(/ +/);
    const fullCommand = args[0].toLowerCase();
    const no_link_json = JSON.parse(fs.readFileSync('./no_link.json', "utf-8"));
    if (fullCommand.startsWith('.nolink')) {
        console.log(`memproses pesan: ${msg}`)
        const command = fullCommand.replace('.nolink', '');
        const on_of = args[1]?.toLowerCase();
        if (no_link_json.link[command]) {
            try {
                if (!on_of || (on_of !== 'on' && on_of !== 'off')) {
                    return await message.reply(`Format salah! Gunakan: .nolink${command} on/off`);
                }
                const currentCondition = no_link_json.link[command].condition;
                if (currentCondition !== on_of) {
                    no_link_json.link[command].condition = on_of;
                    fs.writeFileSync('./no_link.json', JSON.stringify(no_link_json, null, 4));
                    return await message.reply(`Pengaturan **${command}** telah diubah menjadi **${on_of}** ✅.`);
                } else {
                    return await message.reply(`Pengaturan **${command}** memang sudah **${on_of}**.`);
                }
            } catch (err) {
                console.error(err);
            }
            return;
        }
    }

    for (let key in no_link_json.link) {
        const filter = no_link_json.link[key];
        if (filter.condition === 'on' && msg.includes(filter.link)) {
            console.log(`Link terlarang (${key}) ditemukan dari ${message.author.tag}`);
            try {
                if (message.deletable) {
                    await message.delete();
                }
                await message.channel.send({
                    content: `⚠️ Pesan dari <@${message.author.id}> otomatis dihapus karena mengandung link terlarang.`
                });
            } catch (err) {
                console.error("Gagal menghapus pesan atau mengirim balasan:", err);
            }
            break;
        }
    }

    if (msg.startsWith('.setwelcome')) {
        console.log(`memproses pesan: ${msg}`)
        const isitext = msg.replace('.setwelcome', '').trim();
        if (!isitext) return await message.reply('Set pesan yang akan di kirim! contoh: .setwelcome selamat datang di grop kami!')
        try {
            fs.writeFileSync('./welcome.txt', isitext, (err) => {
                if (err) throw err;
                console.log("File berhasil ditulis");
            })
            await message.reply('✅ pesan welcome telah di perbaharui');
        } catch (err) {
            console.error(err);
            await message.reply('Gagal menyimpan file.');
        }
    }
    if (msg.startsWith('.setleave')) {
        console.log(`memproses pesan: ${msg}`)
        const isitext = msg.replace('.setleave', '').trim();
        if (!isitext) return await message.reply('Set pesan yang akan di kirim! contoh: .setleave selamat tinggal dari grop kami 👋')
        try {
            fs.writeFileSync('./leave.txt', isitext, (err) => {
                if (err) throw err;
                console.log("File berhasil ditulis");
            })
            await message.reply('✅ pesan leave telah di perbaharui');
        } catch (err) {
            console.error(err);
            await message.reply('Gagal menyimpan file.');
        }
    }
    if (msg === '.setppserver') {
        console.log(`memproses pesan: ${msg}`)
        try {
            if (message.attachments.size > 0) {
                const image = message.attachments.first();
                if (image.contentType?.startsWith('image/')) {
                    console.log('mengunduh gambar...');
                    const buffer = await format(image.url)
                    console.log('memasang gambar.....');
                    message.guild.edit({
                        icon: buffer
                    })
                        .then(updated => console.log('Icon berhasil diupdate melalui method edit'))
                        .catch(console.error);
                    await message.reply("Profile picture berhasil di perbaharui ✅");
                } else {
                    await message.reply("itu bukan file gambar!");
                }
            } else {
                await message.reply("Kirim gambar nya!, Kamu harus upload gambar bareng sama pesan `.setppserver`.");
            }
        } catch (error) {
            console.error(error)
        }
    }
    if (msg === '.delppserver') {
        console.log(`memproses pesan: ${msg}`)
        try {
            await message.guild.setIcon(null)
                .then(updated => console.log('Icon server telah dihapus.'))
                .catch(console.error);
            await message.reply("Berhasil menghapus Profile Picture server");
        } catch (error) {
            console.error(error)
        }
    }
    if (msg.startsWith('.setnameserver')) {
        console.log(`memproses pesan: ${msg}`)
        const name = msg.replace('.setnameserver', '')
        if (!name) return message.reply('Ketik nama baru! contoh: .setnameserver server keren ')
        try {
            await message.guild.edit({
                name: name
            })
                .then(updated => console.log(`Update server ${updated.name} berhasil!`))
                .catch(console.error);
            await message.reply('Nama server telah di perbaharui ✅')
        } catch (error) {
            console.error(error)
        }
    }
    if (msg.startsWith('.setdescserver')) {
        console.log(`memproses pesan: ${msg}`)
        const description = msg.replace('.setdescserver', '')
        if (!description) return message.reply('Ketik deskripsi baru! contoh: .setdescserver server ini keren ')
        try {
            await message.guild.edit({
                description: description
            })
                .then(updated => console.log(`Update server ${updated.description} berhasil!`))
                .catch(console.error);
            await message.reply('Description telah di perbaharui ✅')
        } catch (error) {
            console.error(error)
        }
    }
    if (msg.startsWith('.kick')) {
        console.log(`memproses pesan: ${msg}`)
        const userId = msg.replace('.kick', '').trim();
        if (!userId) return await message.reply('Ketik ID user! contoh: .kick 1223344555');
        const member = await message.guild.members.fetch(userId);
        if (member) {
            if (!member.kickable) return await message.reply('❌ Saya tidak bisa mengeluarkan user ini (Role lebih tinggi/sama).');
            try {
                await member.kick('Dikeluarkan via perintah bot');
                await message.reply('✅ Anggota telah dikeluarkan');
            } catch (error) {
                console.error(error);
                await message.reply('❌ Terjadi kesalahan saat mencoba mengeluarkan anggota.');
            }
        } else {
            await message.reply('❌ Anggota tidak ditemukan di cache server ini.');
        }
    }
    if (msg.startsWith('.ban')) {
        console.log(`memproses pesan: ${msg}`)
        try {
            const userId = msg.replace('.ban', '').trim();
            if (!userId) return await message.reply('Ketik ID user! contoh: .ban 1223344555')
            const member = await message.guild.members.fetch(userId);
            if (member) {
                member.ban();
                await message.reply('✅ Anggota telah di ban')
            } else {
                console.log("User tidak ditemukan di server ini.");
                await message.reply('❌ Anggota tidak di temukan')
            }
        } catch (error) {
            console.error(error)
        }
    }
    if (msg.startsWith('.newrole')) {
        console.log(`memproses pesan: ${msg}`)
        const name = msg.replace('.newrole', '').trim();
        if (!name) return await message.reply('ketik nama role! contoh: .newrole hewan')
        try {
            await message.guild.roles.create({
                name: name,
                color: 'Blue',
            })
                .then(role => console.log(`Berhasil membuat role: ${role.name}`))
                .catch(console.error);
            await message.reply('✅ berhasil membuat role baru')
        } catch (error) {
            console(error);
        }
    }
    if (msg.startsWith('.delrole')) {
        console.log(`memproses pesan: ${msg}`)
        const roleId = msg.replace('.delrole', '').trim();
        if (!roleId) return await message.reply('Ketik ID role! contoh: .delrole 1223344555');
        const role = await message.guild.roles.fetch(roleId);
        if (!role) return await message.reply('❌ Role tidak ditemukan.');
        if (!role.editable) {
            return await message.reply('❌ Saya tidak bisa menghapus role ini karena posisinya lebih tinggi atau sama dengan role saya.');
        }
        try {
            await role.delete('Dihapus melalui perintah bot');
            await message.reply(`✅ Role **${role.name}** telah berhasil dihapus.`);
        } catch (error) {
            console.error(error);
            await message.reply('❌ Gagal menghapus role. Pastikan saya punya izin "Manage Roles".');
        }
    }
    if (msg.startsWith('.cekrole')) {
        console.log(`memproses pesan: ${msg}`)
        try {
            await message.guild.members.fetch();
            const roleId = msg.replace('.cekrole', '').trim();
            if (!roleId) return message.reply('Ketik role id! contoh: .cekrole 123456')
            const role = message.guild.roles.cache.get(roleId);
            if (!role) return message.reply('❌ Role tidak ditemukan!');
            console.log(role.members)
            const memberNames = role.members.map(m => m.user.username).join(', ');
            await message.reply(
                `Role: **${role.name}**\n` +
                `Total Anggota: ${role.members.size}\n` +
                `Anggota (10 teratas): ${memberNames}${role.members.size > 10 ? ' ...dan lainnya' : ''}`
            );
        } catch (error) {
            console.error(error)
        }
    }

});

client.on('guildMemberAdd', async (member) => {
    console.log(`${member.user.tag} bergabung.`);
    const channel = member.guild.channels.cache.find(ch => ch.name === 'general');
    if (channel) {
        await channel.send(fs.readFileSync('./welcome.txt', 'utf-8')).catch(console.error);
    }
});
client.on('guildMemberRemove', async (member) => {
    console.log(`${member.user.tag} keluar.`);
    const channel = member.guild.channels.cache.find(ch => ch.name === 'general');
    if (channel) {
        await channel.send(fs.readFileSync('./leave.txt', 'utf-8')).catch(console.error);
    }
});
client.login(process.env.DISCORD_TOKEN);
