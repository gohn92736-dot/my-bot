const { default: makeWASocket, useMultiFileAuthState, fetchLatestBaileysVersion, DisconnectReason, jidNormalizedUser, downloadMediaMessage } = require('@whiskeysockets/baileys')
const pino = require('pino')
const yts = require('yt-search')
const ytdl = require('@distube/ytdl-core')
const axios = require('axios')
const CHANNEL_LINK = 'https://whatsapp.com/channel/0029Vb9zi8YLdQeXIuWfBO41'
let muted = {}
let warns = {}
let antiLink = {}
let antiSticker = {}

const MENU_MAIN = `╭━━━━━━━━━━━━━━━━━━╮
┃ ⚡ *HACKER BOT* ⚡ ┃
┃ 😈 اهلا بيك في النظام ┃
╰━━━━━━━━━━━━━━━━━━╯

*اختر قسم واكتب رقمه:*

╭─ 1️⃣ ─╮ ┃ 🛡️ *قسم الحماية* ╰──────╯
╭─ 2️⃣ ─╮ ┃ 👥 *قسم الاعضاء* ╰──────╯
╭─ 3️⃣ ─╮ ┃ 🎲 *قسم الترفيه* ╰──────╯
╭─ 4️⃣ ─╮ ┃ 📡 *القناة* ╰──────╯
╭─ 5️⃣ ─╮ ┃ 🎮 *قسم الالعاب* ╰──────╯
╭─ 6️⃣ ─╮ ┃ 🕌 *قسم اسلامي* ╰──────╯
╭─ 7️⃣ ─╮ ┃ 📥 *قسم التحميل* ╰──────╯
╭─ 8️⃣ ─╮ ┃ ⚙️ *قسم ادارة الجروب* ╰──────╯
╭─ 0️⃣ ─╮ ┃ 🔰 *اوامر عامة* ╰──────╯

*اكتب رقم القسم: 1 - 8 او 0*
*اكتب ( رجوع ) عشان ترجع هنا*`

const MENU_PROTECT = `╭━━━━━━━━━━━━━━╮ ┃ 🛡️ *قسم الحماية* ┃ ╰━━━━━━━━━━━━━━╯
▸ طرد @ - كتم @ - فك الكتم - المكتومين
▸ انذار @ - قفل - فتح - احذف
▸ رقي @ - نزله @ - منع اللينكات - منع الاستيكر
▸ اقبلهم كلهم
*اكتب ( رجوع )*`
const MENU_MEMBERS = `╭━━━━━━━━━━━━━━╮ ┃ 👥 *قسم الاعضاء* ┃ ╰━━━━━━━━━━━━━━╯
▸ منشن - منشن + رسالتك - عددنا - مشرفين
▸ كشف @ - صورة @ - صورتي - لينك - ايدي
*اكتب ( رجوع )*`
const MENU_FUN = `╭━━━━━━━━━━━━━━╮ ┃ 🎲 *قسم الترفيه* ┃ ╰━━━━━━━━━━━━━━╯
▸ نكتة - حكمة - وقت - تاريخ - بحث - ترجم - طقس
*اكتب ( رجوع )*`
const MENU_GENERAL = `╭━━━━━━━━━━━━━━╮ ┃ 🔰 *اوامر عامة* ┃ ╰━━━━━━━━━━━━━━╯
▸ تست - معلوماتي - قوانين - المطور - بوت - كشف
*اكتب ( رجوع )*`
const MENU_GAMES = `╭━━━━━━━━━━━━━━╮ ┃ 🎮 *قسم الالعاب* ┃ ╰━━━━━━━━━━━━━━╯
▸ حجرة - ورقة - مقص - حظي - سؤال - حب @
▸ نرد - عملة - خمن
*اكتب ( رجوع )*`
const MENU_ISLAMIC = `╭━━━━━━━━━━━━━━╮ ┃ 🕌 *قسم اسلامي* ┃ ╰━━━━━━━━━━━━━━╯
▸ دعاء - اية - حديث - اذكار - استغفر
*اكتب ( رجوع )*`
const MENU_DOWNLOAD = `╭━━━━━━━━━━━━━━╮ ┃ 📥 *قسم التحميل* ┃ ╰━━━━━━━━━━━━━━╯
▸ اغنية + الاسم - يجيبلك الاغنية صوت
▸ فيديو + اللينك - يحمل فيديو
▸ صورة + الكلمة - يجيب صورة
▸ ملصق - رد على صورة واكتب ملصق
▸ خلفية + الكلمة - صورة خلفية للموبايل
*اكتب ( رجوع )*`
const MENU_ADMIN = `╭━━━━━━━━━━━━━━╮ ┃ ⚙️ *قسم ادارة الجروب* ┃ ╰━━━━━━━━━━━━━━╯
▸ غير الاسم + الاسم الجديد
▸ غير الوصف + الوصف الجديد
▸ غير الصورة - رد على صورة واكتب غير الصورة
▸ قفل - فتح - لينك - اقبلهم كلهم
*اكتب ( رجوع )*`

const ADKAR = ['سبحان الله وبحمده سبحان الله العظيم','لا اله الا الله وحده لا شريك له','استغفر الله العظيم واتوب اليه','اللهم صل وسلم على نبينا محمد','سبحان الله والحمد لله ولا اله الا الله والله اكبر']
const DOAA = ['اللهم ارزقنا رزقا واسعا وقلبا خاشعا','اللهم انك عفو تحب العفو فاعف عنا','اللهم يسر امورنا واشرح صدورنا','اللهم احفظ اهلنا واصحابنا من كل شر','اللهم اجعلنا من اهل الجنة']
const AYAT = ['{ ألا بذكر الله تطمئن القلوب } ❤️','{ إن مع العسر يسرا }','{ وقل رب زدني علما }','{ فاصبر صبرا جميلا }','{ ومن يتق الله يجعل له مخرجا }']
const HADITH = ['قال رسول الله ﷺ: خيركم خيركم لأهله','قال رسول الله ﷺ: الكلمة الطيبة صدقة','قال رسول الله ﷺ: من غشنا فليس منا','قال رسول الله ﷺ: الدين النصيحة']
const NOKAT = ['مرة هكر دخل قهوة قالهم الواي فاي باسورده ايه؟ قالوله اشرب حاجة الاول... قالهم خلاص اخترقته 😂','مرة واحد دخل الجروب قال السلام عليكم... البوت طرده عشان مش مشرف 😂','مرة بوت قال لصاحبه انا زهقت... صاحبه قاله اعمل ريستارت 😂']

async function start() {
    const { state, saveCreds } = await useMultiFileAuthState('auth')
    const { version } = await fetchLatestBaileysVersion()
    const sock = makeWASocket({ version, logger: pino({ level: 'silent' }), printQRInTerminal: false, auth: state, browser: ['Kali Linux', 'Chrome', 'HACKER'], syncFullHistory: false })
    sock.ev.on('creds.update', saveCreds)
    if (!sock.authState.creds.registered) {
        setTimeout(async () => {
            try { let code = await sock.requestPairingCode('201070932886'); console.log('كود الربط بتاعك هو: ' + code) } catch (e) { console.log('خطأ', e) }
        }, 3000)
    }
    sock.ev.on('connection.update', (u) => {
        const { connection, lastDisconnect } = u
        if (connection === 'close') { if (lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut) start() }
        else if (connection === 'open') { console.log('البوت اشتغل يا معلم!') }
    })
    sock.ev.on('group-participants.update', async ({ id, participants, action }) => {
        try {
            if (action === 'add') for (let p of participants) await sock.sendMessage(id, { text: `╭━━━ 👋 ━━━╮\n┃ اهلا بيك يا بطل 🔥\n┃ نورت الجروب @${p.split('@')[0]}\n╰━━━━━━━━━━╯`, mentions: [p] })
            if (action === 'remove') for (let p of participants) await sock.sendMessage(id, { text: `خرج @${p.split('@')[0]} من الجروب 👋`, mentions: [p] })
        } catch {}
    })
    sock.ev.on('messages.upsert', async ({ messages }) => {
        const m = messages[0]
        if (!m.message || m.key.fromMe) return
        const from = m.key.remoteJid
        const body = m.message.conversation || m.message.extendedTextMessage?.text || m.message.imageMessage?.caption || m.message.videoMessage?.caption || ''
        const text = body.trim()
        let lower = text.toLowerCase()
        const reply = (t) => sock.sendMessage(from, { text: t }, { quoted: m })
        const isGroup = from.endsWith('@g.us')
        const sender = m.key.participant || m.key.remoteJid
        const pick = (arr) => arr[Math.floor(Math.random()*arr.length)]
        if (isGroup && muted[from] && muted[from].includes(sender)) {
            try { await sock.sendMessage(from, { delete: { remoteJid: from, fromMe: false, id: m.key.id, participant: sender } }) } catch {}
            return
        }
        if (isGroup) {
            try {
                let metaTmp = await sock.groupMetadata(from)
                let isAdminTmp = metaTmp.participants.find(p => p.id === sender)?.admin
                if (!isAdminTmp) {
                    if (antiLink[from] !== false) {
                        let hasLink = text.includes('http') || text.includes('https') || text.includes('www.') || text.includes('chat.whatsapp.com') || text.includes('whatsapp.com') || text.includes('t.me') || text.includes('.com') || text.includes('.net')
                        if (hasLink) {
                            try { await sock.sendMessage(from, { delete: { remoteJid: from, fromMe: false, id: m.key.id, participant: sender } }) } catch {}
                            return reply('🚫 ممنوع تبعت لينكات هنا!\nاللينكات للمشرفين بس 👑')
                        }
                    }
                    if (antiSticker[from] !== false) {
                        if (m.message.stickerMessage) {
                            try { await sock.sendMessage(from, { delete: { remoteJid: from, fromMe: false, id: m.key.id, participant: sender } }) } catch {}
                            return reply('🚫 ممنوع تبعت استيكرات هنا!\nالاستيكرات للمشرفين بس 👑')
                        }
                    }
                }
            } catch {}
        }
        if (lower === 'القايمة' || lower === 'القائمة' || lower === 'القائمه' || lower === 'قايمه' || lower === 'قائمة' || lower === 'الاوامر' || lower === 'اوامر' || lower === '.اوامر' || lower === 'menu' || lower === 'القائمه' || lower === 'رجوع' || lower === 'عودة' || lower === 'back') return reply(MENU_MAIN)
        if (lower === '1' || lower === 'قسم الحماية' || lower === 'حماية') return reply(MENU_PROTECT)
        if (lower === '2' || lower === 'قسم الاعضاء' || lower === 'اعضاء') return reply(MENU_MEMBERS)
        if (lower === '3' || lower === 'قسم الترفيه' || lower === 'ترفيه') return reply(MENU_FUN)
        if (lower === '4' || lower === 'القناة' || lower === 'قناة' || lower === 'القناه') return reply(`📡 *قناتنا يا معلم* 👑\n\nادخل هنا وتابع كل جديد:\n${CHANNEL_LINK}\n\n🔥 فيها كل الشرح والاكواد\n👑 HACKER BOT`)
        if (lower === '5' || lower === 'قسم الالعاب' || lower === 'العاب') return reply(MENU_GAMES)
        if (lower === '6' || lower === 'قسم اسلامي' || lower === 'اسلامي' || lower === 'ديني') return reply(MENU_ISLAMIC)
        if (lower === '7' || lower === 'قسم التحميل' || lower === 'تحميل') return reply(MENU_DOWNLOAD)
        if (lower === '8' || lower === 'قسم ادارة الجروب' || lower === 'ادارة الجروب' || lower === 'ادارة') return reply(MENU_ADMIN)
        if (lower === '0' || lower === 'اوامر عامة' || lower === 'عامة') return reply(MENU_GENERAL)
        if (lower === 'دعاء') return reply('🤲 *دعاء:*\n\n' + pick(DOAA))
        if (lower === 'اية' || lower === 'آية') return reply('🕌 *آية:*\n\n' + pick(AYAT))
        if (lower === 'حديث') return reply('📖 *حديث:*\n\n' + pick(HADITH))
        if (lower === 'اذكار' || lower === 'اذكار الصباح') return reply('🌅 *اذكار:*\n\n' + pick(ADKAR))
        if (lower === 'استغفر') return reply('استغفر الله العظيم واتوب اليه ❤️\nقولها 3 مرات')
        if (lower === 'حجرة' || lower === 'ورقة' || lower === 'مقص') {
            let bot = pick(['حجرة','ورقة','مقص'])
            let res = bot === lower ? 'تعادل 🤝' : ((lower==='حجرة'&&bot==='مقص')||(lower==='ورقة'&&bot==='حجرة')||(lower==='مقص'&&bot==='ورقة') ? 'كسبت يا معلم 🔥' : 'خسرت 😂 البوت كسبك')
            return reply(`انت اخترت: ${lower}\nالبوت اختار: ${bot}\n\n${res}`)
        }
        if (lower === 'حظي' || lower === 'حظ') return reply(`🍀 حظك النهاردة: ${Math.floor(Math.random()*100)}%\n${Math.floor(Math.random()*100) > 50 ? 'حظك حلو النهاردة 🔥' : 'خلي بالك النهاردة 😅'}`)
        if (lower === 'نرد') return reply(`🎲 النرد جاب: ${Math.floor(Math.random()*6)+1}`)
        if (lower === 'عملة') return reply(`🪙 العملة جابت: ${Math.random()>0.5?'ملك 👑':'كتابة ✍️'}`)
        if (lower === 'سؤال') return reply('🧠 *سؤال ذكاء:*\n\nايه اللي كل ما تاخد منه يكبر؟\n\nالاجابة: ( الحفرة ) 😂')
        if (lower === 'خمن') return reply(`🎯 خمنت رقم: ${Math.floor(Math.random()*100)}\nلو طلع رقمك صح تبقى جامد 🔥`)
        if (lower.startsWith('حب')) return reply(`❤️ نسبة الحب: ${Math.floor(Math.random()*100)}%\n${Math.floor(Math.random()*100)>70?'حب حقيقي 🔥':'صحاب بس 😅'}`)
        if (lower.startsWith('بحث ')) {
            let q = text.slice(5).trim()
            return reply(`🔍 *بحث عن:* ${q}\n\nادخل هنا:\nhttps://www.google.com/search?q=${encodeURIComponent(q)}\n\nhttps://www.youtube.com/results?search_query=${encodeURIComponent(q)}`)
        }
        if (lower.startsWith('ترجم ')) {
            let q = text.slice(5).trim()
            return reply(`🌐 *ترجمة:* ${q}\n\nافتح الترجمة هنا:\nhttps://translate.google.com/?sl=ar&tl=en&text=${encodeURIComponent(q)}&op=translate`)
        }
        if (lower.startsWith('طقس')) {
            let city = text.slice(4).trim() || 'القاهرة'
            return reply(`🌦️ *طقس ${city}:*\n\nافتح الطقس هنا:\nhttps://www.google.com/search?q=${encodeURIComponent('طقس '+city)}\n\nالجو حلو النهاردة يا معلم 😎🔥`)
        }
        if (lower.startsWith('اغنية')) {
            let q = text.slice(5).trim()
            if (!q) return reply('اكتب: اغنية + اسم الاغنية\nمثال: اغنية عصام صاصا - كلام الناس')
            try {
                await reply(`🎵 بدور على: ${q} ...\nاستنى ثواني يا معلم 🔥`)
                let search = await yts(q)
                if (!search.videos.length) return reply('ملقيتش الاغنية دي 😅 جرب اسم تاني')
                let video = search.videos[0]
                let stream = ytdl(video.url, { filter: 'audioonly', quality: 'highestaudio' })
                let chunks = []
                for await (let chunk of stream) chunks.push(chunk)
                let buffer = Buffer.concat(chunks)
                await sock.sendMessage(from, { audio: buffer, mimetype: 'audio/mp4', fileName: `${video.title}.mp3` }, { quoted: m })
                return reply(`✅ جبتلك الاغنية يا معلم 🔥\n🎵 ${video.title}\n👤 ${video.author.name}`)
            } catch (e) {
                console.log(e)
                return reply(`🎵 ملقيتهاش صوت، اسمعها هنا:\nhttps://www.youtube.com/results?search_query=${encodeURIComponent(q)}`)
            }
        }
        if (lower.startsWith('فيديو')) {
            let q = text.slice(5).trim()
            if (!q) return reply('اكتب: فيديو + اسم الفيديو او اللينك\nمثال: فيديو مهرجان')
            return reply(`📥 *فيديو:* ${q}\n\nشوفه هنا:\nhttps://www.youtube.com/results?search_query=${encodeURIComponent(q)}`)
        }
        if (lower.startsWith('خلفية')) {
            let q = text.slice(6).trim() || 'خلفية موبايل فخمة'
            return reply(`🎨 *خلفية:* ${q}\n\nحمل خلفيات فخمة من هنا:\nhttps://www.google.com/search?tbm=isch&q=${encodeURIComponent(q)}\n\nhttps://unsplash.com/s/photos/${encodeURIComponent(q)}`)
        }
        if (lower.startsWith('صورة') && !lower.startsWith('صورة @')) {
            let q = text.slice(4).trim()
            if (q) return reply(`🖼️ *صورة:* ${q}\n\nحملها من هنا:\nhttps://www.google.com/search?tbm=isch&q=${encodeURIComponent(q)}`)
        }
        if (lower === 'ملصق' || lower === 'استيكر') {
            let ctx = m.message.extendedTextMessage?.contextInfo
            if (ctx?.quotedMessage?.imageMessage) {
                try {
                    let qmsg = { key: { remoteJid: from, id: ctx.stanzaId, participant: ctx.participant }, message: ctx.quotedMessage }
                    let buf = await downloadMediaMessage(qmsg, 'buffer', {}, { logger: pino({ level: 'silent' }), reuploadRequest: sock.updateMediaMessage })
                    return sock.sendMessage(from, { sticker: buf }, { quoted: m })
                } catch { return reply('مش قادر اعمل الملصق') }
            }
            return reply('رد على صورة واكتب ملصق')
        }
        if (lower === 'بوت' || lower === 'bot' || lower === 'يا بوت' || lower === 'هكر') return reply(`╭━━━━━━━━━━━━━━╮\n┃ 😈 انا صاحي ...\n┃ ⚡ HACKER BOT\n┃ 🛡️ النظام تحت السيطرة\n┃ ✍️ اكتب *القايمة*\n╰━━━━━━━━━━━━━━╯`)
        if (lower === 'تست') return reply('```[ SYSTEM CHECK ]```\n🟢 ONLINE ✅\n⚡ السرعة: 100%\n🛡️ الحماية: مفعلة')
        if (lower === 'معلوماتي') return reply(`معلوماتك 👤\nرقمك: ${sender.split('@')[0]}`)
        if (lower === 'المطور') return reply('المطور بتاعي هو المعلم 👑')
        if (lower === 'ايدي') return reply('ايدي المكان ده: ' + from)
        if (lower === 'قوانين') return reply(`*قوانين 📜*\n1- ممنوع الشتيمة\n2- ممنوع اللينكات\n3- ممنوع الاستيكرات\n4- احترم المشرفين`)
        if (lower === 'نكتة') return reply(pick(NOKAT))
        if (lower === 'حكمة') return reply('📖 اللي يعرف كلمة السر... يملك النظام كله 🔥')
        if (lower === 'وقت') return reply('الساعة: ' + new Date().toLocaleTimeString('ar-EG'))
        if (lower === 'تاريخ') return reply('النهاردة: ' + new Date().toLocaleDateString('ar-EG'))
        if (lower === 'صورتي') {
            try { let pp = await sock.profilePictureUrl(sender, 'image'); return sock.sendMessage(from, { image: { url: pp }, caption: 'صورتك اهي يا معلم 😎' }, { quoted: m }) } catch { return reply('مفيش صورة بروفايل') }
        }
        if (!isGroup) return
        let metadata
        try { metadata = await sock.groupMetadata(from) } catch { return }
        const isAdmin = metadata.participants.find(p => p.id === sender)?.admin
        const botId = jidNormalizedUser(sock.user.id)
        const botIsAdmin = metadata.participants.find(p => p.id === botId)?.admin
        const getTarget = () => {
            let mentioned = m.message.extendedTextMessage?.contextInfo?.mentionedJid
            if (mentioned && mentioned.length) return mentioned[0]
            let quoted = m.message.extendedTextMessage?.contextInfo?.participant
            if (quoted) return quoted
            return null
        }
        if (lower.startsWith('غير الاسم')) {
            if (!isAdmin) return reply('للمشرفين بس 👑')
            if (!botIsAdmin) return reply('انا مش مشرف')
            let newName = text.slice(8).trim()
            if (!newName) return reply('اكتب: غير الاسم + الاسم الجديد\nمثال: غير الاسم جروب المعلم 🔥')
            try { await sock.groupUpdateSubject(from, newName); return reply(`✅ تم تغيير اسم الجروب لـ:\n${newName}`) } catch { return reply('مش قادر اغير الاسم') }
        }
        if (lower.startsWith('غير الوصف')) {
            if (!isAdmin) return reply('للمشرفين بس 👑')
            if (!botIsAdmin) return reply('انا مش مشرف')
            let newDesc = text.slice(9).trim()
            if (!newDesc) return reply('اكتب: غير الوصف + الوصف الجديد')
            try { await sock.groupUpdateDescription(from, newDesc); return reply('✅ تم تغيير وصف الجروب') } catch { return reply('مش قادر اغير الوصف') }
        }
        if (lower === 'غير الصورة' || lower === 'غير صورة الجروب' || lower === 'خلفية الجروب') {
            if (!isAdmin) return reply('للمشرفين بس 👑')
            if (!botIsAdmin) return reply('انا مش مشرف')
            let ctx = m.message.extendedTextMessage?.contextInfo
            if (!ctx?.quotedMessage?.imageMessage) return reply('رد على صورة واكتب: غير الصورة\nوانا هخليها صورة الجروب 🖼️')
            try {
                let qmsg = { key: { remoteJid: from, id: ctx.stanzaId, participant: ctx.participant }, message: ctx.quotedMessage }
                let buf = await downloadMediaMessage(qmsg, 'buffer', {}, { logger: pino({ level: 'silent' }), reuploadRequest: sock.updateMediaMessage })
                await sock.updateProfilePicture(from, buf)
                return reply('✅ تم تغيير صورة الجروب يا معلم 🔥🖼️')
            } catch { return reply('مش قادر اغير الصورة') }
        }
        if (lower === 'كشف' || lower === '.كشف') {
            let ctx = m.message.extendedTextMessage?.contextInfo
            if (ctx?.quotedMessage) {
                try {
                    let qmsg = { key: { remoteJid: from, id: ctx.stanzaId, participant: ctx.participant }, message: ctx.quotedMessage }
                    let buf = await downloadMediaMessage(qmsg, 'buffer', {}, { logger: pino({ level: 'silent' }), reuploadRequest: sock.updateMediaMessage })
                    let str = JSON.stringify(ctx.quotedMessage)
                    if (str.includes('video')) await sock.sendMessage(from, { video: buf, caption: 'كشفتها يا معلم 😎🔥' }, { quoted: m })
                    else if (str.includes('audio')) await sock.sendMessage(from, { audio: buf, mimetype: 'audio/ogg; codecs=opus', ptt: true }, { quoted: m })
                    else await sock.sendMessage(from, { image: buf, caption: 'كشفتها يا معلم 😎🔥' }, { quoted: m })
                    return
                } catch { return reply('مش قادر اكشفها') }
            }
            return reply('رد على الصورة واكتب كشف')
        }
        if (lower.startsWith('كشف ') || lower.startsWith('كشف @')) {
            let t = getTarget(); if (!t) return reply('منشن واحد واكتب كشف @')
            let num = t.split('@')[0]
            let p = metadata.participants.find(x => x.id === t)
            let caption = `كشف عضو:\n@${num} ${p?.admin ? 'مشرف 👑' : 'عضو'}\nرقمه: ${num}`
            try { let pp = await sock.profilePictureUrl(t, 'image'); await sock.sendMessage(from, { image: { url: pp }, caption: caption, mentions: [t] }, { quoted: m }) } catch { await sock.sendMessage(from, { text: caption }, { quoted: m }) }
            return
        }
        if (lower === 'عددنا') return reply(`عددنا: ${metadata.participants.length} عضو 🔥`)
        if (lower === 'مشرفين') {
            let admins = metadata.participants.filter(p => p.admin)
            let txt = `*المشرفين 👑 (${admins.length}):*\n`; admins.forEach((p,i)=> txt += `${i+1}. @${p.id.split('@')[0]}\n`)
            return sock.sendMessage(from, { text: txt, mentions: admins.map(p=>p.id) })
        }
        if (lower === 'لينك' || lower === '.لينك') {
            try { let code = await sock.groupInviteCode(from); return reply('لينك الجروب:\nhttps://chat.whatsapp.com/' + code) } catch { return reply('مش قادر اجيب اللينك') }
        }
        if (lower.startsWith('صورة @')) {
            let t = getTarget(); if (!t) return reply('منشن حد واكتب صورة @')
            try { let pp = await sock.profilePictureUrl(t, 'image'); return sock.sendMessage(from, { image: { url: pp }, caption: `صورة @${t.split('@')[0]}` , mentions: [t] }, { quoted: m }) } catch { return reply('مفيش صورة') }
        }
        if (!isAdmin) return
        if (lower === 'منع اللينكات' || lower === 'منع لينكات') { antiLink[from] = true; return reply('✅ تم منع اللينكات\nمحدش هيعرف يبعت لينك غير المشرفين') }
        if (lower === 'السماح باللينكات' || lower === 'سماح لينكات') { antiLink[from] = false; return reply('✅ تم السماح باللينكات') }
        if (lower === 'منع الاستيكر' || lower === 'منع الاستيكرات') { antiSticker[from] = true; return reply('✅ تم منع الاستيكرات\nمحدش هيعرف يبعت استيكر غير المشرفين') }
        if (lower === 'السماح بالاستيكر' || lower === 'سماح استيكر') { antiSticker[from] = false; return reply('✅ تم السماح بالاستيكرات') }
        if (lower === 'اقبلهم كلهم') {
            if (!botIsAdmin) return reply('انا مش مشرف')
            try { const req = await sock.groupRequestParticipantsList(from); for (let r of req) await sock.groupRequestParticipantsUpdate(from, [r.jid], 'approve'); reply(`تم قبول ${req.length} عضو`) } catch { reply('مفيش طلبات') }
        }
        if (lower.startsWith('اطرد') || lower.startsWith('طرد') || lower.startsWith('.طرد')) {
            if (!botIsAdmin) return reply('انا مش مشرف')
            let t = getTarget(); if (!t) return reply('منشن اللي عايز تطرده')
            await sock.groupParticipantsUpdate(from, [t], 'remove'); reply('تم الطرد ✅')
        }
        if (lower.startsWith('كتم') || lower.startsWith('.كتم')) {
            if (!botIsAdmin) return reply('انا مش مشرف')
            let t = getTarget(); if (!t) return reply('منشن اللي عايز تكتمه')
            if (!muted[from]) muted[from] = []
            if (!muted[from].includes(t)) muted[from].push(t)
            reply(`تم كتم @${t.split('@')[0]} 🔇`)
        }
        if (lower.startsWith('فك الكتم')) {
            let t = getTarget(); if (!t) return reply('منشن اللي عايز تفك كتمه')
            if (muted[from]) muted[from] = muted[from].filter(x => x !== t)
            reply(`تم فك كتم @${t.split('@')[0]} 🔊`)
        }
        if (lower === 'المكتومين') {
            let list = muted[from] || []
            if (!list.length) return reply('مفيش حد مكتوم')
            return reply('المكتومين:\n' + list.map((x,i)=> `${i+1}. @${x.split('@')[0]}`).join('\n'))
        }
        if (lower.startsWith('انذار')) {
            let t = getTarget(); if (!t) return reply('منشن اللي عايز تنذره')
            if (!warns[t]) warns[t] = 0; warns[t]++
            if (warns[t] >= 3) { await sock.groupParticipantsUpdate(from, [t], 'remove'); return reply(`@${t.split('@')[0]} خد 3 انذارات واتطرد 🚫`) }
            reply(`⚠️ انذار ${warns[t]}/3 لـ @${t.split('@')[0]}`)
        }
        if (lower === 'منشن الكل' || lower === 'منشن' || lower === '.منشن') {
            let msg = `منشن للكل:\n`; metadata.participants.forEach(p => msg += `@${p.id.split('@')[0]} `)
            await sock.sendMessage(from, { text: msg, mentions: metadata.participants.map(p => p.id) })
        }
        if (lower.startsWith('منشن ')) {
            let msgText = text.slice(text.indexOf(' ') + 1)
            let msg = `📢 رسالة من المشرفين:\n${msgText}\n\n`; metadata.participants.forEach(p => msg += `@${p.id.split('@')[0]} `)
            await sock.sendMessage(from, { text: msg, mentions: metadata.participants.map(p => p.id) })
        }
        if (lower === 'اقفل' || lower === 'قفل' || lower === '.قفل') {
            if (!botIsAdmin) return reply('انا مش مشرف')
            await sock.groupSettingUpdate(from, 'announcement'); reply('تم قفل الجروب 🔒')
        }
        if (lower === 'افتح' || lower === 'فتح' || lower === '.فتح') {
            if (!botIsAdmin) return reply('انا مش مشرف')
            await sock.groupSettingUpdate(from, 'not_announcement'); reply('تم فتح الجروب 🔓')
        }
        if (lower.startsWith('رقيه') || lower.startsWith('رقي')) {
            if (!botIsAdmin) return reply('انا مش مشرف')
            let t = getTarget(); if (!t) return reply('منشن اللي عايز ترقيه')
            await sock.groupParticipantsUpdate(from, [t], 'promote'); reply('تمت الترقية 👑')
        }
        if (lower.startsWith('نزله')) {
            if (!botIsAdmin) return reply('انا مش مشرف')
            let t = getTarget(); if (!t) return reply('منشن اللي عايز تنزله')
            await sock.groupParticipantsUpdate(from, [t], 'demote'); reply('تم التنزيل')
        }
        if (lower === 'احذف') {
            if (!botIsAdmin) return reply('انا مش مشرف')
            let quoted = m.message.extendedTextMessage?.contextInfo
            if (!quoted?.stanzaId) return reply('رد على الرسالة اللي عايز تحذفها واكتب احذف')
            await sock.sendMessage(from, { delete: { remoteJid: from, fromMe: false, id: quoted.stanzaId, participant: quoted.participant } })
        }
    })
}
start()
