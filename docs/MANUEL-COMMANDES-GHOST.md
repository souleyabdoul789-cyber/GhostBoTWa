# Manuel vivant des commandes Ghost

Catalogue généré depuis les plugins effectivement chargés : **897 commandes**.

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

## code

### algo
Algorithme en pseudo-code
- Syntaxe : `!algo <ton sujet ou ton texte>`

### apirest
Conception d'API REST
- Syntaxe : `!apirest <ton sujet ou ton texte>`

### code-bash
Du code Bash correct et brièvement expliqué
- Syntaxe : `!code-bash <ton sujet ou ton texte>`

### code-clang
Du code C correct et brièvement expliqué
- Syntaxe : `!code-clang <ton sujet ou ton texte>`

### code-cpp
Du code C++ correct et brièvement expliqué
- Syntaxe : `!code-cpp <ton sujet ou ton texte>`

### code-csharp
Du code C# correct et brièvement expliqué
- Syntaxe : `!code-csharp <ton sujet ou ton texte>`

### code-dart
Du code Dart correct et brièvement expliqué
- Syntaxe : `!code-dart <ton sujet ou ton texte>`

### code-golang
Du code Go correct et brièvement expliqué
- Syntaxe : `!code-golang <ton sujet ou ton texte>`

### code-java
Du code Java correct et brièvement expliqué
- Syntaxe : `!code-java <ton sujet ou ton texte>`

### code-js
Du code JavaScript correct et brièvement expliqué
- Syntaxe : `!code-js <ton sujet ou ton texte>`

### code-kotlin
Du code Kotlin correct et brièvement expliqué
- Syntaxe : `!code-kotlin <ton sujet ou ton texte>`

### code-lua
Du code Lua correct et brièvement expliqué
- Syntaxe : `!code-lua <ton sujet ou ton texte>`

### code-perl
Du code Perl correct et brièvement expliqué
- Syntaxe : `!code-perl <ton sujet ou ton texte>`

### code-php
Du code PHP correct et brièvement expliqué
- Syntaxe : `!code-php <ton sujet ou ton texte>`

### code-py
Du code Python correct et brièvement expliqué
- Syntaxe : `!code-py <ton sujet ou ton texte>`

### code-rlang
Du code R correct et brièvement expliqué
- Syntaxe : `!code-rlang <ton sujet ou ton texte>`

### code-ruby
Du code Ruby correct et brièvement expliqué
- Syntaxe : `!code-ruby <ton sujet ou ton texte>`

### code-rust
Du code Rust correct et brièvement expliqué
- Syntaxe : `!code-rust <ton sujet ou ton texte>`

### code-scala
Du code Scala correct et brièvement expliqué
- Syntaxe : `!code-scala <ton sujet ou ton texte>`

### code-sql
Du code SQL correct et brièvement expliqué
- Syntaxe : `!code-sql <ton sujet ou ton texte>`

### code-swift
Du code Swift correct et brièvement expliqué
- Syntaxe : `!code-swift <ton sujet ou ton texte>`

### code-ts
Du code TypeScript correct et brièvement expliqué
- Syntaxe : `!code-ts <ton sujet ou ton texte>`

### commenter
Code commenté
- Syntaxe : `!commenter <ton sujet ou ton texte>`

### commitmsg
Message de commit
- Syntaxe : `!commitmsg <ton sujet ou ton texte>`

### complexite
Analyse de complexité
- Syntaxe : `!complexite <ton sujet ou ton texte>`

### convertircode
Conversion du code vers le langage demandé
- Syntaxe : `!convertircode <ton sujet ou ton texte>`

### cron
Expression cron expliquée
- Syntaxe : `!cron <ton sujet ou ton texte>`

### css
Style CSS
- Syntaxe : `!css <ton sujet ou ton texte>`

### debug
Diagnostic du bug et correction
- Syntaxe : `!debug <ton sujet ou ton texte>`

### dockerfile
Dockerfile
- Syntaxe : `!dockerfile <ton sujet ou ton texte>`

### erreur
Sens du message d'erreur
- Syntaxe : `!erreur <ton sujet ou ton texte>`

### expliquercode
Explication du code
- Syntaxe : `!expliquercode <ton sujet ou ton texte>`

### gitaide
Commandes git adaptées
- Syntaxe : `!gitaide <ton sujet ou ton texte>`

### htmlpage
Page HTML simple
- Syntaxe : `!htmlpage <ton sujet ou ton texte>`

### json
JSON valide à partir de la description
- Syntaxe : `!json <ton sujet ou ton texte>`

### linuxaide
Commande Linux adaptée
- Syntaxe : `!linuxaide <ton sujet ou ton texte>`

### nomsvar
Noms de variables
- Syntaxe : `!nomsvar <ton sujet ou ton texte>`

### optimiser
Version optimisée
- Syntaxe : `!optimiser <ton sujet ou ton texte>`

### readme
Fichier README
- Syntaxe : `!readme <ton sujet ou ton texte>`

### refactor
Refactorisation lisible
- Syntaxe : `!refactor <ton sujet ou ton texte>`

### regex
Expression régulière expliquée
- Syntaxe : `!regex <ton sujet ou ton texte>`

### requetesql
Requête SQL
- Syntaxe : `!requetesql <ton sujet ou ton texte>`

### schema
Schéma de base de données
- Syntaxe : `!schema <ton sujet ou ton texte>`

### securitecode
Revue de sécurité défensive
- Syntaxe : `!securitecode <ton sujet ou ton texte>`

### termuxaide
Commande Termux adaptée
- Syntaxe : `!termuxaide <ton sujet ou ton texte>`

### tests
Tests unitaires
- Syntaxe : `!tests <ton sujet ou ton texte>`

## conversion

### acre2are
Convertir acre en are
- Syntaxe : `!acre2are <valeur>`

### acre2ft2
Convertir acre en ft2
- Syntaxe : `!acre2ft2 <valeur>`

### acre2ha
Convertir acre en ha
- Syntaxe : `!acre2ha <valeur>`

### acre2km2
Convertir acre en km2
- Syntaxe : `!acre2km2 <valeur>`

### acre2m2
Convertir acre en m2
- Syntaxe : `!acre2m2 <valeur>`

### annee2h
Convertir annee en h
- Syntaxe : `!annee2h <valeur>`

### annee2jour
Convertir annee en jour
- Syntaxe : `!annee2jour <valeur>`

### annee2min
Convertir annee en min
- Syntaxe : `!annee2min <valeur>`

### annee2sec
Convertir annee en sec
- Syntaxe : `!annee2sec <valeur>`

### annee2semaine
Convertir annee en semaine
- Syntaxe : `!annee2semaine <valeur>`

### are2acre
Convertir are en acre
- Syntaxe : `!are2acre <valeur>`

### are2ft2
Convertir are en ft2
- Syntaxe : `!are2ft2 <valeur>`

### are2ha
Convertir are en ha
- Syntaxe : `!are2ha <valeur>`

### are2km2
Convertir are en km2
- Syntaxe : `!are2km2 <valeur>`

### are2m2
Convertir are en m2
- Syntaxe : `!are2m2 <valeur>`

### atm2bar
Convertir atm en bar
- Syntaxe : `!atm2bar <valeur>`

### atm2kpa
Convertir atm en kpa
- Syntaxe : `!atm2kpa <valeur>`

### atm2pa
Convertir atm en pa
- Syntaxe : `!atm2pa <valeur>`

### atm2psi
Convertir atm en psi
- Syntaxe : `!atm2psi <valeur>`

### bar2atm
Convertir bar en atm
- Syntaxe : `!bar2atm <valeur>`

### bar2kpa
Convertir bar en kpa
- Syntaxe : `!bar2kpa <valeur>`

### bar2pa
Convertir bar en pa
- Syntaxe : `!bar2pa <valeur>`

### bar2psi
Convertir bar en psi
- Syntaxe : `!bar2psi <valeur>`

### cal2joule
Convertir cal en joule
- Syntaxe : `!cal2joule <valeur>`

### cal2kcal
Convertir cal en kcal
- Syntaxe : `!cal2kcal <valeur>`

### cal2kj
Convertir cal en kj
- Syntaxe : `!cal2kj <valeur>`

### cal2wh
Convertir cal en wh
- Syntaxe : `!cal2wh <valeur>`

### cl2gal
Convertir cl en gal
- Syntaxe : `!cl2gal <valeur>`

### cl2l
Convertir cl en l
- Syntaxe : `!cl2l <valeur>`

### cl2m3
Convertir cl en m3
- Syntaxe : `!cl2m3 <valeur>`

### cl2ml
Convertir cl en ml
- Syntaxe : `!cl2ml <valeur>`

### cl2pinte
Convertir cl en pinte
- Syntaxe : `!cl2pinte <valeur>`

### cm2ft
Convertir cm en ft
- Syntaxe : `!cm2ft <valeur>`

### cm2inch
Convertir cm en inch
- Syntaxe : `!cm2inch <valeur>`

### cm2km
Convertir cm en km
- Syntaxe : `!cm2km <valeur>`

### cm2m
Convertir cm en m
- Syntaxe : `!cm2m <valeur>`

### cm2mi
Convertir cm en mi
- Syntaxe : `!cm2mi <valeur>`

### cm2mm
Convertir cm en mm
- Syntaxe : `!cm2mm <valeur>`

### cm2nmi
Convertir cm en nmi
- Syntaxe : `!cm2nmi <valeur>`

### cm2yd
Convertir cm en yd
- Syntaxe : `!cm2yd <valeur>`

### ft22acre
Convertir ft2 en acre
- Syntaxe : `!ft22acre <valeur>`

### ft22are
Convertir ft2 en are
- Syntaxe : `!ft22are <valeur>`

### ft22ha
Convertir ft2 en ha
- Syntaxe : `!ft22ha <valeur>`

### ft22km2
Convertir ft2 en km2
- Syntaxe : `!ft22km2 <valeur>`

### ft22m2
Convertir ft2 en m2
- Syntaxe : `!ft22m2 <valeur>`

### ft2cm
Convertir ft en cm
- Syntaxe : `!ft2cm <valeur>`

### ft2inch
Convertir ft en inch
- Syntaxe : `!ft2inch <valeur>`

### ft2km
Convertir ft en km
- Syntaxe : `!ft2km <valeur>`

### ft2m
Convertir ft en m
- Syntaxe : `!ft2m <valeur>`

### ft2mi
Convertir ft en mi
- Syntaxe : `!ft2mi <valeur>`

### ft2mm
Convertir ft en mm
- Syntaxe : `!ft2mm <valeur>`

### g2kg
Convertir g en kg
- Syntaxe : `!g2kg <valeur>`

### g2lb
Convertir g en lb
- Syntaxe : `!g2lb <valeur>`

### g2mg
Convertir g en mg
- Syntaxe : `!g2mg <valeur>`

### g2oz
Convertir g en oz
- Syntaxe : `!g2oz <valeur>`

### g2tonne
Convertir g en tonne
- Syntaxe : `!g2tonne <valeur>`

### gal2cl
Convertir gal en cl
- Syntaxe : `!gal2cl <valeur>`

### gal2l
Convertir gal en l
- Syntaxe : `!gal2l <valeur>`

### gal2m3
Convertir gal en m3
- Syntaxe : `!gal2m3 <valeur>`

### gal2ml
Convertir gal en ml
- Syntaxe : `!gal2ml <valeur>`

### gal2pinte
Convertir gal en pinte
- Syntaxe : `!gal2pinte <valeur>`

### go2ko
Convertir go en ko
- Syntaxe : `!go2ko <valeur>`

### go2mo
Convertir go en mo
- Syntaxe : `!go2mo <valeur>`

### go2octet
Convertir go en octet
- Syntaxe : `!go2octet <valeur>`

### go2to
Convertir go en to
- Syntaxe : `!go2to <valeur>`

### h2annee
Convertir h en annee
- Syntaxe : `!h2annee <valeur>`

### h2jour
Convertir h en jour
- Syntaxe : `!h2jour <valeur>`

### h2min
Convertir h en min
- Syntaxe : `!h2min <valeur>`

### h2sec
Convertir h en sec
- Syntaxe : `!h2sec <valeur>`

### h2semaine
Convertir h en semaine
- Syntaxe : `!h2semaine <valeur>`

### ha2acre
Convertir ha en acre
- Syntaxe : `!ha2acre <valeur>`

### ha2are
Convertir ha en are
- Syntaxe : `!ha2are <valeur>`

### ha2ft2
Convertir ha en ft2
- Syntaxe : `!ha2ft2 <valeur>`

### ha2km2
Convertir ha en km2
- Syntaxe : `!ha2km2 <valeur>`

### ha2m2
Convertir ha en m2
- Syntaxe : `!ha2m2 <valeur>`

### inch2cm
Convertir inch en cm
- Syntaxe : `!inch2cm <valeur>`

### inch2km
Convertir inch en km
- Syntaxe : `!inch2km <valeur>`

### inch2m
Convertir inch en m
- Syntaxe : `!inch2m <valeur>`

### inch2mi
Convertir inch en mi
- Syntaxe : `!inch2mi <valeur>`

### inch2mm
Convertir inch en mm
- Syntaxe : `!inch2mm <valeur>`

### joule2cal
Convertir joule en cal
- Syntaxe : `!joule2cal <valeur>`

### joule2kcal
Convertir joule en kcal
- Syntaxe : `!joule2kcal <valeur>`

### joule2kj
Convertir joule en kj
- Syntaxe : `!joule2kj <valeur>`

### joule2wh
Convertir joule en wh
- Syntaxe : `!joule2wh <valeur>`

### jour2annee
Convertir jour en annee
- Syntaxe : `!jour2annee <valeur>`

### jour2h
Convertir jour en h
- Syntaxe : `!jour2h <valeur>`

### jour2min
Convertir jour en min
- Syntaxe : `!jour2min <valeur>`

### jour2sec
Convertir jour en sec
- Syntaxe : `!jour2sec <valeur>`

### jour2semaine
Convertir jour en semaine
- Syntaxe : `!jour2semaine <valeur>`

### kcal2cal
Convertir kcal en cal
- Syntaxe : `!kcal2cal <valeur>`

### kcal2joule
Convertir kcal en joule
- Syntaxe : `!kcal2joule <valeur>`

### kcal2kj
Convertir kcal en kj
- Syntaxe : `!kcal2kj <valeur>`

### kcal2wh
Convertir kcal en wh
- Syntaxe : `!kcal2wh <valeur>`

### kg2g
Convertir kg en g
- Syntaxe : `!kg2g <valeur>`

### kg2lb
Convertir kg en lb
- Syntaxe : `!kg2lb <valeur>`

### kg2mg
Convertir kg en mg
- Syntaxe : `!kg2mg <valeur>`

### kg2oz
Convertir kg en oz
- Syntaxe : `!kg2oz <valeur>`

### kg2tonne
Convertir kg en tonne
- Syntaxe : `!kg2tonne <valeur>`

### kj2cal
Convertir kj en cal
- Syntaxe : `!kj2cal <valeur>`

### kj2joule
Convertir kj en joule
- Syntaxe : `!kj2joule <valeur>`

### kj2kcal
Convertir kj en kcal
- Syntaxe : `!kj2kcal <valeur>`

### kj2wh
Convertir kj en wh
- Syntaxe : `!kj2wh <valeur>`

### km22acre
Convertir km2 en acre
- Syntaxe : `!km22acre <valeur>`

### km22are
Convertir km2 en are
- Syntaxe : `!km22are <valeur>`

### km22ft2
Convertir km2 en ft2
- Syntaxe : `!km22ft2 <valeur>`

### km22ha
Convertir km2 en ha
- Syntaxe : `!km22ha <valeur>`

### km22m2
Convertir km2 en m2
- Syntaxe : `!km22m2 <valeur>`

### km2cm
Convertir km en cm
- Syntaxe : `!km2cm <valeur>`

### km2ft
Convertir km en ft
- Syntaxe : `!km2ft <valeur>`

### km2inch
Convertir km en inch
- Syntaxe : `!km2inch <valeur>`

### km2m
Convertir km en m
- Syntaxe : `!km2m <valeur>`

### km2mi
Convertir km en mi
- Syntaxe : `!km2mi <valeur>`

### km2mm
Convertir km en mm
- Syntaxe : `!km2mm <valeur>`

### km2nmi
Convertir km en nmi
- Syntaxe : `!km2nmi <valeur>`

### km2yd
Convertir km en yd
- Syntaxe : `!km2yd <valeur>`

### kmh2mph
Convertir kmh en mph
- Syntaxe : `!kmh2mph <valeur>`

### kmh2ms
Convertir kmh en ms
- Syntaxe : `!kmh2ms <valeur>`

### kmh2noeud
Convertir kmh en noeud
- Syntaxe : `!kmh2noeud <valeur>`

### ko2go
Convertir ko en go
- Syntaxe : `!ko2go <valeur>`

### ko2mo
Convertir ko en mo
- Syntaxe : `!ko2mo <valeur>`

### ko2octet
Convertir ko en octet
- Syntaxe : `!ko2octet <valeur>`

### ko2to
Convertir ko en to
- Syntaxe : `!ko2to <valeur>`

### kpa2atm
Convertir kpa en atm
- Syntaxe : `!kpa2atm <valeur>`

### kpa2bar
Convertir kpa en bar
- Syntaxe : `!kpa2bar <valeur>`

### kpa2pa
Convertir kpa en pa
- Syntaxe : `!kpa2pa <valeur>`

### kpa2psi
Convertir kpa en psi
- Syntaxe : `!kpa2psi <valeur>`

### l2cl
Convertir l en cl
- Syntaxe : `!l2cl <valeur>`

### l2gal
Convertir l en gal
- Syntaxe : `!l2gal <valeur>`

### l2m3
Convertir l en m3
- Syntaxe : `!l2m3 <valeur>`

### l2ml
Convertir l en ml
- Syntaxe : `!l2ml <valeur>`

### l2pinte
Convertir l en pinte
- Syntaxe : `!l2pinte <valeur>`

### lb2g
Convertir lb en g
- Syntaxe : `!lb2g <valeur>`

### lb2kg
Convertir lb en kg
- Syntaxe : `!lb2kg <valeur>`

### lb2mg
Convertir lb en mg
- Syntaxe : `!lb2mg <valeur>`

### lb2oz
Convertir lb en oz
- Syntaxe : `!lb2oz <valeur>`

### lb2tonne
Convertir lb en tonne
- Syntaxe : `!lb2tonne <valeur>`

### m22acre
Convertir m2 en acre
- Syntaxe : `!m22acre <valeur>`

### m22are
Convertir m2 en are
- Syntaxe : `!m22are <valeur>`

### m22ft2
Convertir m2 en ft2
- Syntaxe : `!m22ft2 <valeur>`

### m22ha
Convertir m2 en ha
- Syntaxe : `!m22ha <valeur>`

### m22km2
Convertir m2 en km2
- Syntaxe : `!m22km2 <valeur>`

### m2cm
Convertir m en cm
- Syntaxe : `!m2cm <valeur>`

### m2ft
Convertir m en ft
- Syntaxe : `!m2ft <valeur>`

### m2inch
Convertir m en inch
- Syntaxe : `!m2inch <valeur>`

### m2km
Convertir m en km
- Syntaxe : `!m2km <valeur>`

### m2mi
Convertir m en mi
- Syntaxe : `!m2mi <valeur>`

### m2mm
Convertir m en mm
- Syntaxe : `!m2mm <valeur>`

### m2nmi
Convertir m en nmi
- Syntaxe : `!m2nmi <valeur>`

### m2yd
Convertir m en yd
- Syntaxe : `!m2yd <valeur>`

### m32cl
Convertir m3 en cl
- Syntaxe : `!m32cl <valeur>`

### m32gal
Convertir m3 en gal
- Syntaxe : `!m32gal <valeur>`

### m32l
Convertir m3 en l
- Syntaxe : `!m32l <valeur>`

### m32ml
Convertir m3 en ml
- Syntaxe : `!m32ml <valeur>`

### m32pinte
Convertir m3 en pinte
- Syntaxe : `!m32pinte <valeur>`

### mg2g
Convertir mg en g
- Syntaxe : `!mg2g <valeur>`

### mg2kg
Convertir mg en kg
- Syntaxe : `!mg2kg <valeur>`

### mg2lb
Convertir mg en lb
- Syntaxe : `!mg2lb <valeur>`

### mg2oz
Convertir mg en oz
- Syntaxe : `!mg2oz <valeur>`

### mg2tonne
Convertir mg en tonne
- Syntaxe : `!mg2tonne <valeur>`

### mi2cm
Convertir mi en cm
- Syntaxe : `!mi2cm <valeur>`

### mi2ft
Convertir mi en ft
- Syntaxe : `!mi2ft <valeur>`

### mi2inch
Convertir mi en inch
- Syntaxe : `!mi2inch <valeur>`

### mi2km
Convertir mi en km
- Syntaxe : `!mi2km <valeur>`

### mi2m
Convertir mi en m
- Syntaxe : `!mi2m <valeur>`

### mi2mm
Convertir mi en mm
- Syntaxe : `!mi2mm <valeur>`

### mi2yd
Convertir mi en yd
- Syntaxe : `!mi2yd <valeur>`

### min2annee
Convertir min en annee
- Syntaxe : `!min2annee <valeur>`

### min2h
Convertir min en h
- Syntaxe : `!min2h <valeur>`

### min2jour
Convertir min en jour
- Syntaxe : `!min2jour <valeur>`

### min2sec
Convertir min en sec
- Syntaxe : `!min2sec <valeur>`

### min2semaine
Convertir min en semaine
- Syntaxe : `!min2semaine <valeur>`

### ml2cl
Convertir ml en cl
- Syntaxe : `!ml2cl <valeur>`

### ml2gal
Convertir ml en gal
- Syntaxe : `!ml2gal <valeur>`

### ml2l
Convertir ml en l
- Syntaxe : `!ml2l <valeur>`

### ml2m3
Convertir ml en m3
- Syntaxe : `!ml2m3 <valeur>`

### ml2pinte
Convertir ml en pinte
- Syntaxe : `!ml2pinte <valeur>`

### mm2cm
Convertir mm en cm
- Syntaxe : `!mm2cm <valeur>`

### mm2ft
Convertir mm en ft
- Syntaxe : `!mm2ft <valeur>`

### mm2inch
Convertir mm en inch
- Syntaxe : `!mm2inch <valeur>`

### mm2km
Convertir mm en km
- Syntaxe : `!mm2km <valeur>`

### mm2m
Convertir mm en m
- Syntaxe : `!mm2m <valeur>`

### mm2mi
Convertir mm en mi
- Syntaxe : `!mm2mi <valeur>`

### mm2nmi
Convertir mm en nmi
- Syntaxe : `!mm2nmi <valeur>`

### mm2yd
Convertir mm en yd
- Syntaxe : `!mm2yd <valeur>`

### mo2go
Convertir mo en go
- Syntaxe : `!mo2go <valeur>`

### mo2ko
Convertir mo en ko
- Syntaxe : `!mo2ko <valeur>`

### mo2octet
Convertir mo en octet
- Syntaxe : `!mo2octet <valeur>`

### mo2to
Convertir mo en to
- Syntaxe : `!mo2to <valeur>`

### mph2kmh
Convertir mph en kmh
- Syntaxe : `!mph2kmh <valeur>`

### mph2ms
Convertir mph en ms
- Syntaxe : `!mph2ms <valeur>`

### mph2noeud
Convertir mph en noeud
- Syntaxe : `!mph2noeud <valeur>`

### ms2kmh
Convertir ms en kmh
- Syntaxe : `!ms2kmh <valeur>`

### ms2mph
Convertir ms en mph
- Syntaxe : `!ms2mph <valeur>`

### ms2noeud
Convertir ms en noeud
- Syntaxe : `!ms2noeud <valeur>`

### nmi2cm
Convertir nmi en cm
- Syntaxe : `!nmi2cm <valeur>`

### nmi2km
Convertir nmi en km
- Syntaxe : `!nmi2km <valeur>`

### nmi2m
Convertir nmi en m
- Syntaxe : `!nmi2m <valeur>`

### noeud2kmh
Convertir noeud en kmh
- Syntaxe : `!noeud2kmh <valeur>`

### noeud2mph
Convertir noeud en mph
- Syntaxe : `!noeud2mph <valeur>`

### noeud2ms
Convertir noeud en ms
- Syntaxe : `!noeud2ms <valeur>`

### octet2go
Convertir octet en go
- Syntaxe : `!octet2go <valeur>`

### octet2ko
Convertir octet en ko
- Syntaxe : `!octet2ko <valeur>`

### octet2mo
Convertir octet en mo
- Syntaxe : `!octet2mo <valeur>`

### octet2to
Convertir octet en to
- Syntaxe : `!octet2to <valeur>`

### oz2g
Convertir oz en g
- Syntaxe : `!oz2g <valeur>`

### oz2kg
Convertir oz en kg
- Syntaxe : `!oz2kg <valeur>`

### oz2lb
Convertir oz en lb
- Syntaxe : `!oz2lb <valeur>`

### oz2mg
Convertir oz en mg
- Syntaxe : `!oz2mg <valeur>`

### oz2tonne
Convertir oz en tonne
- Syntaxe : `!oz2tonne <valeur>`

### pa2atm
Convertir pa en atm
- Syntaxe : `!pa2atm <valeur>`

### pa2bar
Convertir pa en bar
- Syntaxe : `!pa2bar <valeur>`

### pa2kpa
Convertir pa en kpa
- Syntaxe : `!pa2kpa <valeur>`

### pa2psi
Convertir pa en psi
- Syntaxe : `!pa2psi <valeur>`

### pinte2cl
Convertir pinte en cl
- Syntaxe : `!pinte2cl <valeur>`

### pinte2gal
Convertir pinte en gal
- Syntaxe : `!pinte2gal <valeur>`

### pinte2l
Convertir pinte en l
- Syntaxe : `!pinte2l <valeur>`

### pinte2m3
Convertir pinte en m3
- Syntaxe : `!pinte2m3 <valeur>`

### pinte2ml
Convertir pinte en ml
- Syntaxe : `!pinte2ml <valeur>`

### psi2atm
Convertir psi en atm
- Syntaxe : `!psi2atm <valeur>`

### psi2bar
Convertir psi en bar
- Syntaxe : `!psi2bar <valeur>`

### psi2kpa
Convertir psi en kpa
- Syntaxe : `!psi2kpa <valeur>`

### psi2pa
Convertir psi en pa
- Syntaxe : `!psi2pa <valeur>`

### sec2annee
Convertir sec en annee
- Syntaxe : `!sec2annee <valeur>`

### sec2h
Convertir sec en h
- Syntaxe : `!sec2h <valeur>`

### sec2jour
Convertir sec en jour
- Syntaxe : `!sec2jour <valeur>`

### sec2min
Convertir sec en min
- Syntaxe : `!sec2min <valeur>`

### sec2semaine
Convertir sec en semaine
- Syntaxe : `!sec2semaine <valeur>`

### semaine2annee
Convertir semaine en annee
- Syntaxe : `!semaine2annee <valeur>`

### semaine2h
Convertir semaine en h
- Syntaxe : `!semaine2h <valeur>`

### semaine2jour
Convertir semaine en jour
- Syntaxe : `!semaine2jour <valeur>`

### semaine2min
Convertir semaine en min
- Syntaxe : `!semaine2min <valeur>`

### semaine2sec
Convertir semaine en sec
- Syntaxe : `!semaine2sec <valeur>`

### to2go
Convertir to en go
- Syntaxe : `!to2go <valeur>`

### to2ko
Convertir to en ko
- Syntaxe : `!to2ko <valeur>`

### to2mo
Convertir to en mo
- Syntaxe : `!to2mo <valeur>`

### to2octet
Convertir to en octet
- Syntaxe : `!to2octet <valeur>`

### tonne2g
Convertir tonne en g
- Syntaxe : `!tonne2g <valeur>`

### tonne2kg
Convertir tonne en kg
- Syntaxe : `!tonne2kg <valeur>`

### tonne2lb
Convertir tonne en lb
- Syntaxe : `!tonne2lb <valeur>`

### tonne2mg
Convertir tonne en mg
- Syntaxe : `!tonne2mg <valeur>`

### tonne2oz
Convertir tonne en oz
- Syntaxe : `!tonne2oz <valeur>`

### wh2cal
Convertir wh en cal
- Syntaxe : `!wh2cal <valeur>`

### wh2joule
Convertir wh en joule
- Syntaxe : `!wh2joule <valeur>`

### wh2kcal
Convertir wh en kcal
- Syntaxe : `!wh2kcal <valeur>`

### wh2kj
Convertir wh en kj
- Syntaxe : `!wh2kj <valeur>`

### yd2cm
Convertir yd en cm
- Syntaxe : `!yd2cm <valeur>`

### yd2km
Convertir yd en km
- Syntaxe : `!yd2km <valeur>`

### yd2m
Convertir yd en m
- Syntaxe : `!yd2m <valeur>`

### yd2mm
Convertir yd en mm
- Syntaxe : `!yd2mm <valeur>`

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

## ecriture

### acrostiche
Acrostiche sur le mot donné
- Syntaxe : `!acrostiche <ton sujet ou ton texte>`

### allonger
Version plus développée
- Syntaxe : `!allonger <ton sujet ou ton texte>`

### anniversaire
Message d'anniversaire
- Syntaxe : `!anniversaire <ton sujet ou ton texte>`

### annonce
Annonce claire
- Syntaxe : `!annonce <ton sujet ou ton texte>`

### antonymes
Antonymes
- Syntaxe : `!antonymes <ton sujet ou ton texte>`

### biographie
Biographie à partir des informations données
- Syntaxe : `!biographie <ton sujet ou ton texte>`

### blague2
Blague originale et bienveillante
- Syntaxe : `!blague2 <ton sujet ou ton texte>`

### bonneannee
Vœux de nouvel an
- Syntaxe : `!bonneannee <ton sujet ou ton texte>`

### chronologie
Chronologie
- Syntaxe : `!chronologie <ton sujet ou ton texte>`

### communique
Communiqué
- Syntaxe : `!communique <ton sujet ou ton texte>`

### conclusion
Conclusion
- Syntaxe : `!conclusion <ton sujet ou ton texte>`

### condoleances
Message de condoléances
- Syntaxe : `!condoleances <ton sujet ou ton texte>`

### conte
Conte court
- Syntaxe : `!conte <ton sujet ou ton texte>`

### corriger
Correction orthographe et grammaire
- Syntaxe : `!corriger <ton sujet ou ton texte>`

### definir
Définition avec exemple
- Syntaxe : `!definir <ton sujet ou ton texte>`

### demande
Demande administrative
- Syntaxe : `!demande <ton sujet ou ton texte>`

### description
Description vivante
- Syntaxe : `!description <ton sujet ou ton texte>`

### detendre
Version décontractée
- Syntaxe : `!detendre <ton sujet ou ton texte>`

### devinettes
Trois devinettes avec réponses
- Syntaxe : `!devinettes <ton sujet ou ton texte>`

### dialogue
Dialogue entre personnages
- Syntaxe : `!dialogue <ton sujet ou ton texte>`

### discours
Discours court
- Syntaxe : `!discours <ton sujet ou ton texte>`

### dissertation
Plan de dissertation avec problématique
- Syntaxe : `!dissertation <ton sujet ou ton texte>`

### encouragement
Message d'encouragement
- Syntaxe : `!encouragement <ton sujet ou ton texte>`

### etymologie
Origine du mot
- Syntaxe : `!etymologie <ton sujet ou ton texte>`

### excuses
Message d'excuses sincères
- Syntaxe : `!excuses <ton sujet ou ton texte>`

### expression
Sens d'une expression
- Syntaxe : `!expression <ton sujet ou ton texte>`

### fable
Fable avec morale
- Syntaxe : `!fable <ton sujet ou ton texte>`

### felicitations
Message de félicitations
- Syntaxe : `!felicitations <ton sujet ou ton texte>`

### formaliser
Version formelle
- Syntaxe : `!formaliser <ton sujet ou ton texte>`

### haikuperso
Haïku original
- Syntaxe : `!haikuperso <ton sujet ou ton texte>`

### interview
Questions d'interview
- Syntaxe : `!interview <ton sujet ou ton texte>`

### introduction
Introduction
- Syntaxe : `!introduction <ton sujet ou ton texte>`

### invitation
Invitation
- Syntaxe : `!invitation <ton sujet ou ton texte>`

### lettre
Lettre soignée
- Syntaxe : `!lettre <ton sujet ou ton texte>`

### lettremotivation
Lettre de motivation
- Syntaxe : `!lettremotivation <ton sujet ou ton texte>`

### mariage
Vœux de mariage
- Syntaxe : `!mariage <ton sujet ou ton texte>`

### monde
Univers de fiction
- Syntaxe : `!monde <ton sujet ou ton texte>`

### motscles
Mots-clés principaux
- Syntaxe : `!motscles <ton sujet ou ton texte>`

### naissance
Vœux de naissance
- Syntaxe : `!naissance <ton sujet ou ton texte>`

### narrer
Récit à la première personne
- Syntaxe : `!narrer <ton sujet ou ton texte>`

### nouvelle
Nouvelle courte
- Syntaxe : `!nouvelle <ton sujet ou ton texte>`

### paragraphe
Paragraphe argumenté
- Syntaxe : `!paragraphe <ton sujet ou ton texte>`

### personnage
Fiche de personnage
- Syntaxe : `!personnage <ton sujet ou ton texte>`

### plan
Plan détaillé
- Syntaxe : `!plan <ton sujet ou ton texte>`

### poesie
Poème original
- Syntaxe : `!poesie <ton sujet ou ton texte>`

### ponctuer
Texte bien ponctué
- Syntaxe : `!ponctuer <ton sujet ou ton texte>`

### puces
Liste à puces
- Syntaxe : `!puces <ton sujet ou ton texte>`

### raccourcir
Version courte
- Syntaxe : `!raccourcir <ton sujet ou ton texte>`

### reclamation
Réclamation ferme et polie
- Syntaxe : `!reclamation <ton sujet ou ton texte>`

### reformuler
Reformulation fluide
- Syntaxe : `!reformuler <ton sujet ou ton texte>`

### remerciement
Message de remerciement
- Syntaxe : `!remerciement <ton sujet ou ton texte>`

### resumer
Résumé clair
- Syntaxe : `!resumer <ton sujet ou ton texte>`

### rimes
Liste de rimes
- Syntaxe : `!rimes <ton sujet ou ton texte>`

### scenario
Scène de film originale
- Syntaxe : `!scenario <ton sujet ou ton texte>`

### simplifier
Version simple à comprendre
- Syntaxe : `!simplifier <ton sujet ou ton texte>`

### synonymes
Synonymes
- Syntaxe : `!synonymes <ton sujet ou ton texte>`

### tableau
Tableau comparatif en texte
- Syntaxe : `!tableau <ton sujet ou ton texte>`

### temoignage
Modèle de témoignage à compléter
- Syntaxe : `!temoignage <ton sujet ou ton texte>`

### titre
Dix titres accrocheurs
- Syntaxe : `!titre <ton sujet ou ton texte>`

### toast
Toast de fête
- Syntaxe : `!toast <ton sujet ou ton texte>`

## etudes

### analogie
Analogie parlante
- Syntaxe : `!analogie <ton sujet ou ton texte>`

### anglaiscours
Leçon d'anglais courte
- Syntaxe : `!anglaiscours <ton sujet ou ton texte>`

### avantages
Avantages et inconvénients
- Syntaxe : `!avantages <ton sujet ou ton texte>`

### biologie
Explication de biologie
- Syntaxe : `!biologie <ton sujet ou ton texte>`

### chimie
Explication de chimie
- Syntaxe : `!chimie <ton sujet ou ton texte>`

### comment
Étapes concrètes
- Syntaxe : `!comment <ton sujet ou ton texte>`

### commentaire
Plan de commentaire de texte
- Syntaxe : `!commentaire <ton sujet ou ton texte>`

### conjuguer
Conjugaison aux temps principaux
- Syntaxe : `!conjuguer <ton sujet ou ton texte>`

### corrigerexo
Correction détaillée de l'exercice
- Syntaxe : `!corrigerexo <ton sujet ou ton texte>`

### culture
Cinq faits de culture générale
- Syntaxe : `!culture <ton sujet ou ton texte>`

### debat
Arguments pour et contre
- Syntaxe : `!debat <ton sujet ou ton texte>`

### dictee
Court texte de dictée
- Syntaxe : `!dictee <ton sujet ou ton texte>`

### difference
Différence entre les notions
- Syntaxe : `!difference <ton sujet ou ton texte>`

### droit
Explication juridique générale, pas un conseil
- Syntaxe : `!droit <ton sujet ou ton texte>`

### economie
Explication économique
- Syntaxe : `!economie <ton sujet ou ton texte>`

### exercice
Exercice avec corrigé
- Syntaxe : `!exercice <ton sujet ou ton texte>`

### expliquer
Explication pas à pas
- Syntaxe : `!expliquer <ton sujet ou ton texte>`

### expliquerenfant
Explication pour un enfant de 10 ans
- Syntaxe : `!expliquerenfant <ton sujet ou ton texte>`

### expose
Plan d'exposé
- Syntaxe : `!expose <ton sujet ou ton texte>`

### fiche
Fiche de révision
- Syntaxe : `!fiche <ton sujet ou ton texte>`

### flashcards
Dix cartes question-réponse
- Syntaxe : `!flashcards <ton sujet ou ton texte>`

### francais
Explication de grammaire française
- Syntaxe : `!francais <ton sujet ou ton texte>`

### geographie
Explication de géographie
- Syntaxe : `!geographie <ton sujet ou ton texte>`

### histoire
Explication historique
- Syntaxe : `!histoire <ton sujet ou ton texte>`

### memo
Moyen mnémotechnique
- Syntaxe : `!memo <ton sujet ou ton texte>`

### methode
Méthode de travail
- Syntaxe : `!methode <ton sujet ou ton texte>`

### oral
Préparation d'oral
- Syntaxe : `!oral <ton sujet ou ton texte>`

### philo
Problématisation philosophique
- Syntaxe : `!philo <ton sujet ou ton texte>`

### physique
Résolution détaillée du problème de physique
- Syntaxe : `!physique <ton sujet ou ton texte>`

### planrevision
Planning de révision
- Syntaxe : `!planrevision <ton sujet ou ton texte>`

### pourquoi
Réponse argumentée à la question pourquoi
- Syntaxe : `!pourquoi <ton sujet ou ton texte>`

### qcm
Cinq questions à choix multiples avec corrigé
- Syntaxe : `!qcm <ton sujet ou ton texte>`

### sourcesidees
Pistes de sources fiables à vérifier
- Syntaxe : `!sourcesidees <ton sujet ou ton texte>`

### vraifaux
Cinq affirmations vrai ou faux avec corrigé
- Syntaxe : `!vraifaux <ton sujet ou ton texte>`

### vulgariser
Vulgarisation
- Syntaxe : `!vulgariser <ton sujet ou ton texte>`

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

## langues

### tr-am
La traduction en amharique, sans commentaire
- Syntaxe : `!tr-am <ton sujet ou ton texte>`

### tr-ar
La traduction en arabe, sans commentaire
- Syntaxe : `!tr-ar <ton sujet ou ton texte>`

### tr-bm
La traduction en bambara, sans commentaire
- Syntaxe : `!tr-bm <ton sujet ou ton texte>`

### tr-bn
La traduction en bengali, sans commentaire
- Syntaxe : `!tr-bn <ton sujet ou ton texte>`

### tr-cs
La traduction en tchèque, sans commentaire
- Syntaxe : `!tr-cs <ton sujet ou ton texte>`

### tr-de
La traduction en allemand, sans commentaire
- Syntaxe : `!tr-de <ton sujet ou ton texte>`

### tr-el
La traduction en grec, sans commentaire
- Syntaxe : `!tr-el <ton sujet ou ton texte>`

### tr-en
La traduction en anglais, sans commentaire
- Syntaxe : `!tr-en <ton sujet ou ton texte>`

### tr-es
La traduction en espagnol, sans commentaire
- Syntaxe : `!tr-es <ton sujet ou ton texte>`

### tr-fa
La traduction en persan, sans commentaire
- Syntaxe : `!tr-fa <ton sujet ou ton texte>`

### tr-ff
La traduction en peul, sans commentaire
- Syntaxe : `!tr-ff <ton sujet ou ton texte>`

### tr-fr
La traduction en français, sans commentaire
- Syntaxe : `!tr-fr <ton sujet ou ton texte>`

### tr-ha
La traduction en haoussa, sans commentaire
- Syntaxe : `!tr-ha <ton sujet ou ton texte>`

### tr-he
La traduction en hébreu, sans commentaire
- Syntaxe : `!tr-he <ton sujet ou ton texte>`

### tr-hi
La traduction en hindi, sans commentaire
- Syntaxe : `!tr-hi <ton sujet ou ton texte>`

### tr-id
La traduction en indonésien, sans commentaire
- Syntaxe : `!tr-id <ton sujet ou ton texte>`

### tr-ig
La traduction en igbo, sans commentaire
- Syntaxe : `!tr-ig <ton sujet ou ton texte>`

### tr-it
La traduction en italien, sans commentaire
- Syntaxe : `!tr-it <ton sujet ou ton texte>`

### tr-ja
La traduction en japonais, sans commentaire
- Syntaxe : `!tr-ja <ton sujet ou ton texte>`

### tr-ko
La traduction en coréen, sans commentaire
- Syntaxe : `!tr-ko <ton sujet ou ton texte>`

### tr-ln
La traduction en lingala, sans commentaire
- Syntaxe : `!tr-ln <ton sujet ou ton texte>`

### tr-ms
La traduction en malais, sans commentaire
- Syntaxe : `!tr-ms <ton sujet ou ton texte>`

### tr-nl
La traduction en néerlandais, sans commentaire
- Syntaxe : `!tr-nl <ton sujet ou ton texte>`

### tr-pl
La traduction en polonais, sans commentaire
- Syntaxe : `!tr-pl <ton sujet ou ton texte>`

### tr-pt
La traduction en portugais, sans commentaire
- Syntaxe : `!tr-pt <ton sujet ou ton texte>`

### tr-ro
La traduction en roumain, sans commentaire
- Syntaxe : `!tr-ro <ton sujet ou ton texte>`

### tr-ru
La traduction en russe, sans commentaire
- Syntaxe : `!tr-ru <ton sujet ou ton texte>`

### tr-so
La traduction en somali, sans commentaire
- Syntaxe : `!tr-so <ton sujet ou ton texte>`

### tr-sv
La traduction en suédois, sans commentaire
- Syntaxe : `!tr-sv <ton sujet ou ton texte>`

### tr-sw
La traduction en swahili, sans commentaire
- Syntaxe : `!tr-sw <ton sujet ou ton texte>`

### tr-th
La traduction en thaï, sans commentaire
- Syntaxe : `!tr-th <ton sujet ou ton texte>`

### tr-tmh
La traduction en tamasheq, sans commentaire
- Syntaxe : `!tr-tmh <ton sujet ou ton texte>`

### tr-tr
La traduction en turc, sans commentaire
- Syntaxe : `!tr-tr <ton sujet ou ton texte>`

### tr-uk
La traduction en ukrainien, sans commentaire
- Syntaxe : `!tr-uk <ton sujet ou ton texte>`

### tr-ur
La traduction en ourdou, sans commentaire
- Syntaxe : `!tr-ur <ton sujet ou ton texte>`

### tr-vi
La traduction en vietnamien, sans commentaire
- Syntaxe : `!tr-vi <ton sujet ou ton texte>`

### tr-wo
La traduction en wolof, sans commentaire
- Syntaxe : `!tr-wo <ton sujet ou ton texte>`

### tr-yo
La traduction en yoruba, sans commentaire
- Syntaxe : `!tr-yo <ton sujet ou ton texte>`

### tr-zarma
La traduction en zarma, sans commentaire
- Syntaxe : `!tr-zarma <ton sujet ou ton texte>`

### tr-zh
La traduction en chinois, sans commentaire
- Syntaxe : `!tr-zh <ton sujet ou ton texte>`

## maths

### airecarre
Aire d’un carré
- Syntaxe : `!airecarre <a>`

### airecercle
Aire d’un cercle (rayon)
- Syntaxe : `!airecercle <a>`

### airerectangle
Aire d’un rectangle
- Syntaxe : `!airerectangle <a> <b>`

### airetrapeze
Aire d’un trapèze (B, b, h)
- Syntaxe : `!airetrapeze <a> <b> <c>`

### airetriangle
Aire d’un triangle (base, hauteur)
- Syntaxe : `!airetriangle <a> <b>`

### benefice
Bénéfice (coût, prix)
- Syntaxe : `!benefice <a> <b>`

### carre
Carré d’un nombre
- Syntaxe : `!carre <a>`

### circonference
Circonférence (rayon)
- Syntaxe : `!circonference <a>`

### courantohm
Courant I=U/R
- Syntaxe : `!courantohm <a> <b>`

### cube
Cube
- Syntaxe : `!cube <a>`

### densite
Masse volumique (masse, volume)
- Syntaxe : `!densite <a> <b>`

### distancekm
Distance (vitesse, temps)
- Syntaxe : `!distancekm <a> <b>`

### duree
Durée (distance, vitesse)
- Syntaxe : `!duree <a> <b>`

### energiekwh
Énergie en kWh (watts, heures)
- Syntaxe : `!energiekwh <a> <b>`

### factorielle
Factorielle
- Syntaxe : `!factorielle <a>`

### horstaxe
Prix HT (TTC, taux)
- Syntaxe : `!horstaxe <a> <b>`

### hypotenuse
Hypoténuse
- Syntaxe : `!hypotenuse <a> <b>`

### interetcompose
Capital composé (capital, %, années)
- Syntaxe : `!interetcompose <a> <b> <c>`

### interetsimple
Intérêt simple (capital, %, années)
- Syntaxe : `!interetsimple <a> <b> <c>`

### inverse
Inverse 1/x
- Syntaxe : `!inverse <a>`

### majoration
Prix après hausse (prix, %)
- Syntaxe : `!majoration <a> <b>`

### marge
Marge en % (coût, prix)
- Syntaxe : `!marge <a> <b>`

### modulo
Reste de la division
- Syntaxe : `!modulo <a> <b>`

### partager
Part par personne (montant, personnes)
- Syntaxe : `!partager <a> <b>`

### partpourcent
Quel pourcentage est a de b
- Syntaxe : `!partpourcent <a> <b>`

### perimetrerectangle
Périmètre d’un rectangle
- Syntaxe : `!perimetrerectangle <a> <b>`

### pgcd
Plus grand diviseur commun
- Syntaxe : `!pgcd <a> <b>`

### pourboire
Pourboire (montant, %)
- Syntaxe : `!pourboire <a> <b>`

### pourcentde
a % de b
- Syntaxe : `!pourcentde <a> <b>`

### ppcm
Plus petit multiple commun
- Syntaxe : `!ppcm <a> <b>`

### puissance
Puissance a^b
- Syntaxe : `!puissance <a> <b>`

### puissancew
Puissance P=UI
- Syntaxe : `!puissancew <a> <b>`

### racine
Racine carrée
- Syntaxe : `!racine <a>`

### racinecubique
Racine cubique
- Syntaxe : `!racinecubique <a>`

### remise
Prix après remise (prix, %)
- Syntaxe : `!remise <a> <b>`

### tensionohm
Tension U=RI
- Syntaxe : `!tensionohm <a> <b>`

### tva
Prix TTC (HT, taux)
- Syntaxe : `!tva <a> <b>`

### variation
Variation en % de a vers b
- Syntaxe : `!variation <a> <b>`

### vitesse
Vitesse (distance, temps)
- Syntaxe : `!vitesse <a> <b>`

### volumecone
Volume d’un cône (rayon, hauteur)
- Syntaxe : `!volumecone <a> <b>`

### volumecube
Volume d’un cube
- Syntaxe : `!volumecube <a>`

### volumecylindre
Volume d’un cylindre (rayon, hauteur)
- Syntaxe : `!volumecylindre <a> <b>`

### volumepave
Volume d’un pavé
- Syntaxe : `!volumepave <a> <b> <c>`

### volumesphere
Volume d’une sphère (rayon)
- Syntaxe : `!volumesphere <a>`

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

### voeux
Vœux d’anniversaire reçus sur le site (propriétaire)
- Syntaxe : `!voeux | !voeux ok <n|tout> | !voeux non <n>`

## premium

### antibug — alias : anti-bug
[Premium] Protection automatique contre les bots qui bloquent ou plantent les discussions
- Syntaxe : `!antibug statut | !antibug off | !antibug on | !antibug log`

### apidoc
[Premium] Documentation d'API
- Syntaxe : `!apidoc <ton sujet ou ton texte>`

### appidee
[Premium] Idées d'applications avec modèle de revenus
- Syntaxe : `!appidee <ton sujet ou ton texte>`

### architecture
[Premium] Architecture logicielle
- Syntaxe : `!architecture <ton sujet ou ton texte>`

### argumentaire
[Premium] Argumentaire de vente
- Syntaxe : `!argumentaire <ton sujet ou ton texte>`

### auditux
[Premium] Audit d'expérience utilisateur
- Syntaxe : `!auditux <ton sujet ou ton texte>`

### businessplan
[Premium] Business plan structuré
- Syntaxe : `!businessplan <ton sujet ou ton texte>`

### cahiercharges
[Premium] Cahier des charges
- Syntaxe : `!cahiercharges <ton sujet ou ton texte>`

### calendriercontenu
[Premium] Calendrier de contenu sur 30 jours
- Syntaxe : `!calendriercontenu <ton sujet ou ton texte>`

### campagne
[Premium] Campagne marketing
- Syntaxe : `!campagne <ton sujet ou ton texte>`

### cgv
[Premium] Trame de conditions de vente à faire relire
- Syntaxe : `!cgv <ton sujet ou ton texte>`

### chaine — alias : channel, chaîne
[Premium] Publier ou programmer un message dans une chaîne WhatsApp dont le compte est administrateur
- Syntaxe : `!chaine <lien ou id @newsletter> <texte> | réponds à une image/vidéo avec !chaine <lien> | !chaine <lien> programme demain 8h <texte> | !chaine liste | !chaine annuler <id>`

### coachingpro
[Premium] Plan de progression professionnelle
- Syntaxe : `!coachingpro <ton sujet ou ton texte>`

### confidentialite
[Premium] Trame de politique de confidentialité
- Syntaxe : `!confidentialite <ton sujet ou ton texte>`

### contrat
[Premium] Modèle de contrat à faire relire
- Syntaxe : `!contrat <ton sujet ou ton texte>`

### crise
[Premium] Réponse de communication de crise
- Syntaxe : `!crise <ton sujet ou ton texte>`

### cv
[Premium] CV structuré
- Syntaxe : `!cv <ton sujet ou ton texte>`

### devis
[Premium] Modèle de devis
- Syntaxe : `!devis <ton sujet ou ton texte>`

### emailing
[Premium] Séquence d'e-mails
- Syntaxe : `!emailing <ton sujet ou ton texte>`

### entretien
[Premium] Simulation d'entretien avec réponses
- Syntaxe : `!entretien <ton sujet ou ton texte>`

### etudemarche
[Premium] Trame d'étude de marché avec hypothèses à vérifier
- Syntaxe : `!etudemarche <ton sujet ou ton texte>`

### facture
[Premium] Modèle de facture
- Syntaxe : `!facture <ton sujet ou ton texte>`

### ficheproduit
[Premium] Fiche produit
- Syntaxe : `!ficheproduit <ton sujet ou ton texte>`

### financement
[Premium] Pistes de financement à vérifier
- Syntaxe : `!financement <ton sujet ou ton texte>`

### formation
[Premium] Plan de formation
- Syntaxe : `!formation <ton sujet ou ton texte>`

### fournisseur
[Premium] Message à un fournisseur
- Syntaxe : `!fournisseur <ton sujet ou ton texte>`

### kpi
[Premium] Indicateurs de suivi
- Syntaxe : `!kpi <ton sujet ou ton texte>`

### landing
[Premium] Structure et textes d'une landing page
- Syntaxe : `!landing <ton sujet ou ton texte>`

### memoire
[Premium] Plan de mémoire universitaire
- Syntaxe : `!memoire <ton sujet ou ton texte>`

### monetiser
[Premium] Plan de monétisation
- Syntaxe : `!monetiser <ton sujet ou ton texte>`

### negociation
[Premium] Stratégie de négociation
- Syntaxe : `!negociation <ton sujet ou ton texte>`

### newsletter
[Premium] Newsletter
- Syntaxe : `!newsletter <ton sujet ou ton texte>`

### nommarque
[Premium] Noms de marque
- Syntaxe : `!nommarque <ton sujet ou ton texte>`

### objections
[Premium] Réponses aux objections clients
- Syntaxe : `!objections <ton sujet ou ton texte>`

### offre
[Premium] Offre commerciale
- Syntaxe : `!offre <ton sujet ou ton texte>`

### pagevente
[Premium] Page de vente
- Syntaxe : `!pagevente <ton sujet ou ton texte>`

### persona
[Premium] Persona client
- Syntaxe : `!persona <ton sujet ou ton texte>`

### pitch
[Premium] Pitch investisseur
- Syntaxe : `!pitch <ton sujet ou ton texte>`

### premium — alias : prumuin, abonnement, forfait
Forfaits Ghost Premium et lien de paiement
- Syntaxe : `!premium | !premium mois | !premium an | !premium statut`

### previsionnel
[Premium] Prévisionnel simplifié
- Syntaxe : `!previsionnel <ton sujet ou ton texte>`

### procedure
[Premium] Procédure interne
- Syntaxe : `!procedure <ton sujet ou ton texte>`

### prospection
[Premium] Message de prospection
- Syntaxe : `!prospection <ton sujet ou ton texte>`

### publicite
[Premium] Textes publicitaires
- Syntaxe : `!publicite <ton sujet ou ton texte>`

### rapportstage
[Premium] Plan de rapport de stage
- Syntaxe : `!rapportstage <ton sujet ou ton texte>`

### relanceclient
[Premium] Relance client
- Syntaxe : `!relanceclient <ton sujet ou ton texte>`

### reunion
[Premium] Ordre du jour et compte rendu
- Syntaxe : `!reunion <ton sujet ou ton texte>`

### roadmap
[Premium] Feuille de route
- Syntaxe : `!roadmap <ton sujet ou ton texte>`

### seo
[Premium] Plan de référencement
- Syntaxe : `!seo <ton sujet ou ton texte>`

### slogan
[Premium] Slogans de marque
- Syntaxe : `!slogan <ton sujet ou ton texte>`

### statut — alias : status, story
[Premium] Publier ou programmer un statut WhatsApp
- Syntaxe : `!statut <texte> | réponds à une image/vidéo avec !statut | !statut programme demain 8h <texte> | !statut liste | !statut annuler <id>`

### swot
[Premium] Analyse SWOT
- Syntaxe : `!swot <ton sujet ou ton texte>`

### tarifs
[Premium] Grille tarifaire avec raisonnement
- Syntaxe : `!tarifs <ton sujet ou ton texte>`

### tmx
Terminal Termux : liaison, demandes en langage naturel, commandes exactes
- Syntaxe : `!tmx --cn <jeton> | !tmx <demande> | !tmx --cmd <commande> | !tmx status | !tmx log | !tmx --disconnect`

### traductionpro
[Premium] Traduction professionnelle soignée
- Syntaxe : `!traductionpro <ton sujet ou ton texte>`

### userstories
[Premium] Récits utilisateurs
- Syntaxe : `!userstories <ton sujet ou ton texte>`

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

## social

### bienvenueg
Message de bienvenue
- Syntaxe : `!bienvenueg <ton sujet ou ton texte>`

### declaration
Déclaration affectueuse
- Syntaxe : `!declaration <ton sujet ou ton texte>`

### defi
Défi amusant et sans danger
- Syntaxe : `!defi <ton sujet ou ton texte>`

### descgroupe
Description de groupe
- Syntaxe : `!descgroupe <ton sujet ou ton texte>`

### hashtags
Hashtags pertinents
- Syntaxe : `!hashtags <ton sujet ou ton texte>`

### icebreaker
Questions pour briser la glace
- Syntaxe : `!icebreaker <ton sujet ou ton texte>`

### jeugroupe
Idée de jeu de groupe
- Syntaxe : `!jeugroupe <ton sujet ou ton texte>`

### legende
Légende de photo
- Syntaxe : `!legende <ton sujet ou ton texte>`

### miniature
Idée de miniature
- Syntaxe : `!miniature <ton sujet ou ton texte>`

### nomgroupe
Noms de groupe
- Syntaxe : `!nomgroupe <ton sujet ou ton texte>`

### postfb
Publication Facebook
- Syntaxe : `!postfb <ton sujet ou ton texte>`

### postlinkedin
Publication LinkedIn
- Syntaxe : `!postlinkedin <ton sujet ou ton texte>`

### pseudo
Idées de pseudos
- Syntaxe : `!pseudo <ton sujet ou ton texte>`

### reconciliation
Message de réconciliation
- Syntaxe : `!reconciliation <ton sujet ou ton texte>`

### refuser
Refus poli
- Syntaxe : `!refuser <ton sujet ou ton texte>`

### regles
Règles de groupe
- Syntaxe : `!regles <ton sujet ou ton texte>`

### relancer
Relance polie
- Syntaxe : `!relancer <ton sujet ou ton texte>`

### rendezvous
Proposition de rendez-vous
- Syntaxe : `!rendezvous <ton sujet ou ton texte>`

### repondre
Trois réponses possibles au message
- Syntaxe : `!repondre <ton sujet ou ton texte>`

### scripttiktok
Script de vidéo courte
- Syntaxe : `!scripttiktok <ton sujet ou ton texte>`

### scriptyoutube
Script YouTube
- Syntaxe : `!scriptyoutube <ton sujet ou ton texte>`

### sondage
Sondage avec options
- Syntaxe : `!sondage <ton sujet ou ton texte>`

### tweet
Publication courte
- Syntaxe : `!tweet <ton sujet ou ton texte>`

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

### pack — alias : packstickers, stickerpack
Créer un pack de stickers avec plusieurs photos et vidéos (4 à 31), le compléter ou le renvoyer
- Syntaxe : `!pack | !pack liste | !pack envoyer <numéro> | !pack supprimer <numéro> | !pack annuler`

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

## texte

### acronyme
Outil texte : acronyme
- Syntaxe : `!acronyme <texte>`

### alterner
Outil texte : alterner
- Syntaxe : `!alterner <texte>`

### base64dec
Outil texte : base64dec
- Syntaxe : `!base64dec <texte>`

### base64enc
Outil texte : base64enc
- Syntaxe : `!base64enc <texte>`

### bindec
Outil texte : bindec
- Syntaxe : `!bindec <texte>`

### binenc
Outil texte : binenc
- Syntaxe : `!binenc <texte>`

### camelcase
Outil texte : camelcase
- Syntaxe : `!camelcase <texte>`

### capitaliser
Outil texte : capitaliser
- Syntaxe : `!capitaliser <texte>`

### cesar
Outil texte : cesar
- Syntaxe : `!cesar <texte>`

### compter
Outil texte : compter
- Syntaxe : `!compter <texte>`

### consonnes
Outil texte : consonnes
- Syntaxe : `!consonnes <texte>`

### decesar
Outil texte : decesar
- Syntaxe : `!decesar <texte>`

### espacer
Outil texte : espacer
- Syntaxe : `!espacer <texte>`

### hexdec
Outil texte : hexdec
- Syntaxe : `!hexdec <texte>`

### hexenc
Outil texte : hexenc
- Syntaxe : `!hexenc <texte>`

### inverser
Outil texte : inverser
- Syntaxe : `!inverser <texte>`

### inversermots
Outil texte : inversermots
- Syntaxe : `!inversermots <texte>`

### majuscules
Outil texte : majuscules
- Syntaxe : `!majuscules <texte>`

### melanger
Outil texte : melanger
- Syntaxe : `!melanger <texte>`

### minuscules
Outil texte : minuscules
- Syntaxe : `!minuscules <texte>`

### morsedec
Outil texte : morsedec
- Syntaxe : `!morsedec <texte>`

### morseenc
Outil texte : morseenc
- Syntaxe : `!morseenc <texte>`

### numeroter
Outil texte : numeroter
- Syntaxe : `!numeroter <texte>`

### palindrome
Outil texte : palindrome
- Syntaxe : `!palindrome <texte>`

### rot13
Outil texte : rot13
- Syntaxe : `!rot13 <texte>`

### sansaccents
Outil texte : sansaccents
- Syntaxe : `!sansaccents <texte>`

### sansespaces
Outil texte : sansespaces
- Syntaxe : `!sansespaces <texte>`

### slug
Outil texte : slug
- Syntaxe : `!slug <texte>`

### snakecase
Outil texte : snakecase
- Syntaxe : `!snakecase <texte>`

### trimots
Outil texte : trimots
- Syntaxe : `!trimots <texte>`

### uniques
Outil texte : uniques
- Syntaxe : `!uniques <texte>`

### urldec
Outil texte : urldec
- Syntaxe : `!urldec <texte>`

### urlenc
Outil texte : urlenc
- Syntaxe : `!urlenc <texte>`

### voyelles
Outil texte : voyelles
- Syntaxe : `!voyelles <texte>`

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

## vie

### bricolage
Étapes de bricolage prudentes
- Syntaxe : `!bricolage <ton sujet ou ton texte>`

### budget
Budget simple
- Syntaxe : `!budget <ton sujet ou ton texte>`

### cadeau
Idées de cadeaux
- Syntaxe : `!cadeau <ton sujet ou ton texte>`

### courses
Liste de courses
- Syntaxe : `!courses <ton sujet ou ton texte>`

### decision
Aide à la décision
- Syntaxe : `!decision <ton sujet ou ton texte>`

### deco
Idées de décoration
- Syntaxe : `!deco <ton sujet ou ton texte>`

### economiser
Idées pour économiser
- Syntaxe : `!economiser <ton sujet ou ton texte>`

### fete
Organisation d'une fête
- Syntaxe : `!fete <ton sujet ou ton texte>`

### habitude
Plan pour prendre une habitude
- Syntaxe : `!habitude <ton sujet ou ton texte>`

### horoscopefun
Horoscope humoristique inventé
- Syntaxe : `!horoscopefun <ton sujet ou ton texte>`

### jardin
Conseil de jardinage
- Syntaxe : `!jardin <ton sujet ou ton texte>`

### jeuvideo
Suggestions de jeux
- Syntaxe : `!jeuvideo <ton sujet ou ton texte>`

### livre
Suggestions de livres
- Syntaxe : `!livre <ton sujet ou ton texte>`

### meditation
Courte pause guidée
- Syntaxe : `!meditation <ton sujet ou ton texte>`

### menage
Plan de ménage
- Syntaxe : `!menage <ton sujet ou ton texte>`

### menusemaine
Menu de la semaine
- Syntaxe : `!menusemaine <ton sujet ou ton texte>`

### motivation
Message de motivation
- Syntaxe : `!motivation <ton sujet ou ton texte>`

### organiser
Organisation de la journée
- Syntaxe : `!organiser <ton sujet ou ton texte>`

### prenom
Idées de prénoms avec sens
- Syntaxe : `!prenom <ton sujet ou ton texte>`

### priorites
Classement par priorité
- Syntaxe : `!priorites <ton sujet ou ton texte>`

### proverbe
Proverbe et son sens
- Syntaxe : `!proverbe <ton sujet ou ton texte>`

### recette
Recette avec ingrédients et étapes
- Syntaxe : `!recette <ton sujet ou ton texte>`

### routine
Routine quotidienne
- Syntaxe : `!routine <ton sujet ou ton texte>`

### serie
Suggestions de séries
- Syntaxe : `!serie <ton sujet ou ton texte>`

### sortie
Idées de sorties
- Syntaxe : `!sortie <ton sujet ou ton texte>`

### sport
Séance adaptée aux débutants
- Syntaxe : `!sport <ton sujet ou ton texte>`

### substitut
Substitut d'ingrédient
- Syntaxe : `!substitut <ton sujet ou ton texte>`

### valise
Liste de valise
- Syntaxe : `!valise <ton sujet ou ton texte>`

### voyage
Itinéraire de voyage
- Syntaxe : `!voyage <ton sujet ou ton texte>`
