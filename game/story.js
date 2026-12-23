// The whole story: prologue, five chapters of eight levels, ending.
// Level: [title, before, after, scene layout, landmark, mode]
const HERO='Tomo', BELL='the Akatsuki Bell';
const PROLOGUE=[
 {l:'terrace',k:'spire',t:'The night the bell broke',x:'In the year 1221 something sang above the province of Kurogane. Villagers called it the Choir. It came down like organ pipes falling out of heaven, and where it landed, time stopped.'},
 {l:'gate',k:'giant',t:'Eight hundred years of one night',x:'Samurai were fitted with engines. Knights from drowned kingdoms washed up in the wrong century. Monks learned to feed reactors. Nobody aged, and nobody remembered yesterday.'},
 {l:'nave',k:'bell',t:'Five stolen hours',x:'Only the Akatsuki Bell could call the morning. So the Choir broke it into five hours and gave each one to a Keeper: Tiger, Dragon, Horse, Rooster and Rat.'},
 {l:'shed',k:'walker',m:'tomo',t:'You are Tomo',x:'A clockwork tea servant, built from the bronze left over when the bell was cast. You have one gift. You notice things. Tonight, in a shed full of dust, your spring winds itself.'},
 {l:'terrace',k:'torii',t:'One thing they could not steal',x:'The Choir owns every clock in Kurogane except yours. The sky here follows the hour where you are. Bring the bell home, piece by piece, and let the others see it too.'}
];
const CHAPTERS=[
{id:'tiger',kanji:'寅',hour:'Hour of the Tiger',name:'The village of rust',keeper:'Tora, the Rice Tax',map:['terrace','giant'],
 intro:'Sabimura grows rice between the ribs of dead machines. The Tiger Keeper counts every grain and calls it mercy. The first hour of the bell is hidden in its ledger house.',
 outro:'The Tiger folds up like an old umbrella. In its chest is the hour before dawn. All over the village, roosters who have forgotten how try to crow.',
 levels:[
 ['The mender\'s shed','You wake under a tarpaulin. Your maker left her tools out, as if she would be back after tea.','Under the bench is a note: "Tomo, the bell is in five. Start with the nearest. Oil your left knee."','shed','torii','list'],
 ['Rice between ribs','A war machine fell in these paddies before anyone here was born. Farmers hang their washing on it.','An old farmer gives you a bronze splinter. "It hums when you walk past," he says.','terrace','giant','list'],
 ['Granny O-Sen\'s kitchen','O-Sen cannot see any more. She knows each thing in her kitchen by its shape, and asks you to do the same.','She presses your wooden hand. "You are the bell\'s child. I heard it in your step."','pawn','pagoda','shape'],
 ['The noon that never comes','The Tiger\'s patrol passes when the incense burns down. Be gone before then.','The patrol walks by with lamps for eyes. It counts the scarecrows and finds one too many.','terrace','walker','clock'],
 ['A plague of small things','Everything in the shrine has begun to multiply. The Choir is practising.','You put the copies in a sack. By morning the sack is empty and a little warmer than it should be.','gate','torii','count'],
 ['Under the granary','No lamp has been lit down here for eight centuries. You have a small one.','On the wall somebody scratched four hundred lines, then the words "still Tuesday".','shed','spire','lantern'],
 ['The riddling scarecrow','The scarecrow will let you by, but it only speaks in riddles. It has had time to write good ones.','"The Tiger sleeps with its ledger open," says the scarecrow. "That was not a riddle."','terrace','keep','riddle'],
 ['The Tiger\'s ledger house','Tora fills the hall, all stripes and pistons. "Everything here is counted. Show me what is mine."','','toll','giant','final']]},
{id:'dragon',kanji:'辰',hour:'Hour of the Dragon',name:'The iron toll road',keeper:'Tatsu, the Gate',map:['gate','keep'],
 intro:'The mountain road is held by knights who came here by accident and stayed because nobody could leave. They tax travellers in memories. The Dragon Keeper is the gate itself.',
 outro:'The gate opens for the first time since it closed. The Dragon Keeper sighs, and its breath is only steam. You carry a warm grey morning down the far side.',
 levels:[
 ['The first tollhouse','The knight at the desk wants to see your papers. You have none, but you do have shadows.','He stamps your forehead. It says PASSED in a language that has not been invented yet.','toll','church','shape'],
 ['What the traveller carried','A dead courier keeps repeating a list. It fades quickly. Hold on to it.','He stops at last. "That is everything," he says, and is only a coat on a hook.','gate','walker','memory'],
 ['Cedars with antennae','The trees here receive something. When they finish listening, they will report you.','You leave before the last branch turns. Behind you the whole forest says your name wrongly.','terrace','dish','clock'],
 ['The hermit in the helmet','A hermit lives inside a great helm the size of a hut. He trades directions for answers.','"The Dragon is not behind the gate," he says. "People always make that mistake."','shed','giant','riddle'],
 ['Armoury of the drowned','The sea brought these knights and all their spares. Somebody has been copying the spares.','One suit of armour had someone in it. She salutes you and goes back to sleep.','toll','keep','count'],
 ['Rockslide','The mountain is coming down. Each thing you catch buys a little more time.','When the dust settles there is a second road under the first. It is older, and it is lit.','gate','spire','rush'],
 ['The road beneath the road','Lamps on this road burn only while you look at them.','Something large breathes in the wall. The wall is the gate, and the gate is awake.','cubby','bell','lantern'],
 ['The Dragon Gate','Iron scales unfold from the arch. "Eight hundred years," says Tatsu, "and no one ever knocked."','','gate','keep','final']]},
{id:'horse',kanji:'午',hour:'Hour of the Horse',name:'The market of second hands',keeper:'Uma, the Auctioneer',map:['street','pagoda'],
 intro:'In Yoshiwara-9 you can buy anything that was ever lost: a childhood, a left glove, an afternoon. The Horse Keeper runs the auction, and the next lot is noon.',
 outro:'Sold, to the tea servant with the bronze voice. The Horse Keeper takes off its own mask and looks relieved. Noon falls on the market and everyone squints.',
 levels:[
 ['Lantern street','A fox-masked guide will show you round if you can keep up with how she talks.','"You are carrying two hours already," she whispers. "Do not let the stalls smell them."','street','pagoda','riddle'],
 ['The stall of same','This merchant sells only one kind of thing at a time, and he sells all of them.','He offers to copy you as well. You decline, twice, to be safe.','pawn','walker','count'],
 ['Pickpocket parade','Everything you own is being passed along the crowd. Call it back piece by piece.','You get it all back, and somebody\'s spectacles too. You can see much further now.','street','giant','rush'],
 ['The plague doctors\' tea','The doctors drink behind a paper screen. You can only see outlines, which is how they like it.','They have a cure for the long night. It has been waiting eight hundred years for a signature.','shed','church','shape'],
 ['Memory by weight','The broker shows each memory once. After that you pay to look.','You sell him the smell of the shed. It was a good price, and you regret it at once.','cubby','dish','memory'],
 ['Before the shutters','The market shuts with everyone in it. Fill the order and run.','The shutters meet behind you like teeth. The auction house is the only door left.','street','keep','clock'],
 ['The cellar lots','Unsold lots are kept in the dark, where they mutter prices to each other.','Lot 1221 is a lidded box. It ticks. The label says "Noon, slightly used".','pawn','spire','lantern'],
 ['The auction of noon','Uma stamps on the block. "Do I hear a year? A decade? Do I hear everything you can find?"','','street','bell','final']]},
{id:'rooster',kanji:'酉',hour:'Hour of the Rooster',name:'The reactor monastery',keeper:'Tori, the Abbess',map:['nave','church'],
 intro:'Half pagoda and half cathedral, it burns day and night. The monks believe the reactor is a god with indigestion. The Rooster Keeper rings a false bell so that nobody misses the real one.',
 outro:'The false bell cracks from top to bottom. For a moment the whole valley is quiet. Then the sun goes down properly, in colour, and the monks come out to stare.',
 levels:[
 ['The unlit nave','They turned the lights off when they heard bronze footsteps. Carry your own.','A novice follows you with a broom. She has seen the crack in the bell and told no one.','nave','church','lantern'],
 ['The shadow liturgy','Here the holy things are never named or shown, only the shapes they leave.','The novice laughs out loud at one of the shapes. It is the first laugh in the building.','nave','bell','shape'],
 ['Sparks in the scriptorium','The books are catching fire one after another. Save them in order.','You save the last page. It is a drawing of a small wooden servant pouring tea.','cubby','pagoda','rush'],
 ['The forgetting prayer','The monks recite the inventory once a day, then forget it on purpose.','You remember all of it. The monks are horrified, and ask you to say it again.','toll','spire','memory'],
 ['The oracle of valves','A pressure valve answers any question with a better question.','"What rings but has no voice?" it hisses. You put your hand to your own chest.','shed','dish','riddle'],
 ['The relic press','Somewhere below, a machine is stamping out saints by the dozen.','You find the original. It is much smaller, and it is smiling.','pawn','church','count'],
 ['Core temperature','The god has indigestion again. Clear the chamber before the needle reaches red.','The needle stops a hair short. The reactor burps, and forty monks bow.','engine','pagoda','clock'],
 ['The false bell','Tori spreads wings made of stained glass. "They are happy," she says. "Do not wake them."','','nave','bell','final']]},
{id:'rat',kanji:'子',hour:'Hour of the Rat',name:'Inside the Choir',keeper:'Nezumi, the Conductor',map:['hive','spire'],
 intro:'The last hour is midnight, and midnight is where the Choir lives. Its halls are half organ and half animal. Everyone it ever collected is still here, humming.',
 outro:'The Conductor lowers its baton. It is very small, and very tired of the song. It hands you midnight with both hands, the way one should.',
 levels:[
 ['The remembering wall','The wall shows you what it took from you. It will not show you twice.','One thing on the wall was your maker\'s face. You had kept it after all.','hive','spire','memory'],
 ['Falling upward','Gravity is a suggestion here. Catch things as they come.','You land on a ceiling, or a floor. Someone has painted a small arrow to help.','engine','dish','rush'],
 ['The dark between notes','When the Choir breathes in, all the lights go out. It is a long breath.','In the dark, someone takes your hand. Wooden fingers, like yours.','hive','walker','lantern'],
 ['The other servants','Your maker built twelve of you. Eleven came here first. They test you with questions.','Eleven wooden heads nod. "You are the one who notices," they say. "We were only polite."','cubby','bell','riddle'],
 ['Silhouettes of the taken','The people it collected are stored as outlines. Give the outlines back their things.','They fill in slowly from the feet up. A farmer asks you what day it is.','hive','giant','shape'],
 ['The chorus repeats','It sings the same objects again and again, hoping one of them will be right.','You take away every copy. What remains is a single thin voice, somewhere above you.','hive','church','count'],
 ['One minute to midnight','The clock engine is turning again. That is good news, but it is turning very fast.','The hands stop at twelve. A small door opens in the number.','engine','keep','clock'],
 ['The Conductor','Nezumi raises its baton. "If the bell rings, the song ends. Do you know how old I am?" It seems to want an answer.','','engine','spire','final']]}
];
const ENDING=[
 {l:'engine',k:'bell',t:'Five hours, one bell',x:'Tiger, Dragon, Horse, Rooster and Rat. The pieces know each other. They close without a seam, except for one gap the size of a tea servant\'s heart.'},
 {l:'nave',k:'bell',m:'tomo',t:'The last piece',x:'You were made from what was left over. You take a careful look at everything, because that is what you are for. Then you step forward, and the bell rings.'},
 {l:'terrace',k:'torii',t:'Morning',x:'It is the first Wednesday in eight hundred years. In a shed in Sabimura someone puts a kettle on, and hears a small bronze voice say that the good cups are on the second shelf.'}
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
