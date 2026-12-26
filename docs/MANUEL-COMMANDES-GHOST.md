# Manuel vivant des commandes Ghost

Catalogue généré depuis les plugins effectivement chargés : **281 commandes**.

Ghost consulte le registre chargé à chaque recherche avec `ghost_search_commands`, puis exécute une commande exacte avec `ghost_run_command`. Les permissions normales sont appliquées ; les actions sensibles exigent une confirmation.

Chaque entrée contient sa description et, lorsqu’elle existe, sa syntaxe `usage`. Les plugins absents ou en erreur de chargement ne sont pas présentés comme disponibles.

## admin

### add — alias : invite, gcadd, addgc
Add a user to the group
- Syntaxe : `.add <number> or reply to vcard/message`
- Accès : admin groupe, groupe seulement

### antibadword — alias : abw, badword, antibad
Configure anti-badword filter to delete messages containing inappropriate words
- Syntaxe : `.antibadword <on|off|add|remove|list>`
- Accès : admin groupe, groupe seulement

### antilink — alias : alink, linkblock
Prevent users from sending links in the group
- Syntaxe : `.antilink <on|off|set>`
- Accès : admin groupe, groupe seulement

### antispam — alias : floodprotect, antiflood
Configure anti-spam flood protection for the group
- Syntaxe : `.antispam on/off | .antispam set <msgs> <seconds> | .antispam action <warn/kick/mute> | .antispam warns <n>`
- Accès : admin groupe, groupe seulement

### antitag — alias : at, tagblock
Prevent users from tagging all members
- Syntaxe : `.antitag <on|off|set>`
- Accès : admin groupe, groupe seulement

### ban — alias : block, banuser
Ban a user from using the bot
- Syntaxe : `.ban @user or reply to message`

### delete — alias : del, remove
Delete recent messages from group or specific user
- Syntaxe : `.delete <count> [@user] or reply with .delete`
- Accès : admin groupe, groupe seulement

### demote — alias : dmt, removeadmin
Demote user(s) from admin to member
- Syntaxe : `.demote @user or reply to message`
- Accès : admin groupe, groupe seulement

### disappear — alias : ephemeral, disappearing, vanish
Enable or disable disappearing messages in chat
- Syntaxe : `.disappear off | .disappear 24h | .disappear 7d | .disappear 90d`

### doctor — alias : diag
Diagnostic de Ghost : modèles, quotas, mémoire, erreurs récentes
- Syntaxe : `!doctor | !doctor reset`
- Accès : propriétaire/sudo

### g
Allumer ou éteindre Ghost (il continue d’écouter quand il est éteint)
- Syntaxe : `!G off | !G on | !G off tout | !G on tout | !G`

### gcset — alias : gsetting, groupset, gpset
Change group settings (lock/unlock messages or settings)
- Syntaxe : `.gcset <setting>`
- Accès : admin groupe, groupe seulement

### goodbye — alias : bye, leave
Configure goodbye messages for leaving members
- Syntaxe : `.goodbye <on|off|set message>`
- Accès : admin groupe, groupe seulement

### hidetag — alias : ht, htag
Tag all non-admin members without showing their names
- Syntaxe : `.hidetag <message> or reply to message`
- Accès : admin groupe, groupe seulement

### kick — alias : remove, fire
Remove user(s) from the group
- Syntaxe : `.kick @user or reply to message`
- Accès : admin groupe, groupe seulement

### me
Parler à Ghost depuis le numéro où il est connecté
- Syntaxe : `!me <ton message>`

### mute — alias : silence
Mute the group for a specified duration
- Syntaxe : `.mute [duration in minutes]`
- Accès : admin groupe, groupe seulement

### promote — alias : admin
Promote user(s) to admin
- Syntaxe : `.promote [@user] or reply to message`
- Accès : admin groupe, groupe seulement

### resetlink — alias : revoke, newlink
Reset group invite link
- Syntaxe : `.resetlink`
- Accès : admin groupe, groupe seulement

### setgdesc — alias : setdesc, groupdesc
Change group description
- Syntaxe : `.setgdesc <new description>`
- Accès : admin groupe, groupe seulement

### setgname — alias : setname, groupname
Change group name
- Syntaxe : `.setgname <new name>`
- Accès : admin groupe, groupe seulement

### setgpp — alias : setgpic, grouppp, setgrouppic
Change group profile picture
- Syntaxe : `.setgpp (reply to image)`
- Accès : admin groupe, groupe seulement

### tag — alias : tagall, hidetag
Tag all group members
- Syntaxe : `.tag [message] or reply to a message`
- Accès : admin groupe, groupe seulement

### tagall — alias : everyone, all
Tag all group members with their usernames
- Syntaxe : `.tagall`
- Accès : admin groupe, groupe seulement

### tagnotadmin — alias : tagmembers, tagnon
Tag all non-admin members in the group
- Syntaxe : `.tagnotadmin`
- Accès : admin groupe, groupe seulement

### tmx
Terminal Termux : liaison, demandes en langage naturel, commandes exactes
- Syntaxe : `!tmx --cn <jeton> | !tmx <demande> | !tmx --cmd <commande> | !tmx status | !tmx log | !tmx --disconnect`

### unban — alias : pardon
Unban a user from using the bot
- Syntaxe : `.unban [@user] or reply to message`

### unmute — alias : unsilence
Unmute the group
- Syntaxe : `.unmute`
- Accès : admin groupe, groupe seulement

### warn — alias : warning
Warn a user (auto-kick after 3 warnings)
- Syntaxe : `.warn [@user] or reply to message`
- Accès : admin groupe, groupe seulement

### welcome — alias : setwelcome
Configure welcome message for the group
- Syntaxe : `.welcome [on/off/message]`
- Accès : admin groupe, groupe seulement

## ai

### dalle — alias : aiimage, draw, genimage
Generate an AI image based on your prompt
- Syntaxe : `.dalle <prompt>`

### diffusion — alias : aiimage, draw, genimage
Generate an AI image based on your prompt
- Syntaxe : `.diffusion <prompt>`

### flux — alias : aiimage, imagen, draw, genimage
Generate an AI image based on your prompt
- Syntaxe : `.flux <prompt>`

### gpt — alias : ai, chat, ask, mistral, llama
Ask a question to AI
- Syntaxe : `.gpt <question>`

### llama — alias : ai, chat, ask
Ask a question to AI
- Syntaxe : `.llama <question>`

### mistral — alias : ai, chat, ask
Ask a question to AI
- Syntaxe : `.mistral <question>`

### sora — alias : txt2video, aiVideo
Generate AI video from text prompt
- Syntaxe : `.sora <prompt>`

## download

### alamy — alias : alamydl, alamydownload
Download image or video from Alamy URL
- Syntaxe : `.alamy <Alamy URL>`

### apkdl — alias : apk, an1apk, appdl, app
Search APKs and download by reply
- Syntaxe : `.apkdl <apk_name>`

### dlstatus — alias : swdl, statusdl
Download quoted Status updates
- Syntaxe : `Reply to a status and type .dlstatus`
- Accès : propriétaire/sudo

### facebook — alias : fb, fbdl
Download Facebook videos
- Syntaxe : `.fb <facebook video link>`

### getty — alias : gettyvideo, gettydl
Download video or image from Getty Images
- Syntaxe : `.getty <Getty URL>`

### gimage — alias : googleimage, gimg
Search and send first 4 Google images
- Syntaxe : `.gimage <search query>`

### gitclone — alias : githubdl, clone
Download a GitHub repository as zip
- Syntaxe : `.gitclone <url> OR <username> <repo>`

### gitclone2 — alias : githubdl2, clone2
Download a GitHub repository as a ZIP file
- Syntaxe : `.gitclone2 <github-link>`

### instagram — alias : ig, igdl, insta
Download Instagram posts, reels & videos
- Syntaxe : `.ig <instagram link>`

### istock — alias : istockdl, istockdownload
Download image or video from iStock URL
- Syntaxe : `.istock <iStock URL>`

### mediafire — alias : mfire, mf
Download files from MediaFire
- Syntaxe : `.mediafire <url>`

### mega — alias : megadl
Download from MEGA with real-time progress
- Syntaxe : `.mega <mega-url>`

### sharechat — alias : sharechatdl, sharechatvideo
Download video from ShareChat
- Syntaxe : `.sharechat <ShareChat URL>`

### snack — alias : snackvideo, snackdl
Download media (video or image) from SnackVideo URL
- Syntaxe : `.snack <SnackVideo URL>`

### snapchat — alias : scspot, snapdl
Download media (video or image) from Snapchat Spotlight URL
- Syntaxe : `.snapchat <Snapchat URL>`

### spotify — alias : sptfdl, spotifydl
Download music from Spotify
- Syntaxe : `.spotify <spotify-url>`

### terabox — alias : tera, tbox, tbdl
Download files from TeraBox
- Syntaxe : `.terabox <terabox link>`

### tiktok — alias : tt, ttdl, tiktokdl
Download TikTok video without watermark (HD if available)
- Syntaxe : `.tiktok <TikTok URL>`

### twitter — alias : xtweet, tweetdl, twitterdl
Download media (video or image) from X/Twitter post
- Syntaxe : `.twitter <Tweet URL>`

### video — alias : ytmp4, ytvideo, ytdl
Download YouTube videos by link or search
- Syntaxe : `.video <youtube link | search query>`

### vidsplay — alias : vidsplaydl, vidsplayvideo
Download video and thumbnail from Vidsplay
- Syntaxe : `.vidsplay <Vidsplay URL>`

## fun

### 8ball — alias : eightball, magic8ball
Ask the magic 8-ball a question
- Syntaxe : `.8ball Will I be rich?`

### fact — alias : randomfact, uselessfact
Get a random interesting fact
- Syntaxe : `.fact`

### flirt — alias : flirty, pickuplines
Get a random flirt message
- Syntaxe : `.flirt`

### hack — alias : fakehack, prankhack
Simulate a hack sequence (fun prank)
- Syntaxe : `.hack <target>`

### joke — alias : jokes, funny
Get a random dad joke
- Syntaxe : `.joke`

### joke2 — alias : funny2, jokes2
Get a random general joke
- Syntaxe : `.joke2`

### meme — alias : cheems, memes
Get a random cheems meme with buttons for another meme or joke
- Syntaxe : `.meme`

### teddy
Send an animated teddy with cute emojis
- Syntaxe : `.teddy`

### vquiz
Quiz Animés multijoueur • lobby 45s • A/B/C/D • scores • classement
- Syntaxe : `.vquiz | .vquiz stop`

### why — alias : whyme, question
Get a random “why” question from the API
- Syntaxe : `.why`

## games

### bts
Quiz BTS
- Syntaxe : `!bts [nombre] [facile|moyen|difficile] [blitz] [survie]`

### dado — alias : dados, dice
Roll a random dice sticker
- Syntaxe : `.dado`

### dare — alias : truthordare, challenge
Get a random dare
- Syntaxe : `.dare`

### drm
Quiz Dark Moon
- Syntaxe : `!drm [nombre] [facile|moyen|difficile] [blitz] [survie]`

### ghc
Quiz Culture générale
- Syntaxe : `!ghc [nombre] [facile|moyen|difficile] [blitz] [survie]`

### ghq
Quiz Anime
- Syntaxe : `!ghq [nombre] [facile|moyen|difficile] [blitz] [survie]`

### hangman — alias : hang, hm
Play hangman word guessing game
- Syntaxe : `.hangman to start, then .guess <letter>`

### math — alias : maths, ganit
Solve math problems
- Syntaxe : `.math`

### naruto
Quiz Naruto
- Syntaxe : `!naruto [nombre] [facile|moyen|difficile] [blitz] [survie]`

### op
Quiz One Piece
- Syntaxe : `!op [nombre] [facile|moyen|difficile] [blitz] [survie]`

### quizz — alias : qz
Liste des quiz, classement et arrêt de partie
- Syntaxe : `!quizz | !quizz top | !quizz stop | !quizz go`

### slv
Quiz Solo Leveling
- Syntaxe : `!slv [nombre] [facile|moyen|difficile] [blitz] [survie]`

### tictactoe — alias : ttt, xo
Play TicTacToe game with another user
- Syntaxe : `.tictactoe [room name]`
- Accès : groupe seulement

### trivia — alias : quiz
Start a trivia game or answer the question
- Syntaxe : `.trivia [answer]`

### truth — alias : truthdare
Get a random truth from the Shizo API.
- Syntaxe : `.truth`

## general

### alive — alias : status, bot
Check bot status and system info
- Syntaxe : `.alive`

### channelid — alias : newsletterid
Get the internal JID of a WhatsApp Channel
- Syntaxe : `.channelid <url>`

### echo
Repeats your message a specified number of times.
- Syntaxe : `.echo <text> <count>`

### find — alias : lookup, searchcmd
Find a command by keyword or description
- Syntaxe : `.find [keyword]`

### getpp — alias : dlpp, profilepic, getdp
Get user profile picture
- Syntaxe : `.getpp @user or reply or number`

### menu — alias : help, commands, h, list
Afficher toutes les commandes
- Syntaxe : `.menu [commande]`

### pair — alias : paircode, session, getsession, sessionid
Get session id for Ghost
- Syntaxe : `.pair 92305395XXXX`

### perf — alias : metrics, diagnostics
View command performance and error metrics
- Syntaxe : `.perf`
- Accès : propriétaire/sudo

### ping — alias : p, pong
Vérifier le temps de réponse de Ghost
- Syntaxe : `.ping`

### pingweb — alias : pweb
Check bot response time and ping a website
- Syntaxe : `.pingweb [website URL]`

### smenu — alias : shelp, smart, help2
Interactive smart menu with live status
- Syntaxe : `.smenu`

### uptime — alias : runtime
Show bot status information
- Syntaxe : `.uptime`

### viewonce — alias : viewmedia, vv
Re-send a view-once image or video.
- Syntaxe : `.viewonce (reply to a view-once media)`

## group

### character — alias : personality, traits
Analyze someone's character traits
- Syntaxe : `.character @user`

### compliment — alias : praise, nice
Send a random compliment to a user
- Syntaxe : `.compliment @user`

### gcmtdata — alias : gcinfo, groupinfo, gcmetadata, groupdata
Get detailed info about the current group
- Syntaxe : `.gcinfo`
- Accès : groupe seulement

### groupinfo — alias : ginfo, gcinfo, infogroup
Display detailed group information
- Syntaxe : `.groupinfo`
- Accès : groupe seulement

### insult — alias : roast, mock
Send a playful insult to someone by mentioning them or replying to their message
- Syntaxe : `.insult @username or reply to their message with .insult`

### invitelink — alias : invite, grouplink, gclink, revokeinvite, resetlink
Get or revoke the group invite link
- Syntaxe : `.invitelink — get link
.revokeinvite — reset link`
- Accès : admin groupe, groupe seulement

### joinrequests — alias : gcreqs, groupreqs, pendingjoins, approvejoin, rejectjoin
View, approve or reject group join requests
- Syntaxe : `.joinrequests — list pending
.approvejoin <number|all>
.rejectjoin <number|all>`
- Accès : admin groupe, groupe seulement

### poll — alias : createpoll, newpoll
Create a native WhatsApp poll in the group
- Syntaxe : `.poll <Question> | <Option1> | <Option2> | ...`
- Accès : admin groupe, groupe seulement

### rank — alias : top, topusers, leaderboard, ranks
Show top 5 most active members based on message count
- Syntaxe : `.rank`
- Accès : groupe seulement

### ship — alias : couple
Randomly ship two members in the group
- Syntaxe : `.ship`
- Accès : groupe seulement

### simp — alias : simpcard
Generate a simp card for a user
- Syntaxe : `.simp (reply to user or mention someone)`

### staff — alias : admins, adminlist
Display list of group admins
- Syntaxe : `.staff`
- Accès : groupe seulement

### stupid — alias : stupidcard, dumb
Generate a stupid card for a user
- Syntaxe : `.stupid (reply to user, mention someone, or add text)`

### warnings — alias : checkwarn, warncount
Check warning count of a user
- Syntaxe : `.warnings [@user]`
- Accès : groupe seulement

### wasted — alias : waste
Waste someone in style!
- Syntaxe : `.wasted @user`

## images

### coding — alias : codingimg, programming, programmingimg
Get a random programming image
- Syntaxe : `.coding`

### cyberimg — alias : cyber, cyberspace
Get a random cyberspace image
- Syntaxe : `.cyberimg`

### game — alias : gaming, gameimg
Get a random gaming image
- Syntaxe : `.game`

### islamic — alias : islampic, muslimpic
Get a random Islamic image
- Syntaxe : `.islamic`

### mountain — alias : mountains, mountainimg
Get a random mountain image
- Syntaxe : `.mountain`

### pies — alias : pie
Get a pies image from a specific country
- Syntaxe : `.pies <country>
Available countries: china, indonesia, japan, korea, hijab`

### tech — alias : technology, techimg
Get a random tech image
- Syntaxe : `.tech`

## info

### imdb — alias : movie, film
Get detailed information about a movie or series from IMDB
- Syntaxe : `.imdb <movie/series title>`

### itunes — alias : song, music, track
Get detailed information about a song from iTunes
- Syntaxe : `.itunes <song name>`

### medicine — alias : drug, medinfo, druginfo, med
Get medicine/drug info: uses, side effects, warnings
- Syntaxe : `.medicine aspirin
.medicine paracetamol`

### momo — alias : mobilemoney, mpesa, airtelmoney, mtnmomo, wave
Mobile Money info for African networks (MTN, Airtel, M-Pesa, Wave, Orange)
- Syntaxe : `.momo mtn
.momo mpesa
.momo airtel`

### movie — alias : film, bollywood, omdb, imdb
Search movie info, ratings, cast, plot
- Syntaxe : `.movie <movie name>
.movie Pathaan
.movie Jawan 2023`

### news — alias : headlines, latestnews
Afficher les cinq dernières actualités
- Syntaxe : `.news`

### owner — alias : creator
Get the contact of the bot owner
- Syntaxe : `.owner`

### pokedex — alias : pokemon, poke
Get information about a Pokémon
- Syntaxe : `.pokedex <pokemon name>`

### quran — alias : quranverse, ayah, surah
Search Quran verses by surah:ayah or keyword
- Syntaxe : `.quran 1:1
.quran 2:255
.quran mercy`

### script — alias : repo, sc
Get information about the Ghost GitHub repository
- Syntaxe : `.script`

### shazam — alias : whatmusic, songid
Identify a song from audio or video
- Syntaxe : `.shazam (reply to audio or video)`

### string — alias : textinfo, textstats
Get detailed info about a text string
- Syntaxe : `.string <text>`

### trends — alias : trend, trending
Get trending topics from a country.
- Syntaxe : `.trends <country-name>`

### weather — alias : forecast, climate
Obtenir la météo actuelle d’une ville
- Syntaxe : `.weather <city>`

### whois — alias : domaininfo
Get WHOIS information of a domain
- Syntaxe : `.whois <domain>`

## intelligence artificielle

### chatbot — alias : ghostia
Afficher l’état de la connexion au cerveau Ghost
- Syntaxe : `.chatbot`

### ghosthistory — alias : ghistory, historiqueghost
Consulter les dernières décisions locales de Ghost
- Syntaxe : `.ghosthistory`

## menu

### animes — alias : animeimg, animepic
Send random anime images
- Syntaxe : `.animes <anime_name>`

### audiofx — alias : bass, blown, deep, earrape, fast, fat, nightcore, reverse, robot, slow, chipmunk
Apply audio effects to voice notes
- Syntaxe : `.bass / .nightcore (reply to audio)`

### ephoto — alias : tmaker, textmaker
Generate styled text with various effects
- Syntaxe : `.ephoto <type> <text>`

### images — alias : wallpics, pics
Send 3 random images for a given category
- Syntaxe : `.images <category>`

### notes — alias : note
Store, view, and delete your personal notes
- Syntaxe : `.notes <add|all|del|delall> [text|ID]`

### privacy — alias : setprivacy, pvcy, pri
Manage all WhatsApp privacy settings, block/unblock users
- Syntaxe : `.privacy — show menu`
- Accès : propriétaire/sudo

### stext — alias : fancytext, textstyle, styletext
Style text in different fancy formats
- Syntaxe : `.stext <text>`

## music

### lyrics — alias : lyric, songlyrics
Get lyrics of a song along with artist and image
- Syntaxe : `.lyrics <song name>`

### play — alias : plays, music
Search and download a song as MP3 from YouTube
- Syntaxe : `.play <song name>`

### ringtone — alias : ring, tone
Search and download ringtones
- Syntaxe : `.ringtone <search term>`

### scloud — alias : scsearch, soundcloud
Search for tracks on SoundCloud
- Syntaxe : `.scloud <song name>`

### song — alias : music, audio, mp3
Download song from YouTube (MP3)
- Syntaxe : `.song <song name | youtube link>`

### ytsearch — alias : yts, playlist, playlista
Search YouTube
- Syntaxe : `.yts [query]`

## owner

### addplugin — alias : installplugin, install
Install a plugin from a GitHub Gist URL (owner only)
- Syntaxe : `.addplugin <Gist URL>`

### addreply — alias : newtrigger, setreply
Add an auto-reply trigger
- Syntaxe : `.addreply <trigger> | <response>
For exact match: .addreply exact:<trigger> | <response>
Use {name} in response to mention sender name`
- Accès : propriétaire/sudo

### anticall — alias : acall, callblock
Enable or disable auto-blocking of incoming calls
- Syntaxe : `.anticall <on|off|status>`
- Accès : propriétaire/sudo

### antidelete — alias : antidel, adel
Enable or disable antidelete feature to track deleted messages
- Syntaxe : `.antidelete <on|off>`
- Accès : propriétaire/sudo

### archivechat — alias : archive, unarchive, unarchivechat
Archive or unarchive the current chat
- Syntaxe : `.archivechat <archive|unarchive>`
- Accès : propriétaire/sudo

### autoreact — alias : areact
Toggle auto-react to messages
- Syntaxe : `.autoreact on/off`
- Accès : propriétaire/sudo

### autoread — alias : read, autoreadmsg
Toggle automatic message reading (blue ticks)
- Syntaxe : `.autoread <on|off>`
- Accès : propriétaire/sudo

### autoreply — alias : ar, autorespond
Toggle the auto-reply system on or off
- Syntaxe : `.autoreply <on|off>`
- Accès : propriétaire/sudo

### autostatus — alias : autoview, statusview
Automatically view and react to WhatsApp statuses
- Syntaxe : `.autostatus <on|off|react on|react off>`
- Accès : propriétaire/sudo

### autotyping — alias : typing, autotype
Toggle auto-typing indicator when bot is processing messages
- Syntaxe : `.autotyping <on|off>`
- Accès : propriétaire/sudo

### broadcast — alias : bc, announce
Broadcast a message to all groups the bot is in
- Syntaxe : `.broadcast <message>`
- Accès : propriétaire/sudo

### broadcastdm — alias : bcdm, announcedm, dmall
Broadcast a message to all saved DM contacts
- Syntaxe : `.broadcastdm <message>`
- Accès : propriétaire/sudo

### clear — alias : clr, clean
Clear bot messages from chat
- Syntaxe : `.clear`
- Accès : propriétaire/sudo

### clearchat — alias : deletechat
Clear/delete the current chat
- Syntaxe : `.clearchat`

### clearsession — alias : clearses, csession
Clear session files
- Syntaxe : `.clearsession`

### cleartmp — alias : cleartemp, tmpclear
Clear tmp and temp directories
- Syntaxe : `.cleartmp`

### cmdreact — alias : creact, commandreact
Toggle command reactions
- Syntaxe : `.creact on/off`
- Accès : propriétaire/sudo

### delcmd — alias : removecmd
Delete a sticker command
- Syntaxe : `.delcmd <text>`
- Accès : propriétaire/sudo

### delplugin — alias : deleteplugin, rmplugin
Delete a plugin by name (owner only)
- Syntaxe : `.delplugin <plugin_name>`

### delreply — alias : removereply, rmreply
Delete an auto-reply trigger
- Syntaxe : `.delreply <trigger>`
- Accès : propriétaire/sudo

### gcleave — alias : leavegroup, groupleave, leavegc
Make the bot leave a group
- Syntaxe : `.groupleave — leave current group
.groupleave <jid> — leave specific group`
- Accès : propriétaire/sudo

### getfile — alias : readfile, viewfile
Read and display file contents from bot directory
- Syntaxe : `.getfile <filename>`
- Accès : propriétaire/sudo

### gitinfo — alias : infogit
Show detailed git repository information
- Syntaxe : `.gitinfo`
- Accès : propriétaire/sudo

### gitpull — alias : refresh, pull
Reload all plugins (Pull changes from git if available)
- Syntaxe : `.gitpull`
- Accès : propriétaire/sudo

### inspect — alias : cat, readcode, getplugin
Read the source code of a specific plugin
- Syntaxe : `.inspect [plugin_name]`
- Accès : propriétaire/sudo

### joingroup — alias : join, gcjoin, groupinfo
Join a group via invite link or get group info from link
- Syntaxe : `.joingroup <link or code>
.groupinfo <link or code>`
- Accès : propriétaire/sudo

### listcmd — alias : cmdlist
List all sticker commands
- Syntaxe : `.listcmd`

### listrent — alias : listclone, botclones
List all currently active sub-bots
- Syntaxe : `.listrent`

### listreplies — alias : autoreplies, replylist, replies
List all configured auto-reply triggers
- Syntaxe : `.listreplies`
- Accès : propriétaire/sudo

### maintenance — alias : mtnc, lockdown
Disable non-owner commands for a duration or stop it early
- Syntaxe : `.maintenance [minutes / stop]`
- Accès : propriétaire/sudo

### manage — alias : ctrl, control
Manage bot commands and aliases
- Syntaxe : `.manage [toggle/alias] [command_name] [new_alias]`
- Accès : propriétaire/sudo

### mention — alias : setmention, mentionreply
Toggle or set custom mention reply
- Syntaxe : `.mention <on|off> or .setmention (reply to media)`
- Accès : propriétaire/sudo

### mode — alias : botmode, setmode
Advanced bot access control - Set who can use the bot and where
- Syntaxe : `.mode [public|private|groups|inbox|self|status]`
- Accès : propriétaire/sudo

### pinchat — alias : pin, unpin, unpinchat
Pin or unpin the current chat
- Syntaxe : `.pinchat pin | .pinchat unpin`
- Accès : propriétaire/sudo

### reload — alias : refresh, reloadplugins
Reload all plugins
- Syntaxe : `.reload`
- Accès : propriétaire/sudo

### rentbot — alias : botclone, clonebot
Start a sub-bot clone via pairing code
- Syntaxe : `.rentbot 92305xxxxxxx`
- Accès : propriétaire/sudo

### setbio — alias : autobio, bio
Set custom WhatsApp bio with random quotes
- Syntaxe : `.setbio <on|off|set|reset>`
- Accès : propriétaire/sudo

### setcmd — alias : addcmd
Set a sticker command
- Syntaxe : `.setcmd <text>`
- Accès : propriétaire/sudo

### setpp — alias : setppic, setdp
Set or update the bot profile picture (owner only)
- Syntaxe : `.setpp (reply to an image)`

### settings — alias : config, setting
Show bot settings and per-group configurations
- Syntaxe : `.settings`

### star — alias : starmsg, unstar, unstarmsg
Star or unstar a replied message
- Syntaxe : `.star — reply to a message | .unstar — reply to a message`
- Accès : propriétaire/sudo

### stealth — alias : alwaysonline, stealthmode
Toggle online status - bot will not send presence updates if off
- Syntaxe : `.stealth <on|off>`
- Accès : propriétaire/sudo

### stoprent — alias : stopclone, delrent
Stop a specific sub-bot or all sub-bots
- Syntaxe : `.stoprent [number/all]`
- Accès : propriétaire/sudo

### sudo
Add or remove sudo users or list them
- Syntaxe : `.sudo add|del|list <@user|number>`
- Accès : propriétaire uniquement

### sysinfo — alias : system, serverstats, serverinfo
Show detailed server system information
- Syntaxe : `.sysinfo`
- Accès : propriétaire/sudo

### update — alias : upgrade, restart
Update bot from git or zip without stopping
- Syntaxe : `.update [zip_url]`
- Accès : propriétaire/sudo

## productivité

### tasks — alias : task, taches, tâches
Créer, lister, terminer ou annuler tes tâches privées
- Syntaxe : `.tasks add <date ISO avec fuseau> | <titre> ; .tasks list ; .tasks done <id> | <résultat confirmé> ; .tasks cancel <id>`

## quotes

### goodnight — alias : gn, night
Send a random good night message
- Syntaxe : `.goodnight`

### quote — alias : quotes, quotetext
Get a random quote
- Syntaxe : `.quote`

### quote2 — alias : quotes2, randomquote
Get a random inspirational quote
- Syntaxe : `.quote2`

### roseday — alias : rose, rosequote
Get a random Rose Day message/quote
- Syntaxe : `.roseday`

### shayari — alias : poetry, shayar
Get a random shayari
- Syntaxe : `.shayari`

### wyr — alias : wouldyourather
Get a Would You Rather question
- Syntaxe : `.wyr`

## search

### define — alias : dict, urban
Rechercher la définition d’un mot
- Syntaxe : `.define <word>`

### element — alias : atom, periodictable
Get information about a chemical element
- Syntaxe : `.element <name or symbol>`

### wattpad — alias : wattpadsearch, searchwattpad
Search for stories on Wattpad!
- Syntaxe : `.wattpad <query>`

### whoisip — alias : ip, iplookup
Get location info from an IP or Domain
- Syntaxe : `.ip <address/domain>`

### wiki — alias : wikipedia
Search Wikipedia for a topic!
- Syntaxe : `.wiki <query>`

## stalk

### genshin — alias : gh, uid
Stalk Genshin Impact UID
- Syntaxe : `.genshin <UID>`

### github — alias : ghprofile, gh
Lookup GitHub user profile
- Syntaxe : `.github <username>`

### npmstalk — alias : npmstlk
Get details about an NPM package
- Syntaxe : `.npmstalk <package-name>`

### pinstalk — alias : pstalk, pinprofile
Lookup Pinterest user profile
- Syntaxe : `.pinstalk <username>`

### tgstalk — alias : tguser, tginfo
Lookup Telegram channel or user
- Syntaxe : `.tgstalk <username>`

### thrstalk — alias : threadsprofile, threadsuser
Lookup Threads user profile
- Syntaxe : `.thrstalk <username>`

### ttstalk — alias : tikstalk, ttprofile
Lookup TikTok user profile
- Syntaxe : `.ttstalk <username>`

### xstalk — alias : twstalk, xprofile
Lookup Twitter user profile
- Syntaxe : `.xstalk <username>`

## stickers

### attp — alias : texts, textsticker
Generate an animated sticker from text
- Syntaxe : `.attp <text>`

### crop — alias : stickercrop, scrop
Crop image/video/sticker to circle sticker
- Syntaxe : `.crop (reply to image/video/sticker)`

### emojimix — alias : mixemoji, emix
Mix two emojis into a sticker
- Syntaxe : `.emojimix 😎+🥰`

### gif — alias : giphy, searchgif
Get a GIF based on a search term
- Syntaxe : `.gif <search term>`

### igs — alias : igsticker, instasticker
Convert Instagram post/reel to sticker
- Syntaxe : `.igs <instagram URL>`

### igsc — alias : igstickercrop, instacrop
Convert Instagram post/reel to cropped sticker
- Syntaxe : `.igsc <instagram URL>`

### quoted — alias : q, fakereply
Generate a quote sticker from text
- Syntaxe : `.quote <text> or reply to a message`

### s2img — alias : simage, stoimg
Convert a sticker to an image
- Syntaxe : `.s2img (reply to a sticker)`

### sticker — alias : stik, s
Convert an image or video into a sticker
- Syntaxe : `.sticker (reply to image/video)`

### sticker2 — alias : s2, stik2
Convert image/video to sticker
- Syntaxe : `.sticker2 (reply to image/video or send with caption)`

### stickers — alias : stickersearch, ssticker
Search for stickers using Tenor
- Syntaxe : `.stickers <search term>`

### take — alias : steal, wm
Change sticker pack name
- Syntaxe : `.take <packname> (reply to sticker)`

### tgstk — alias : telegram, tgsticker
Download stickers from Telegram
- Syntaxe : `.tgstk <telegram sticker URL>`

## tools

### base64 — alias : b64, encode
Encode text to Base64
- Syntaxe : `.base64 <text> OR reply to a message`

### bfdecode — alias : brun, bfread
Decode/Run Brainfuck code
- Syntaxe : `Reply to BF code with .bfdecode`

### blur — alias : blurimg, blurpic
Apply a blur effect to an image
- Syntaxe : `.blur (reply to an image or send image with caption)`

### brainfuck — alias : bfcode, obfuscate
Convert text into Brainfuck code
- Syntaxe : `.brainfuck <text> OR reply to a message`

### excard
Create a rich media card
- Syntaxe : `.excard Title | Body | ImageURL`

### fetch — alias : get, download
Download a file directly from a URL
- Syntaxe : `.fetch <url>`

### flip — alias : mirror, upside
Flip text upside down (supports Uppercase)
- Syntaxe : `.flip <text> OR reply to a message`

### forwarded — alias : viral, fakeforward
Renvoyer un texte comme message normal, sans étiquette de transfert
- Syntaxe : `.viral <texte> ou répondre à un message`

### getpage — alias : source, viewsource
Get the raw HTML source of a website
- Syntaxe : `.getpage <url>`

### grayscale — alias : gray, grey
Convert an image to grayscale
- Syntaxe : `Reply to an image with .grayscale`

### invert — alias : negative
Convert an image to negative
- Syntaxe : `Reply to an image with .invert`

### length — alias : filelength, resize
Send an image or video with a custom file length
- Syntaxe : `.length <size> (reply to media)`

### qmaker — alias : qmkr, quozio
Create a quote image from text or replied message
- Syntaxe : `.qmaker <text> or reply to a message`

### qrcode — alias : qr
Generate a QR code from text
- Syntaxe : `.qrcode <text>`

### readmore — alias : rmadd, readadd
Hide text using read more
- Syntaxe : `.readmore text
.readmore text1|text2`

### readqr — alias : qrread, decodeqr
Read QR code from an image
- Syntaxe : `Reply to an image with .readqr`

### removebg — alias : rmbg, bgremove
Remove background from an image
- Syntaxe : `.removebg (reply to image or send image with caption)`

### reverse — alias : revt, reversetext
Reverse any text
- Syntaxe : `.reverse <text>`

### screenshot — alias : ss, ssweb
Get a screenshot of a website
- Syntaxe : `.screenshot <url>`

### sepia — alias : vintage
Convert an image to sepia
- Syntaxe : `Reply to an image with .sepia`

### sharpen — alias : enhance
Convert an image to sharpen
- Syntaxe : `Reply to an image with .sharpen`

### smallcaps — alias : tinytext, mini
Convert text to small-capital style
- Syntaxe : `.smallcaps <text> OR reply to a message`

### tinyurl — alias : shorten, tiny
Shorten a URL using TinyURL
- Syntaxe : `.tinyurl <url>`

### tourl — alias : mediaurl, upload
Upload media and get a URL.
- Syntaxe : `.tourl (reply to media or send media with caption)`

### translate — alias : trt
Translate text to the specified language.
- Syntaxe : `.translate <text> <lang> or reply to a message with .translate <lang>`

### tts — alias : texttospeech, speak
Convert text to speech and send as an audio message.
- Syntaxe : `.tts <text> [language code]`

### url — alias : geturl, mediaurl
Get a URL for media (image, video, audio, sticker, document).
- Syntaxe : `.url (send or reply to media)`

### vnote — alias : voicenote, vn
Convert any audio message into a voice note
- Syntaxe : `Reply to an audio file with .vnote`

## upload

### aupload — alias : upall, aup, toall
Upload media to cloud and get URL
- Syntaxe : `.aupload (reply to image/video/gif/sticker)`

### catbox — alias : cb
Upload to Catbox.moe (200MB, permanent)
- Syntaxe : `.catbox (reply to media)`

### freeimage — alias : fimg, freeimg
Upload to Freeimage.host
- Syntaxe : `.freeimage (reply to image)`

### litterbox — alias : tempup, litter, litr
Upload temporarily (1h/12h/24h/72h)
- Syntaxe : `.litterbox <1h/12h/24h/72h> (reply to media)`

### pixhost — alias : ph, pix
Upload to Pixhost (images only)
- Syntaxe : `.pixhost (reply to media or caption on media)`

### pomf — alias : lain
Upload to Pomf.lain.la (1GB, permanent)
- Syntaxe : `.pomf (reply to media)`

### quax — alias : qu, qx
Upload to Qu.ax (anonymous)
- Syntaxe : `.quax (reply to media or caption on media)`

### tmpfiles — alias : tmpf, tfiles
Upload to Tmpfiles.org (temporary)
- Syntaxe : `.tmpfiles (reply to media or caption on media)`

### uguu — alias : ug, uguuse
Upload to Uguu.se (temporary)
- Syntaxe : `.uguu (reply to media or caption on media)`

### xoat — alias : xo, x0at, x0
Upload to X0.at (anonymous)
- Syntaxe : `.xoat (reply to media or caption on media)`

## utility

### analyze — alias : textanalyze, textanalyser, analyse, readability
Deep text analysis: reading level, sentiment, word stats (C++ powered)
- Syntaxe : `.analyze <text or reply to any message/file>`

### calc — alias : math, calculate, solve
Calculatrice avancée
- Syntaxe : `.calc <expression>`

### cipher — alias : encrypt, decrypt, encode, crypt
Encrypt or decrypt text using Caesar, Vigenere, or XOR cipher
- Syntaxe : `.cipher <type> <encode|decode> <key> <text>`

### crun — alias : cpp, runcpp, c++
Compile and run C++ code
- Syntaxe : `.crun <c++ code>`
- Accès : propriétaire/sudo

### distance — alias : dist, distancecalc, citydist
Calculate distance between two cities with flight and driving time estimates
- Syntaxe : `.distance <city1> to <city2>
Example: .distance karachi to dubai`

### dna — alias : dnaencode, dnadecode
Encode any text or media to DNA sequence (ATCG) or decode it back
- Syntaxe : `.dna encode <text or reply to media>
.dna decode <DNA or reply to DNA file>`

### rle — alias : compress, decompress, rlecompress
Compress or decompress text/files using Run-Length Encoding (C++ powered)
- Syntaxe : `.rle compress <text or reply to media>
.rle decompress <encoded or reply to compressed file>`

### schedule — alias : sched, remind, remindme
Schedule a message to be sent later in this chat
- Syntaxe : `.schedule <time> <message>
Time: 10m | 2h | 1h30m | 14:30 | 10:30am`

### schedulecancel — alias : schedcancel, cancelschedule, unschedule
Cancel a scheduled message by its ID
- Syntaxe : `.schedulecancel <ID>`

### schedulelist — alias : schedlist, schedules, reminders
View all scheduled messages for this chat
- Syntaxe : `.schedulelist`

### siminfo — alias : phoneinfo, numinfo, carrier, phinfo
Lookup phone number country, carrier and type
- Syntaxe : `.siminfo <phone number with country code>
Example: .siminfo +923001234567`

### speedtest — alias : speed, netspeed
Test internet speed of the server
- Syntaxe : `.speedtest`
- Accès : propriétaire/sudo

### sudoku — alias : sudokugen, sudokusolve, sdk
Generate Sudoku puzzles or solve them
- Syntaxe : `.sudoku generate [easy|medium|hard]
.sudoku solve <81 digits, 0 for empty>`

### units — alias : convert, conv, unit
Convert between 100+ units — length, weight, speed, data, temperature and more
- Syntaxe : `.units <value> <from> to <to>
Example: .units 100 km to miles`

### urldecode — alias : urlencode, urlextract, links, extractlinks
Encode/decode URLs or extract all links from text/files
- Syntaxe : `.urldecode <url>
.urlencode <text>
.extractlinks <text or reply to file>`

### wordcloud — alias : wordfreq, topwords, wordcount
Analyze text and show top 20 most used words with stats
- Syntaxe : `.wordcloud <text or reply to any message/file>`
