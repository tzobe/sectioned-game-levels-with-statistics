// The whole story: prologue, five chapters of eight levels, ending.
// Level: [title, before, after, place, landmark, mode, weather]
const HERO='Tomo', BELL='the Akatsuki Bell';
const PROLOGUE=[
 {l:'terrace',k:'spire',t:'The night the bell broke',x:'In the year 1221 something sang above the province of Kurogane. Villagers called it the Choir. It came down like organ pipes falling out of heaven, and where it landed, time stopped.'},
 {l:'gate',k:'giant',t:'Eight hundred years of one night',x:'Samurai were fitted with engines. Knights from drowned kingdoms washed up in the wrong century. Monks learned to feed reactors. Nobody aged, and nobody remembered yesterday.'},
 {l:'nave',k:'bell',t:'Five stolen hours',x:'Only the Akatsuki Bell could call the morning. So the Choir broke it into five hours and gave each one to a Keeper: Tiger, Dragon, Horse, Rooster and Rat.'},
 {l:'shed',k:'walker',m:'tomo',t:'You are Tomo',x:'A clockwork tea servant, built from the bronze left over when the bell was cast. You have one gift. You notice things. Tonight, in a shed full of dust, your spring winds itself.'},
 {l:'terrace',k:'torii',t:'One thing they could not steal',x:'The Choir owns every clock in Kurogane except yours. The sky here follows the hour where you are. Bring the bell home, piece by piece, and let the others see it too.'}
];
const CHAPTERS=[
{id:'tiger',friend:'osen',friendName:"O-Sen",turn:3,mid:[{l:'kitchen',k:'torii',m:'osen',t:"The name in the ledger",x:"O-Sen pours tea she cannot see and does not spill a drop. \"Your maker was O-Ren. She owed the Tiger one child's laugh, and she had no child, so it took her instead.\""},{l:'toll',k:'bell',m:'tomo',t:"Twelve servants, bronze",x:"The scarecrow has a page torn from the Tiger's ledger. The last line reads: twelve servants, bronze. Eleven collected. One missing. You count yourself. You are one."}],kanji:'寅',hour:'Hour of the Tiger',name:'The village of rust',keeper:'Tora, the Rice Tax',map:['terrace','giant'],
 intro:'Sabimura grows rice between the ribs of dead machines. The Tiger Keeper counts every grain and calls it mercy. The first hour of the bell is hidden in its ledger house.',
 outro:'The Tiger folds up like an old umbrella. In its chest is the hour before dawn. All over the village, roosters who have forgotten how try to crow.',
 levels:[
 ['The mender\'s shed','You wake under a tarpaulin. Your maker left her tools out, as if she would be back after tea.','Under the bench is a note: "Tomo, the bell is in five. Start with the nearest. Oil your left knee."','shed','torii','list','dust'],
 ['Rice between ribs','A war machine fell in these paddies before anyone here was born. Farmers hang their washing on it.','An old farmer gives you a bronze splinter. "It hums when you walk past," he says.','terrace','giant','list','petals'],
 ['Granny O-Sen\'s kitchen','O-Sen cannot see any more. She knows each thing in her kitchen by its shape, and asks you to do the same.','She presses your wooden hand. "You are the bell\'s child. I heard it in your step."','kitchen','pagoda','shape','steam'],
 ['The noon that never comes','The Tiger\'s patrol passes when the incense burns down. Be gone before then.','The patrol walks by with lamps for eyes. It counts the scarecrows and finds one too many.','roofs','walker','clock','leaves'],
 ['A plague of small things','Everything in the shrine has begun to multiply. The Choir is practising.','You put the copies in a sack. By morning the sack is empty and a little warmer than it should be.','shrine','keep','count','fireflies'],
 ['Under the granary','No lamp has been lit down here for eight centuries. You have a small one.','On the wall somebody scratched four hundred lines, then the words "still Tuesday".','cellar','spire','lantern','dust'],
 ['The riddling scarecrow','The scarecrow will let you by, but it only speaks in riddles. It has had time to write good ones.','"The Tiger sleeps with its ledger open," says the scarecrow. "That was not a riddle."','field','dish','riddle','crows'],
 ['The Tiger\'s ledger house','Tora fills the hall, all stripes and pistons. "Everything here is counted. Show me what is mine."','','toll','giant','final','embers']]},
{id:'dragon',friend:'isolde',friendName:"Dame Isolde",turn:4,mid:[{l:'armoury',k:'keep',m:'isolde',t:"The knight who saluted",x:"Her name is Isolde. She sailed for Jerusalem and arrived here. She cannot recall her own face, but she remembers a wooden servant carrying tea to prisoners. \"Not you. One of the others.\""},{l:'cliff',k:'keep',m:'isolde',t:"Two on the road",x:"She will walk with you as far as the gate. \"O-Ren went through it in chains,\" she says, \"and she was whistling. Who whistles in chains?\""}],kanji:'辰',hour:'Hour of the Dragon',name:'The iron toll road',keeper:'Tatsu, the Gate',map:['gate','keep'],
 intro:'The mountain road is held by knights who came here by accident and stayed because nobody could leave. They tax travellers in memories. The Dragon Keeper is the gate itself.',
 outro:'The gate opens for the first time since it closed. The Dragon Keeper sighs, and its breath is only steam. You carry a warm grey morning down the far side.',
 levels:[
 ['The first tollhouse','The knight at the desk wants to see your papers. You have none, but you do have shadows.','He stamps your forehead. It says PASSED in a language that has not been invented yet.','toll','church','shape','dust'],
 ['What the traveller carried','A dead courier keeps repeating a list. It fades quickly. Hold on to it.','He stops at last. "That is everything," he says, and is only a coat on a hook.','shrine','walker','memory','fog'],
 ['Cedars with antennae','The trees here receive something. When they finish listening, they will report you.','You leave before the last branch turns. Behind you the whole forest says your name wrongly.','forest','dish','clock','fireflies'],
 ['The hermit in the helmet','A hermit lives inside a great helm the size of a hut. He trades directions for answers.','"The Dragon is not behind the gate," he says. "People always make that mistake."','helm','giant','riddle','dust'],
 ['Armoury of the drowned','The sea brought these knights and all their spares. Somebody has been copying the spares.','One suit of armour had someone in it. She salutes you and goes back to sleep.','armoury','keep','count','bubbles'],
 ['Rockslide','The mountain is coming down. Each thing you catch buys a little more time.','When the dust settles there is a second road under the first. It is older, and it is lit.','cliff','spire','rush','rocks'],
 ['The road beneath the road','Lamps on this road burn only while you look at them.','Something large breathes in the wall. The wall is the gate, and the gate is awake.','cellar','bell','lantern','fog'],
 ['The Dragon Gate','Iron scales unfold from the arch. "Eight hundred years," says Tatsu, "and no one ever knocked."','','gate','keep','final','storm']]},
{id:'horse',friend:'kiku',friendName:"Kiku, the fox guide",turn:4,mid:[{l:'street',k:'pagoda',m:'kiku',t:"What the fox sold",x:"Kiku takes off her mask. Underneath there is nothing at all, smooth as an egg. \"I sold my face to learn one address. I was saving it for somebody who needed it.\""},{l:'canal',k:'church',m:'kiku',t:"The address",x:"It is a monastery. The Choir wanted a bell that would never call the morning, and only one person alive could cast it. O-Ren is not a prisoner there. She is the engineer."}],kanji:'午',hour:'Hour of the Horse',name:'The market of second hands',keeper:'Uma, the Auctioneer',map:['street','pagoda'],
 intro:'In Yoshiwara-9 you can buy anything that was ever lost: a childhood, a left glove, an afternoon. The Horse Keeper runs the auction, and the next lot is noon.',
 outro:'Sold, to the tea servant with the bronze voice. The Horse Keeper takes off its own mask and looks relieved. Noon falls on the market and everyone squints.',
 levels:[
 ['Lantern street','A fox-masked guide will show you round if you can keep up with how she talks.','"You are carrying two hours already," she whispers. "Do not let the stalls smell them."','street','pagoda','riddle','lanterns'],
 ['The stall of same','This merchant sells only one kind of thing at a time, and he sells all of them.','He offers to copy you as well. You decline, twice, to be safe.','pawn','walker','count','dust'],
 ['Pickpocket parade','Everything you own is being passed along the crowd. Call it back piece by piece.','You get it all back, and somebody\'s spectacles too. You can see much further now.','roofs','giant','rush','confetti'],
 ['The plague doctors\' tea','The doctors drink behind a paper screen. You can only see outlines, which is how they like it.','They have a cure for the long night. It has been waiting eight hundred years for a signature.','teahouse','church','shape','steam'],
 ['Memory by weight','The broker shows each memory once. After that you pay to look.','You sell him the smell of the shed. It was a good price, and you regret it at once.','cubby','dish','memory','dust'],
 ['Before the shutters','The market shuts with everyone in it. Fill the order and run.','The shutters meet behind you like teeth. The auction house is the only door left.','canal','keep','clock','rain'],
 ['The cellar lots','Unsold lots are kept in the dark, where they mutter prices to each other.','Lot 1221 is a lidded box. It ticks. The label says "Noon, slightly used".','armoury','spire','lantern','fog'],
 ['The auction of noon','Uma stamps on the block. "Do I hear a year? A decade? Do I hear everything you can find?"','','theatre','torii','final','confetti']]},
{id:'rooster',friend:'hana',friendName:"Hana, the novice",turn:3,mid:[{l:'belfry',k:'church',m:'hana',t:"The flaw",x:"Hana shows you the crack. \"I thought I broke it. Then I found her drawing.\" O-Ren cast the false bell with a weakness in it, exactly where a small bronze voice would reach."},{l:'garden',k:'spire',m:'tomo',t:"Where she went",x:"When the bell was hung, the Choir took O-Ren up into its own halls, to tune it. That was four hundred years ago, or last week. Hana has kept her teacup warm."}],kanji:'酉',hour:'Hour of the Rooster',name:'The reactor monastery',keeper:'Tori, the Abbess',map:['nave','church'],
 intro:'Half pagoda and half cathedral, it burns day and night. The monks believe the reactor is a god with indigestion. The Rooster Keeper rings a false bell so that nobody misses the real one.',
 outro:'The false bell cracks from top to bottom. For a moment the whole valley is quiet. Then the sun goes down properly, in colour, and the monks come out to stare.',
 levels:[
 ['The unlit nave','They turned the lights off when they heard bronze footsteps. Carry your own.','A novice follows you with a broom. She has seen the crack in the bell and told no one.','nave','church','lantern','dust'],
 ['The shadow liturgy','Here the holy things are never named or shown, only the shapes they leave.','The novice laughs out loud at one of the shapes. It is the first laugh in the building.','teahouse','pagoda','shape','snow'],
 ['Sparks in the scriptorium','The books are catching fire one after another. Save them in order.','You save the last page. It is a drawing of a small wooden servant pouring tea.','cubby','spire','rush','embers'],
 ['The forgetting prayer','The monks recite the inventory once a day, then forget it on purpose.','You remember all of it. The monks are horrified, and ask you to say it again.','garden','walker','memory','petals'],
 ['The oracle of valves','A pressure valve answers any question with a better question.','"What rings but has no voice?" it hisses. You put your hand to your own chest.','kitchen','dish','riddle','steam'],
 ['The relic press','Somewhere below, a machine is stamping out saints by the dozen.','You find the original. It is much smaller, and it is smiling.','press','church','count','sparks'],
 ['Core temperature','The god has indigestion again. Clear the chamber before the needle reaches red.','The needle stops a hair short. The reactor burps, and forty monks bow.','reactor','pagoda','clock','embers'],
 ['The false bell','Tori spreads wings made of stained glass. "They are happy," she says. "Do not wake them."','','belfry','torii','final','snow']]},
{id:'rat',friend:'sibling',friendName:"The eleven",turn:3,mid:[{l:'dolls',k:'bell',m:'sibling',t:"Eleven brothers and sisters",x:"Each of the twelve was given one line of the morning song. The Choir collected eleven and could not finish the tune. You were under a tarpaulin, where O-Ren had hidden you."},{l:'organ',k:'torii',m:'tomo',t:"The tuner",x:"They point upward. The thin voice above the chorus is hers. She has been singing one wrong note for eight centuries, on purpose, so that the song could never be completed."}],kanji:'子',hour:'Hour of the Rat',name:'Inside the Choir',keeper:'Nezumi, the Conductor',map:['hive','spire'],
 intro:'The last hour is midnight, and midnight is where the Choir lives. Its halls are half organ and half animal. Everyone it ever collected is still here, humming.',
 outro:'The Conductor lowers its baton. It is very small, and very tired of the song. It hands you midnight with both hands, the way one should.',
 levels:[
 ['The remembering wall','The wall shows you what it took from you. It will not show you twice.','One thing on the wall was O-Ren\'s face. You had kept it after all.','hive','spire','memory','spores'],
 ['Falling upward','Gravity is a suggestion here. Catch things as they come.','You land on a ceiling, or a floor. Someone has painted a small arrow to help.','cliff','dish','rush','rise'],
 ['The dark between notes','When the Choir breathes in, all the lights go out. It is a long breath.','In the dark, someone takes your hand. Wooden fingers, like yours, and then ten more hands.','organ','walker','lantern','spores'],
 ['The other servants','Eleven servants hang in a row, exactly your height. They test you with questions.','Eleven wooden heads nod. "You are the one who notices," they say. "We were only polite."','dolls','bell','riddle','dust'],
 ['Silhouettes of the taken','The people it collected are stored as outlines. Give the outlines back their things.','They fill in slowly from the feet up. A farmer asks you what day it is.','capsules','giant','shape','bubbles'],
 ['The chorus repeats','It sings the same objects again and again, hoping one of them will be right.','You take away every copy. What remains is a single thin voice, high above, holding one wrong note.','belfry','keep','count','spores'],
 ['One minute to midnight','The clock engine is turning again. That is good news, but it is turning very fast.','The hands stop at twelve. A small door opens in the number.','engine','torii','clock','sparks'],
 ['The Conductor','Nezumi raises its baton. "If the bell rings, the song ends. Do you know how old I am?" It seems to want an answer.','','theatre','spire','final','spores']]}
];
const ENDING=[
 {l:'engine',k:'bell',t:'Five hours, one bell',x:'Tiger, Dragon, Horse, Rooster and Rat. The pieces know each other. O-Ren climbs down from the organ, older than anyone, and fits them together. There is one gap, the size of a tea servant\'s heart.'},
 {l:'nave',k:'bell',m:'tomo',t:'The last piece',x:'"I am sorry," says O-Ren. "I made you so that somebody would notice." You take a careful look at everything, because that is what you are for. Then you step forward, and the bell rings.'},
 {l:'terrace',k:'torii',t:'Morning',x:'It is the first Wednesday in eight hundred years. Isolde has seen the sea. Kiku is trying on faces. In a shed in Sabimura O-Ren puts a kettle on, and the bell on the hill says, in a small bronze voice, that the good cups are on the second shelf.'}
];
const MODES={
 list:{n:'Search',i:'scroll',d:'Find everything on the list.'},
 shape:{n:'Shadows',i:'noh',d:'You only get the outlines. Match them to the real things.'},
 clock:{n:'Before the bell',i:'hourglass-not-done',d:'Clear the list before time runs out. Each wrong tap costs 5 seconds.'},
 count:{n:'Swarm',i:'beetle',d:'Three kinds of thing have multiplied. Find every copy.'},
 lantern:{n:'Lantern',i:'stonelantern',d:'The room is dark. Drag to move your light, or tap the dark to send it there.'},
 riddle:{n:'Riddles',i:'kitsune',d:'One riddle at a time. Tap what it describes, or skip to another.'},
 memory:{n:'Echo',i:'crystal-ball',d:'Memorise the list. It fades after a few seconds, then you find it all from memory.'},
 rush:{n:'One by one',i:'shuriken',d:'One target at a time against a short clock. Each find adds time.'},
 final:{n:'Keeper',i:'ogre',d:'Three trials in a row: names, shadows, then riddles. Eight wrong taps and you are thrown out.'}
};
