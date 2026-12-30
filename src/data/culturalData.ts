import { FolktaleItem, RiddleItem, SongItem } from '../types';

/**
 * STRICTLY Runyankore–Rukiga oral literature ONLY from Aaron Mushengyezi's
 * "Oral Literature for Children: Rethinking Orality, Literacy, Performance, and Documentation":
 * - Appendix A: Runyankore–Rukiga Riddles (ebiito / ebishakuzo)
 * - Appendix D: Runyankore–Rukiga Children's Songs (ebyeshongoro)
 * - Appendix G: Runyankore–Rukiga Folktales (ebigano)
 *
 * Appendices B/E/H (Runyarwanda–Rufumbira) and C/F/I (Luganda) are strictly EXCLUDED.
 */

const SOURCE_A = 'Mushengyezi, Appendix A (Runyankore–Rukiga Riddles)';
const SOURCE_D = 'Mushengyezi, Appendix D (Runyankore–Rukiga Songs)';
const SOURCE_G = 'Mushengyezi, Appendix G (Runyankore–Rukiga Folktales)';

export const RIDDLES: RiddleItem[] = [
  {
    id: 'r1',
    promptRk: 'Ahi enkyerere ihisize ziri hariho encweera.',
    promptEn: 'Where there are ripe berries there is a cobra.',
    answerRk: 'Omugurusi oshweire omukazi muto',
    answerEn: 'An old man married to a young girl',
    performer: 'Isirairi Katuka (Kikatsi, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r2',
    promptRk: 'Ka wabaire ori omutonzi notonda, ori omuhangi nohanga, akati k’omunyanja kakoomeraki?',
    promptEn: 'You were a carver who carves things, a creator who creates things; then why did the tree in the middle of the lake dry up?',
    answerRk: 'Omwana w’omufumu kufa',
    answerEn: 'The death of a healer’s child',
    performer: 'Isirairi Katuka (Kikatsi, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r3',
    promptRk: 'Footoora ab’orikufootoora nyowe torinfootoora!',
    promptEn: 'Crush whomever you want to crush but you will never crush me!',
    answerRk: 'Enjojo neribata eibaare',
    answerEn: 'An elephant stepping on a stone',
    performer: 'Isirairi Katuka (Kikatsi, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r4',
    promptRk: 'Enkwanzi za muka Ishaza ku ishoba tishoboroka.',
    promptEn: 'Once the beads for Ishaza’s wife are entangled they can never be disentangled.',
    answerRk: 'Eshagama omu mate',
    answerEn: 'Blood mixed with milk',
    performer: 'Aida Rubabinda (Rushere, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r5',
    promptRk: 'Akainika omukama.',
    promptEn: 'That which makes a king stoop.',
    answerRk: 'Akashekye omu maarwa / Akabaare omu nkaito / Akasyo omu ishokye / Ekisasi ky’enju',
    answerEn: 'A straw in beer / A stone in a shoe / A shaving blade in the hair / The door shade of a hut',
    performer: 'Aida Rubabinda (Rushere, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r6',
    promptRk: 'Nyekoreire ensi ntahatsi eiguru.',
    promptEn: 'I am carrying the earth while holding heaven in my palm.',
    answerRk: 'Enjara n’eiriho',
    answerEn: 'Hunger and thirst',
    performer: 'Aida Rubabinda (Rushere, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r7',
    promptRk: 'Rugaba abumbatiire Nyamuhanga.',
    promptEn: 'The Provider is hugging the Creator.',
    answerRk: 'Omukazi oine enda',
    answerEn: 'A pregnant woman',
    performer: 'Aida Rubabinda (Rushere, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r8',
    promptRk: 'Kuri zabaire enjoka zikaaturiire.',
    promptEn: 'Had they been snakes they would have eaten us.',
    answerRk: 'Embazi z’enju',
    answerEn: 'The rafters of a house',
    performer: 'Aida Rubabinda (Rushere, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r9',
    promptRk: 'Amaarwa gahiire owa rwata!',
    promptEn: 'Beer has been brewed at the idiot’s home!',
    answerRk: 'Enkoni nungi omu mahwa',
    answerEn: 'A nice stick growing in a thorny bush',
    performer: 'Aida Rubabinda (Rushere, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r10',
    promptRk: 'Kaatsiba twahwa.',
    promptEn: 'It has closed and we are going to perish.',
    answerRk: 'Akahanda kaza omu kitara',
    answerEn: 'A footpath to the granary',
    performer: 'Patience Rubabinda Mushengyezi',
    source: SOURCE_A,
  },
  {
    id: 'r11',
    promptRk: 'Nyabukono-Bukye Nyankubito-Igumire.',
    promptEn: 'The One-With-Small-Hands is the One-With-Strong-Resolve.',
    answerRk: 'Ekiteeko',
    answerEn: 'A woven milk pot holder',
    performer: 'Patience Rubabinda Mushengyezi',
    source: SOURCE_A,
  },
  {
    id: 'r12',
    promptRk: 'Owa Ntimba nibayomba.',
    promptEn: 'At Ntimba’s home they are shouting.',
    answerRk: 'Eshande omu rutookye / Enjura omu rutookye',
    answerEn: 'Weaverbirds in a banana plantation / Rain in a banana plantation',
    performer: 'Patience Rubabinda Mushengyezi',
    source: SOURCE_A,
  },
  {
    id: 'r13',
    promptRk: 'Zagashumira tizaganywa.',
    promptEn: 'They descended into it [water] but they never drank it.',
    answerRk: 'Orucwamba',
    answerEn: 'Couch grass',
    performer: 'Siriva Tinkamanyire (Rugazi, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r14',
    promptRk: 'Entemere za nyina Bamba zingana zoona.',
    promptEn: 'The baskets of Bamba’s mother are of equal size.',
    answerRk: 'Ensi n’eiguru',
    answerEn: 'Heaven and earth',
    performer: 'Siriva Tinkamanyire (Rugazi, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r15',
    promptRk: 'Ekyatangire Omujungu kujwara enkufiira, n’enki?',
    promptEn: 'The first thing to wear a hat before the European; what is it?',
    answerRk: 'Ekituzi',
    answerEn: 'A mushroom',
    performer: 'Joy Kamatenesi (Rwanda-Orwera, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r16',
    promptRk: 'Ngira enju yangye tegira muryango.',
    promptEn: 'I have a house that has no door.',
    answerRk: 'Eihuri',
    answerEn: 'An egg',
    performer: 'Joy Kamatenesi (Rwanda-Orwera, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r17',
    promptRk: 'Maguru-Ana eshutamiire Maguru-Ana ategyereize Maguru-Ana.',
    promptEn: 'Four-Legged is sitting on Four-Legged and is waiting for Four-Legged.',
    answerRk: 'Enjangu eshutami aha meeza etegyereize embeba',
    answerEn: 'A cat sitting on a table waiting for a rat',
    performer: 'Joy Kamatenesi (Rwanda-Orwera, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r18',
    promptRk: 'Nyine abaishiki bangye babiri banaabire entumbwe.',
    promptEn: 'I have two daughters who have washed their legs.',
    answerRk: 'Emitumba eshariire',
    answerEn: 'Pruned banana stems',
    performer: 'Joy Kamatenesi (Rwanda-Orwera, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r19',
    promptRk: 'Nkaziika tatazaara yaija ankuratiire!',
    promptEn: 'I buried my father-in-law and he came following me!',
    answerRk: 'Eiju rya kashenda',
    answerEn: 'White ash',
    performer: 'Joy Kamatenesi (Rwanda-Orwera, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r20',
    promptRk: 'Ngira omuguha gwangye tokagushenyera enku okagwijuzya.',
    promptEn: 'I have a rope and no matter how much firewood you collect you cannot fill it up.',
    answerRk: 'Omuhanda',
    answerEn: 'A road / footpath',
    performer: 'Joy Kamatenesi (Rwanda-Orwera, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r21',
    promptRk: 'Ngira akate kangye Gaaju karaitsire Nkore.',
    promptEn: 'I have a small brown cow Gaaju that has destroyed Nkore.',
    answerRk: 'Orurimi',
    answerEn: 'The tongue',
    performer: 'Joy Kamatenesi (Rwanda-Orwera, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r22',
    promptRk: 'Nondeeba ngu nkuhe?',
    promptEn: 'You are looking at me so that I give you?',
    answerRk: 'Emihengyere y’enju',
    answerEn: 'Holes in the walls of a house',
    performer: 'Joy Kamatenesi (Rwanda-Orwera, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r23',
    promptRk: 'Omushaija Rukara yamara amate.',
    promptEn: 'The dark man Rukara has finished all the milk.',
    answerRk: 'Ekyanzi',
    answerEn: 'A wooden milk pot',
    performer: 'Joy Kamatenesi (Rwanda-Orwera, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r24',
    promptRk: 'Eki Omukama atagamba.',
    promptEn: 'What the king never says.',
    answerRk: 'Empitirizo',
    answerEn: 'A needle',
    performer: 'Joy Kamatenesi (Rwanda-Orwera, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r25',
    promptRk: 'Kati “po” kati “peregesho”!',
    promptEn: 'It says “po” and it says “peregesho”!',
    answerRk: 'Enkuuku aha rugusyo',
    answerEn: 'Grains popping on a roasting potsherd',
    performer: 'Joy Kamatenesi (Rwanda-Orwera, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r26',
    promptRk: 'Burugutu-burugutu!',
    promptEn: 'Burugutu-burugutu!',
    answerRk: 'Embeba omu muguta',
    answerEn: 'A rat rustling inside a cowhide',
    performer: 'Joy Kamatenesi (Rwanda-Orwera, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r27',
    promptRk: 'Ekishaka kyateera enduru omuhanda gwatagurira.',
    promptEn: 'The bush is sounding the alarm and the path is dancing.',
    answerRk: 'Omuriro omu kishaka',
    answerEn: 'Fire in a bush',
    performer: 'Joy Kamatenesi (Rwanda-Orwera, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r28',
    promptRk: 'Zakuuka nizeera ebirengye.',
    promptEn: 'They came out of the water with white feet.',
    answerRk: 'Ebifunjo',
    answerEn: 'Papyrus reeds',
    performer: 'Joy Kamatenesi (Rwanda-Orwera, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r29',
    promptRk: 'Kitanga eyontsya egarami.',
    promptEn: 'My grey goat suckles when it is upside down.',
    answerRk: 'Orubengo',
    answerEn: 'A grinding stone',
    performer: 'Joy Kamatenesi (Rwanda-Orwera, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r30',
    promptRk: 'Enkurungu nungi ekaruga Buraaya.',
    promptEn: 'A good round stone came from Europe.',
    answerRk: 'Akagyere k’omwerere',
    answerEn: 'A baby’s foot',
    performer: 'Joy Kamatenesi (Rwanda-Orwera, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r31',
    promptRk: 'Nondibata nkuheme?',
    promptEn: 'Will you step on me and I insult you?',
    answerRk: 'Omuriro',
    answerEn: 'Fire',
    performer: 'Joy Kamatenesi (Rwanda-Orwera, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r32',
    promptRk: 'Rutahigwa mwene Rukooza.',
    promptEn: 'The Unchallengeable-One, son of Rukooza.',
    answerRk: 'Eibaare',
    answerEn: 'A stone',
    performer: 'Joy Kamatenesi (Rwanda-Orwera, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r33',
    promptRk: 'Reka nyashame nkumire!',
    promptEn: 'Let me open my mouth and swallow you!',
    answerRk: 'Orwina',
    answerEn: 'A pit',
    performer: 'Joy Kamatenesi (Rwanda-Orwera, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r34',
    promptRk: 'Kacwa-Mishango etaha omu mabaare geera.',
    promptEn: 'The-One-Who-Settles-Cases lives amidst white stones.',
    answerRk: 'Orurimi omu maino',
    answerEn: 'The tongue between the teeth',
    performer: 'Joy Kamatenesi (Rwanda-Orwera, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r35',
    promptRk: 'Nsiiba ningyenda, ndaara ningyenda.',
    promptEn: 'I move all day, I move all night.',
    answerRk: 'Amaizi g’omugyera',
    answerEn: 'Water in a river',
    performer: 'Joy Kamatenesi (Rwanda-Orwera, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r36',
    promptRk: 'Nyamuheeka, mpeekyera abaana.',
    promptEn: 'You-Who-Carries-Things-On-Your-Back, carry my children.',
    answerRk: 'Ekitanda',
    answerEn: 'A bed',
    performer: 'Joy Kamatenesi (Rwanda-Orwera, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r37',
    promptRk: 'Wandeeba ngu nkuhe ki?',
    promptEn: 'You looked at me so that I give you what?',
    answerRk: 'Ekinyenyeezi',
    answerEn: 'A shooting star / meteorite',
    performer: 'Joy Kamatenesi (Rwanda-Orwera, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r38',
    promptRk: 'Nkaruga omu kibira nkwaitse ekicuncu omureju.',
    promptEn: 'I came out of the forest holding a lion by its mane.',
    answerRk: 'Empango',
    answerEn: 'An axe',
    performer: 'Joy Kamatenesi (Rwanda-Orwera, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r39',
    promptRk: 'Ruhandiika akwaitse Ruremeera.',
    promptEn: 'The-One-That-Is-Standing is holding the One-That-Is-Heavy.',
    answerRk: 'Enyomyo y’enju',
    answerEn: 'A center pole in a hut',
    performer: 'Joy Kamatenesi (Rwanda-Orwera, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r40',
    promptRk: 'Ngira abaishiki bangye bashatu, omwe kw’arugaho tindya.',
    promptEn: 'I have three daughters; when one goes away I do not eat.',
    answerRk: 'Amahega / Amihigikizo',
    answerEn: 'The three cooking stones',
    performer: 'Joy Kamatenesi (Rwanda-Orwera, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r41',
    promptRk: 'Rubambira-Muryango, muhara wa Ruzootora.',
    promptEn: 'The-One-Who-Stands-In-The-Doorway, Ruzootora’s daughter.',
    answerRk: 'Omurabyo',
    answerEn: 'Lightning',
    performer: 'Joy Kamatenesi (Rwanda-Orwera, Ankole)',
    source: SOURCE_A,
  },
  {
    id: 'r42',
    promptRk: 'Munuguru na Munuguru bari ahaifo nibanigurana.',
    promptEn: 'Munuguru and Munuguru are strangling each other down there.',
    answerRk: 'Enkuba n’eibaare',
    answerEn: 'Thunder and a rock',
    performer: 'Joy Kamatenesi (Rwanda-Orwera, Ankole)',
    source: SOURCE_A,
  },
];

export const SONGS: SongItem[] = [
  {
    id: 's1',
    titleRk: 'Mp’enkoni, Mp’enkoni',
    titleEn: 'Give Me a Stick, Give Me a Stick',
    performer: 'Aida Rubabinda (Rushere, Ankole)',
    theme: 'Chain rhyme & kingdom',
    lyricsRk: `Mp’enkoni, mp’enkoni, mp’enkoni!
Mp’enkoni engarama zaizire
Zaizire nizicunda ebinwa
Ebinwa bya rutendegyere
Rutendegyere enkuba emuteere!
Emuteerere haiguru mpariya
Mpariya hariyo orwitire
Orwitire runywana n’enkura
Enkura eshoroma etegire
Etegire akaara k’embogo
Akaara k’embogo karimu omwonyo
Omwonyo gwaruga Isharara
Isharara omunda y’engoma
Y’engoma, y’engoma, y’engoma!`.trim().split('\n'),
    lyricsEn: `Give me a stick, give me a stick, give me a stick!
Give me a stick, the invaders have come
They have come swinging their big lips
The big lips that are dangling
Dangling, may lightning strike him!
Strike him from the sky over there
There where there is abundance
Abundance is friendly with a rhinoceros
A rhinoceros picks vegetables while ready
Ready for a buffalo’s hoof
A buffalo’s hoof is salty
The salt from Isharara
Isharara deep in the kingdom
In the kingdom, in the kingdom, in the kingdom!`.trim().split('\n'),
    note: SOURCE_D,
  },
  {
    id: 's2',
    titleRk: 'Naatema Akati Kaarara',
    titleEn: 'I Cut a Stick and It Wandered',
    performer: 'Aida Rubabinda (Rushere, Ankole)',
    theme: 'Cumulative chain song',
    lyricsRk: `Naatema akati kaarara
Kaarara nikaz’ Igara
Igara owa Ntambiko
Ntambiko yampa akasyo
Akasyo naakaha abagyesi
Abagyesi bampa oruro
Oruro naruha Warukoko
Warukoko yampa eihuri
Eihuri nariha abaana
Abaana bamp’ engyeya
Engyeya nagih’ omukama
Omukama yampa kasa
Kasa nagishweza omukazi
Omukazi yanzarira omwana
Omwana namweta Mugarura
Mugarura y’agarura ebya ishe na ishenkuru`.trim().split('\n'),
    lyricsEn: `I cut a stick and it wandered
It wandered towards Igara
Igara at Ntambiko’s home
Ntambiko gave me a knife
The knife I gave to the harvesters
The harvesters gave me a millet grain
The millet grain I gave to the big hen
The big hen gave me an egg
The egg I gave to children
The children gave me a colobus monkey
The colobus monkey I gave to the king
The king gave me a grey calf
The grey calf I used as bride price for my wife
My wife bore me a child
The child I named him Mugarura
Mugarura rescued his father and grandfather’s property.`.trim().split('\n'),
    note: SOURCE_D,
  },
  {
    id: 's3',
    titleRk: 'Kweezi, Kweezi, Kweezi!',
    titleEn: 'Moon, Moon, Moon!',
    performer: 'Aida Rubabinda (Rushere, Ankole)',
    theme: 'Evening pastoral song',
    lyricsRk: `Kwezi, kwezi, kwezi!
Kwezi nyamuraingwa
Teera ente itaahe
Zebemberwe oha?
Kiiza naarira
Narizibwa ki?
Narizibwa entanga ye
Yaginaga hi?
Yaginaga aha rugo
Orugo rwa Ibanga
Kyamukuutakuuta
Kyamunaga hariya`.trim().split('\n'),
    lyricsEn: `Moon, moon, moon!
Moon the tall one
Take the cows home
Who will lead them?
Kiiza is crying
Why is he crying?
He is crying for his wild pumpkin
Where did he throw it?
He threw it in the kraal
The kraal of Ibanga
It scrubbed and scrubbed him
And it threw him over there.`.trim().split('\n'),
    note: SOURCE_D,
  },
  {
    id: 's4',
    titleRk: 'Itwe Turi Entaama Nto',
    titleEn: 'We Are Little Lambs (Counting 1–10)',
    performer: 'Allyce Tumwesigye (Ruharo, Ankole)',
    theme: 'Counting song (1–10)',
    lyricsRk: `Itwe turi entaama nto
Nitumanya kubara
Tubara nitugamba ngu
Emwe, ibiri, ishatu, ina
Itaano, mukaaga, mushanju, munaana
Mwenda na ikumi

Turi obunyonyi bwa Mukama
Nitumanya kubara
Kubara n’okushoma ngu
Emwe, ibiri, ishatu, ina
Itaano, mukaaga, mushanju, munaana
Mwenda na ikumi`.trim().split('\n'),
    lyricsEn: `We are little lambs
We know how to count
We count while saying
One, two, three, four
Five, six, seven, eight
Nine and ten

We are God’s little birds
We know how to count and read
One, two, three, four
Five, six, seven, eight
Nine and ten.`.trim().split('\n'),
    note: SOURCE_D,
  },
  {
    id: 's5',
    titleRk: 'Akaara Kamwe',
    titleEn: 'One Little Finger',
    performer: 'Allyce Tumwesigye (Ruharo, Ankole)',
    theme: 'Counting & noun class agreement',
    lyricsRk: `Akaara kamwe — kamwe!
Obwara bubiri — bubiri!
Obwara bushatu — bushatu!
Obwara buna — buna!
Obwara butaano — butaano!
Obwara mukaaga — mukaaga!
Obwara mushanju — mushanju!
Obwara munaana — munaana!
Obwara mwenda — mwenda!
Obwara ikumi — ikumi!`.trim().split('\n'),
    lyricsEn: `One little finger — one!
Two little fingers — two!
Three little fingers — three!
Four little fingers — four!
Five little fingers — five!
Six little fingers — six!
Seven little fingers — seven!
Eight little fingers — eight!
Nine little fingers — nine!
Ten little fingers — ten!`.trim().split('\n'),
    note: `${SOURCE_D}. Notice Ka-bu agreement on 1–5 (kamwe, bubiri, bushatu, buna, butaano) and invariable 6–10.`,
  },
  {
    id: 's6',
    titleRk: 'Omukazi Tereza (Enyuguta Itaano)',
    titleEn: 'The Woman Theresa (The Five Vowels)',
    performer: 'Allyce Tumwesigye (Ruharo, Ankole)',
    theme: 'Literacy & vowel song',
    lyricsRk: `Omukazi Tereza Mpata, Mpata
Akahinga ebinyobwa
Yabitwaara aha ishomero
Yaayegayo enyuguta
Enyuguta itaano
A – Abaana
E – Enkoko
I – Itaano
O – Omuntu
U – Uganda`.trim().split('\n'),
    lyricsEn: `The woman Theresa Mpata, Mpata
She grew groundnuts
And took them to school
She learnt five vowels
A – Abaana (Children)
E – Enkoko (Hen)
I – Itaano (Five)
O – Omuntu (Person)
U – Uganda.`.trim().split('\n'),
    note: SOURCE_D,
  },
  {
    id: 's7',
    titleRk: 'Ruhondeeza, Ruhondeeza!',
    titleEn: 'Sluggard, Sluggard! (School Song)',
    performer: 'Allyce Tumwesigye (Ruharo, Ankole)',
    theme: 'Education',
    lyricsRk: `Ruhondeeza, Ruhondeeza!
Imuka tuze kwega
Omu kwega harimu bingi
Okushoma n’okuhandiika
Okubara n’okuhandiika
Okubara n’Orujungu
Obuta oburwanisa endwara
Obworo hamwe n’obutamanya`.trim().split('\n'),
    lyricsEn: `Sluggard, Sluggard!
Wake up and we will go to school
There are many good things in education
Reading and writing
Mathematics and writing
Mathematics and English
The bows and arrows to fight disease
Poverty and illiteracy.`.trim().split('\n'),
    note: SOURCE_D,
  },
  {
    id: 's8',
    titleRk: 'Omuri Nkore Nimanya Ekirimu',
    titleEn: 'In Nkore I Know What Is There',
    performer: 'Patience Rubabinda Mushengyezi',
    theme: 'Nature & cumulative chant',
    lyricsRk: `Omuri Nkore nimanya ekirimu
Harimu ekibira
Ekibira omuri Nkore, ekibira kirungi

Omu kibira nimanya ekirimu
Harimu omuti
Omuti omu kibira, ekibira omuri Nkore, ekibira kirungi

Aha muti nimanya ekiriho
Harih’ eitaagi
Eitaagi aha muti, omuti omu kibira...

Aha itaagi nimanya ekiriho — hariho eibaabi
Aha ibabi nimanya ekiriho — hariho ekyashuri
Omu kyashuri nimanya ekirimu — harimu eihuri
Omu ihuri nimanya ekirimu — harimu akanyonyi!`.trim().split('\n'),
    lyricsEn: `In Nkore I know what is there
There is a forest
A forest in Nkore, a beautiful forest

In the forest there is a tree...
On the tree there is a branch...
On the branch there is a leaf...
On the leaf there is a nest...
In the nest there is an egg...
In the egg there is a little bird!`.trim().split('\n'),
    note: SOURCE_D,
  },
  {
    id: 's9',
    titleRk: 'Swiswi, Tukaza Omu Kibira',
    titleEn: 'Swiswi, We Went to the Forest',
    performer: 'Allyce Tumwesigye (Ruharo, Ankole)',
    theme: 'Nature & birds',
    lyricsRk: `Swiswi, tukaza omu kibira
Swiswi, kurondayo ebirabyo
Swiswi, ebirabyo birungi
Swiswi, ebishemeza abaana
Swiswi, twashangayo obunyonyi
Swiswi, nibweshongora nkaitwe
Swiswi, nibugira buti:
Swiswi, jogori, jogori, jogori!
Swiswi, jogori, jogori, jogori!`.trim().split('\n'),
    lyricsEn: `Swiswi, we went to the forest
Swiswi, to look for flowers
Swiswi, nice flowers
Swiswi, which children like
Swiswi, we found there little birds
Swiswi, singing like us
Swiswi, they were saying:
Swiswi, jogori, jogori, jogori!`.trim().split('\n'),
    note: SOURCE_D,
  },
  {
    id: 's10',
    titleRk: 'Mwimukye Twakiire Obwegyese',
    titleEn: 'Let Us Rise Up and Embrace Education',
    performer: 'Allyce Tumwesigye (Ruharo, Ankole)',
    theme: 'Education',
    lyricsRk: `Mwimukye twakiire obwegyese omu Uganda
Kanigwo musingye buzima gw’entunguuka
Tukwate akacumu, ekaramu na ekitabo
Turwanise obutamanya, obworo n’endwara
Eihanga ryeitu rimurinkane`.trim().split('\n'),
    lyricsEn: `Let us rise up and embrace education in Uganda
It is the sure foundation for development
Let us get a pen, pencil and book
And fight illiteracy, poverty and disease
Our country will shine.`.trim().split('\n'),
    note: SOURCE_D,
  },
  {
    id: 's11',
    titleRk: 'Abantu ba Kare',
    titleEn: 'People of Olden Days',
    performer: 'Allyce Tumwesigye (Ruharo, Ankole)',
    theme: 'Heritage & community',
    lyricsRk: `Abantu ba kare obweira
Bakaba beetana
Beerundaana
Batandika kutebya
Bateera engoma
Bataagurira`.trim().split('\n'),
    lyricsEn: `People of olden days
Used to get together
They loved each other
They would tell stories
They would play drums
And dance.`.trim().split('\n'),
    note: SOURCE_D,
  },
  {
    id: 's12',
    titleRk: 'Oruyongo-yongo Orwa Kabale',
    titleEn: 'The Grey Heron From Kabale',
    performer: 'Allyce Tumwesigye (Ruharo, Ankole)',
    theme: 'Kigezi & pastoral life',
    lyricsRk: `Oruyongo-yongo
Orwa Kabale
Orweesher’ente
Enyena ikaraara
Ente ikataaha
Oriyo, oriyo, oriyo?
Ego, ndiyo!`.trim().split('\n'),
    lyricsEn: `The grey heron
From Kabale
The one that takes cattle to the water
The calves go without water
The cows go home
Are you there, are you there, are you there?
Yes, I am there!`.trim().split('\n'),
    note: SOURCE_D,
  },
  {
    id: 's13',
    titleRk: 'Shutama, Shutama Ahagati',
    titleEn: 'Sit, Sit at the Centre',
    performer: 'Patience Rubabinda Mushengyezi',
    theme: 'Circle dance & game',
    lyricsRk: `Shutama, shutama ahagati
Oreebe itwe abaana
Oimukye juba-juba
Oronde ou orikwenda
Mwembi mwiije ahagati
Nimuzinazina muti
Muteereteere omungaro
Ahabw’amashemererwa!`.trim().split('\n'),
    lyricsEn: `Sit, sit at the centre
And look at the children
Rise up at once
And pick the one you love
Both of you come to the centre
Dancing and dancing like this
Clapping and clapping your hands
Because you are happy!`.trim().split('\n'),
    note: SOURCE_D,
  },
  {
    id: 's14',
    titleRk: 'Nuunu N’omwerere',
    titleEn: 'Nuunu Is a Child (Lullaby)',
    performer: 'Joy Kamatenesi (Rwanda-Orwera, Ankole)',
    theme: 'Lullaby',
    lyricsRk: `Nuunu n’omwerere
Nuunu n’omwerere
Nuunu n’owa taata
Nuunu n’owa maama
Okambeer’ omwerere, weeza
Okambeer’ omwerere, obyame
Reka ente itaahe, nangwa
Okambeer’ omwerere, obyame`.trim().split('\n'),
    lyricsEn: `Nuunu is a child
Nuunu is a child
Nuunu is her father’s child
Nuunu is her mother’s child
You became a good child, for sure
You became a good child, go to sleep
Let the cows come home, actually
You became a good child, go to sleep.`.trim().split('\n'),
    note: SOURCE_D,
  },
  {
    id: 's15',
    titleRk: 'Twizire Kushoroma Ebinyoobwa',
    titleEn: 'We Have Come to Harvest Groundnuts',
    performer: 'Patience Rubabinda Mushengyezi',
    theme: 'Children’s game song',
    lyricsRk: `Twizire kushoroma ebinyoobwa, ebinyoobwa, ebinyoobwa,
Twizire kushoroma ebinyoobwa omu kasheeshe kare munonga
Mwaija nimuronda oha, nimuronda oha, nimuronda oha?
Ni [eiziina ry’omwana] mumutuhe, mumutuhe, mumutuhe
Reeba ngugu mumutware, mumutware, mumutware
Omu kasheeshe kare munonga!`.trim().split('\n'),
    lyricsEn: `We have come to harvest groundnuts, groundnuts, groundnuts,
We have come to harvest groundnuts very early in the morning
Who are you looking for?
It is [child’s name], give him/her to us
Look, here he/she is, take him/her
Very early in the morning!`.trim().split('\n'),
    note: SOURCE_D,
  },
  {
    id: 's16',
    titleRk: 'Embeba Ibiri',
    titleEn: 'Two Rats',
    performer: 'Patience Rubabinda Mushengyezi',
    theme: 'Action rhyme',
    lyricsRk: `Embeba
Ibiri
Zikairuka
Zabugana omukazi — omukazi
Yazicwa emikira — emikira
Abaana basheka!

Embeba
Ibiri
Zikairuka
Zabugana omukazi — omukazi
Yaziha omubazi — omubazi
Gwazicwa emikira — emikira
Abaana basheka!`.trim().split('\n'),
    lyricsEn: `Rats, two rats
They ran
They met a woman — a woman
She cut off their tails — tails
The children laughed!

They met a woman — a woman
She gave them poison — poison
It cut off their tails — tails
The children laughed!`.trim().split('\n'),
    note: SOURCE_D,
  },
  {
    id: 's17',
    titleRk: 'Reeba Enkombe',
    titleEn: 'See the Dove',
    performer: 'Allyce Tumwesigye (Ruharo, Ankole)',
    theme: 'Nature & family',
    lyricsRk: `Reeba enkombe, ee-ee
Enkombe ya Rwanda, ee-ee
Enkombe y’amaisho marungi

Nagambira taata ngu ankwatire enkombe
Yaaza kugikwata bya kabuutu byayereera
Nagambira maama kunkwatira enkombe
Yaaza kugikwata ebishato byayereera
Nyowe naaza kugikwata
Yaguruka yayereera
Naza kugikanga
Yeija enkuratiire
Enkombe y’amaisho marungi`.trim().split('\n'),
    lyricsEn: `See the dove, ee-ee
The dove from Rwanda, ee-ee
The dove with beautiful eyes

I told my father to catch the dove for me
He tried catching it and his jacket was swaying in the air
I told my mother to catch it and her skirt swayed in the air
I tried catching it, it flew away
I tried scaring it away, it came following me
The dove with beautiful eyes.`.trim().split('\n'),
    note: SOURCE_D,
  },
  {
    id: 's18',
    titleRk: 'Nyamuconco, Obayo Oguma?',
    titleEn: 'Nyamuconco, Are You All Right? (Body Parts)',
    performer: 'Allyce Tumwesigye (Ruharo, Ankole)',
    theme: 'Body parts song',
    lyricsRk: `Nyamuconco, obayo oguma?
Nyamuconco, obayo oguma?
Omutwe — Ayi!
Okuguru — Ayi!
Omugongo — Ayi!
Enyindo — Ayi!
Omukono — Ayi!
Amaisho — Ayi!
Amatu — Ayi!`.trim().split('\n'),
    lyricsEn: `Nyamuconco, are you all right?
The head — Ayi!
The leg — Ayi!
The back — Ayi!
The nose — Ayi!
The arm — Ayi!
The eyes — Ayi!
The ears — Ayi!`.trim().split('\n'),
    note: SOURCE_D,
  },
  {
    id: 's19',
    titleRk: 'Taata, Mp’Esente',
    titleEn: 'Father, Give Me Money for School',
    performer: 'Allyce Tumwesigye (Ruharo, Ankole)',
    theme: 'Education & aspiration',
    lyricsRk: `Taata, mp’esente ngyende aha ishomero
Taata, mp’esente ngyende aha ishomero
Nyegye Orujungu hamwe n’Okubara
Kumba ndiisize nyine bagyenzi bangye
Bagamba Orujungu haza nyowe nshoberwa
Haza nkibabuuza nabo beeshekyera
Nanye ngir’ obusaasi`.trim().split('\n'),
    lyricsEn: `Father, give me money and I go to school
To learn English and Mathematics
When I look after cows with my friends
They speak English and I get confused
And when I ask them they laugh
And I feel hurt.`.trim().split('\n'),
    note: SOURCE_D,
  },
  {
    id: 's20',
    titleRk: 'Omukazi Akahing’ Oburo',
    titleEn: 'The Woman Grew Millet',
    performer: 'Allyce Tumwesigye (Ruharo, Ankole)',
    theme: 'Cumulative farm song',
    lyricsRk: `Omukazi akahing’ oburo
Ai nunu n’eihano, omukazi akahing’ oburo
Omuhara yabugoya
Omuhara aine akaana kye
Akaana kaine endogoya
Endogoya eine kapa
Kapa ein’ embeba
Embeba ein’ eigufa
Eigufa riine omushokooro
Omushokooro nibagurya
Omushokooro gunura
Ai nunu n’eihano, omushokooro gunura!`.trim().split('\n'),
    lyricsEn: `The woman grew millet
Oh dear, it is wonderful, the woman grew millet
The daughter prepared it
The daughter has a baby, the baby has a donkey
The donkey has a cat, the cat has a rat
The rat has a bone, the bone has marrow
The marrow is eaten and marrow is delicious!`.trim().split('\n'),
    note: SOURCE_D,
  },
  {
    id: 's21',
    titleRk: 'Mpa Akacumu Nkwaate',
    titleEn: 'Give Me a Spear to Hold',
    performer: 'Aida Rubabinda (Rushere, Ankole)',
    theme: 'Pastoral chant',
    lyricsRk: `Mp’akacumu nkwate
Mpa akakoni ngyerekye
Ntaahe Nyarubanga
Nze kureeba Kyangwe
N’omuhara Ngwengwe
Nshangye batarimu
Ntsibure Rubamba
Ntsibure Rugondo
Nzite omw’ ishaazi
Erasingye endi
Ngigurire omurebe
N’amajugo gaagwo`.trim().split('\n'),
    lyricsEn: `Give me a spear to hold
Give me a walking stick as well
I will go to Nyarubanga to see Kyangwe and his daughter Ngwengwe
If I do not find them, I will untie Rubamba and Rugondo
Whichever wins, I will buy it an omurebe gong with matching bracelets.`.trim().split('\n'),
    note: SOURCE_D,
  },
  {
    id: 's22',
    titleRk: 'Iwe Mwana we Kakyerere',
    titleEn: 'You, Little One, Kakyerere',
    performer: 'Allyce Tumwesigye (Ruharo, Ankole)',
    theme: 'Dialogue rhyme',
    lyricsRk: `Iwe mwana we Kakyerere
Ndeeter’ akariro
Akaawe kaza hi?
Akangye kaaraara
Kukaaza kuraara
Waaba ogiire hi?
Naaba ntaahire
Kuza kwenda ki?
Kwenda akatookye
Kaine mboga ki?
N’enyabutongo
Okaziiha nkahi?
Omunda y’eibaare
Eibaare rya nkahi?
Rya Nyarubanga
Kakyerere ee-ee Kakyerere!`.trim().split('\n'),
    lyricsEn: `You, little one, Kakyerere, bring me fire
Where did yours go? — It went off
Where had you gone? — I had gone home
To bring what? — A little bunch of bananas
With what sauce? — Green vegetables from under the stone at Nyarubanga!`.trim().split('\n'),
    note: SOURCE_D,
  },
  {
    id: 's23',
    titleRk: 'Oteekire Ki, Nyina Mpengyere',
    titleEn: 'What Are You Cooking, Mpengyere’s Mother?',
    performer: 'Eriya Kyamanianga (Rwanda-Orwera, Ankole)',
    theme: 'Humorous call-and-response',
    lyricsRk: `Oteekire ki, nyina Mpengyere?
Nteekire enyungu y’empengyere
Tompaho shi, nyina Mpengyere?
Ha, obwaijo nkakuha
Ngarukye nkuhe?
Abaana bahati
Bataine kashoni
Bagambire ishebo
Anteere akacumu!`.trim().split('\n'),
    lyricsEn: `What are you cooking, Mpengyere’s mother?
I am cooking maize grains in a pot
Will you give me some?
Ha, the other day I gave you — now I give you again?
Today’s shameless children will tell their father to spear me!`.trim().split('\n'),
    note: SOURCE_D,
  },
];

export const FOLKTALES: FolktaleItem[] = [
  {
    id: 'f1',
    titleRk: 'Kabananukye',
    titleEn: 'Kabananukye',
    performer: 'Nice Rwomushana (Mbarara, Ankole)',
    openingFormula: 'Mbaganire, mbaganire! — Tebere!',
    moral: 'Courage and determination are not measured by physical size; the humble elder rescued Kabananukye when everyone else fled.',
    excerptRk: ['Hakaba haruho omushaija yashwera omukazi we. Batuura, batuura... Ku yabaire ari aho yazaara omwaana. Omwishiki bamweeta Kabananukye. Akaba ari murungi munonga, munonga. Ku babairire bariyo nibetenga haija orukooko rugira ruti, “Imwe baana mwe, ninyenda omukazi w’okushwera!”'],
    storyEn: ['After many years of waiting, a couple was blessed with an extraordinarily beautiful daughter named Kabananukye. Warned to stay indoors, she joined village children playing outside, where an ogre (orukooko) abducted her. One by one her mother, father, and uncles rushed to save her, only to flee in terror when the beast sang its intimidating song. Finally, a small disabled old man (akamuga) armed with spears and a machete bravely climbed the hill, refused to turn back, slayed the beast, cut its little finger to release all the captured people, cattle, and goats, and led Kabananukye home to great celebration.'],
    songRefrainRk: `Iwe nyin’omwaana, nooza hi?
Nyamiyonga tibiri
Oizire kwita orukooko?
Nyamiyonga tibiri
Orwatwaire Kabananukye?
Nyamiyonga tibiri
Okwate enkoni ozagurire!
Nyamiyonga tibiri`.trim().split('\n'),
    songRefrainEn: `You, mother of the child, where are you going?
Nyamiyonga tibiri
You have come to kill the beast?
The beast that took Kabananukye?
Grab your sticks and flee!`.trim().split('\n'),
  },
  {
    id: 'f2',
    titleRk: 'Abaana Abanagirwe Ishebo',
    titleEn: 'The Children Who Were Abandoned by Their Father',
    performer: 'Ankole Oral Archive (Mushengyezi Appendix G)',
    openingFormula: 'Mbaganire, mbaganire! — Tebere!',
    moral: 'Kindness and generosity are repaid in unexpected ways; even small creatures can restore what seemed lost forever.',
    excerptRk: ['Hakaba hariho omushaija yashweera omukazi we, bazaara omwana w’omwishiki na ondiijo w’omwoojo. Nyinabo yafa... Ku yagiire kumushweera yagira ati, “Nyowe waza kunshweera obanze obingye abaana baawe.”'],
    storyEn: ['After their mother died, a father yielded to a new wife’s demand and abandoned his young son and daughter far from home, leaving a talking talisman behind. Lost, the children were taken in and raised by a kind dog that taught them how to guard its cattle using a hanging magic basket. Years later, a deceitful old woman betrayed them, letting thieves kill the boy and steal the cows while imprisoning the girl near granaries of millet. When rats arrived, the weeping girl gave them millet if they would restore her brother. The rats assembled every single rat—making even the smallest return the heart it had taken—and brought the boy back to life, reuniting the siblings with their joyful herd.'],
  },
  {
    id: 'f3',
    titleRk: 'Nshemere',
    titleEn: 'Nshemere',
    performer: 'Siriva Tinkamanyire (Rugazi–Mbarara, Ankole)',
    openingFormula: 'Mbaganire, mbaganire! — Tebere!',
    moral: 'True commitment is proven through effort and teamwork rather than empty promises.',
    excerptRk: ['Hakaba hariho omushaija yashwera omukyara we, bazaara abaana bashatu b’abaishiki. Mukuru wabo akaba nayetwa Nshemere. Mbweenu eizooba rimwe, omuka haijayo abashaija babuuza karumuna ka Nshemere...'],
    storyEn: ['Nshemere was a hardworking eldest daughter taught diligently by her mother. When a suitor sent her younger sister to summon her from the well, Nshemere sang back a challenge: he must first clear the whole hill near their home. The suitor rallied his friends with hoes and axes and cleared the hill completely. When the message was repeated clearly, Nshemere recognized his wisdom, resolve, and willingness to work, thanking God and joyfully accepting his hand in marriage.'],
    songRefrainRk: `Nshemere! Nshemere!
Nshemere, maama, Nshemere — Akanyonyi, Ai!
Omuka nibakweta — Akanyonyi, Ai!
Ogyende omugambire — Akanyonyi, Ai!
Akashozi ak’owaitu, abanze akakuure — Akanyonyi, Ai!`.trim().split('\n'),
    songRefrainEn: `Nshemere! Nshemere! — The little bird, Ai!
At home they are calling you — The little bird, Ai!
Go and tell him to clear the hill at our home first!`.trim().split('\n'),
  },
  {
    id: 'f4',
    titleRk: 'Omuti Ogwahindukire Omwishiki',
    titleEn: 'The Tree That Turned Into a Girl',
    performer: 'Siriva Tinkamanyire (Rugazi–Mbarara, Ankole)',
    openingFormula: 'Mbaganire, mbaganire! — Tebere!',
    moral: 'Patience, faith in Ruhanga (God), and perseverance always bring hope and blessing.',
    excerptRk: ['Ira munonga hakaba hariho omushaija Bigambo, yagyenda yashweera omukazi we. Batuura, batuura. Kwonka eky’obusaasi tibazaara mwaana... Ahagati y’emisiri yabo hakaba harimu omuti murungi munonga.'],
    storyEn: ['Bigambo and his wife had no child despite years of praying to Ruhanga. In the middle of their lush garden grew a wondrously beautiful tree. One morning, the tree miraculously transformed into a graceful girl who swept their house and called them “Taata!” and “Maama!” Soon a young man arrived saying he had dreamt he must marry into their home. They asked only for helpers so they would not remain alone. Four days later he returned with herds of cattle, goats, sheep, and attendants—revealing himself as the son of the Omugabe (King). Bigambo celebrated: “Abesiga Mukama, bakagira n’okugumisiriiza tibahwa matsiko.”'],
  },
  {
    id: 'f5',
    titleRk: 'Kabarungi',
    titleEn: 'Kabarungi',
    performer: 'Siriva Tinkamanyire (Rugazi–Mbarara, Ankole)',
    openingFormula: 'Mbaganire, mbaganire! — Tebere!',
    moral: 'True beauty shines from within and cannot be hidden by jealousy or cruelty.',
    excerptRk: ['Ira munonga hakaba hariho omushaija yashwera omukazi we... bazaara omwaana w’omwishiki, bamweeta Kabarungi. Kabarungi yakura, yakura. Eky’omugisha mubi, nyina yafa.'],
    storyEn: ['After Kabarungi’s mother died, her father remarried a cruel woman jealous of the girl’s beauty and kindness. One day, the stepmother smeared her own daughter with fine cattle ghee (amajuta g’ente) and smeared Kabarungi with cow dung (amasha). Yet passersby still praised Kabarungi’s unmatched radiance. Enraged, the stepmother plotted to kill her behind a tree, but women returning from the well overpowered her and alerted Kabarungi’s father. He banished the wicked wife and lived in peace with his daughter.'],
  },
  {
    id: 'f6',
    titleRk: 'Orukooko',
    titleEn: 'The Monster',
    performer: 'Allyce Tumwesigye (Ruharo, Ankole)',
    openingFormula: 'Mbaganire, mbaganire! — Tebere!',
    moral: 'Do not judge strength by boastfulness or order of birth; the youngest or quietest can save the whole family.',
    excerptRk: ['Eira naira, hakaba hariho akakaikuru akabaire kaine abaana baako bana: Warukuba, Warugwe, Warucuncu na Wakame. Eizooba rimwe ku kabaire kari konka omu kaju kako, haija orukooko...'],
    storyEn: ['An old woman lived with her four sons: Wakame (Hare), Warucuncu (Lion), Warugwe (Leopard), and Warukuba (Thunder). While they hunted each day, a monster arrived chanting each brother’s name to verify they were away before demanding to bite food from the woman’s basket. Wakame hid and ran away in fear; Warucuncu hid and also fled. When Warukuba finally stayed behind, he sprang out, overpowered the monster, and restored safety and wealth to their home.'],
    songRefrainRk: `Wakame, Wakame! — Agiire kuhiiga!
Warucuncu, Warucuncu! — Agiire kuhiiga!
Warugwe, Warugwe! — Agiire kuhiiga!
Warukuba, Warukuba! — Agiire kuhiiga!`.trim().split('\n'),
    songRefrainEn: `Wakame, Wakame! — He went to hunt!
Warucuncu, Warucuncu! — He went to hunt!
Warugwe, Warugwe! — He went to hunt!
Warukuba, Warukuba! — He went to hunt!`.trim().split('\n'),
  },
  {
    id: 'f7',
    titleRk: 'Enyanga Kugambirwa Teyanga Kubona',
    titleEn: 'The One Who Refuses Advice Does Not Refuse the Consequences',
    performer: 'Allyce Tumwesigye (Ruharo, Ankole)',
    openingFormula: 'Mbaganire, mbaganire! — Tebere!',
    moral: 'Ignoring a parent’s wise guidance leads straight into danger — the exact Ankole proverb of the title.',
    excerptRk: ['Ira hakaba hariho omukazi Nyambogo n’omutabani Rutahigwa. Izooba rimwe bakaimuka kare bashengyerera omushenga gw’esaano y’oburo, n’ekisisi ky’obushera...'],
    storyEn: ['Nyambogo and her son Rutahigwa set out early carrying gifts of millet flour, obushera porridge, ghee, and roasted meat to visit her married daughter. Along the road, Rutahigwa repeatedly wandered off to pick ripe berries (amayonza) despite his mother calling him back. Lured further into the thicket, he ran straight into a waiting beast that swallowed him as he cried out that he was paying the price for refusing advice.'],
    songRefrainRk: `Mbaire ningyenda na maama
Ku angambiire, nayanga
Mbwenu orukooko rwantwara
Nazira okutagambirwa, nareeba!`.trim().split('\n'),
    songRefrainEn: `I was going with my mother
When she told me, I refused
Now the beast has taken me
I suffer for refusing advice, woe to me!`.trim().split('\n'),
  },
  {
    id: 'f8',
    titleRk: 'Nyamushagi',
    titleEn: 'Nyamushagi',
    performer: 'Aida Rubabinda (Nshwere, Nyabushozi)',
    openingFormula: 'Mbaganire, mbaganire! — Tebere!',
    moral: 'Guarding sacred secrets protects the blessings entrusted to you.',
    excerptRk: ['Ekigano kyangye eki ndikuza kugana nikigamba ahari Nyamushagi. Nyamushagi akaba ari omukazi kwonka akaba atarikuzaara, kandi akaba aine ente nyingi.'],
    storyEn: ['Wealthy but childless, Nyamushagi found a broken cowrie shell (akaatika k’ensimbi) in her kraal after a voice promised a child would emerge from it. After heavy rain, the shell became a baby boy she named Karisa. Neighbors pressured her to reveal where he came from. Eventually she confided the secret to a flattering visitor, not noticing the bird Kanyonza listening on the hedge. Kanyonza sang the secret aloud, and both her cattle and Karisa vanished—leaving her alone once more.'],
    songRefrainRk: `Nyamushagi, Nyamushagi, Nyamushagi yagamba
Karisa tindamuzaire, Nyamushagi yagamba
Nkamwiha omukaatika k’ensimbi, Nyamushagi yagamba`.trim().split('\n'),
    songRefrainEn: `Nyamushagi has said:
I did not give birth to Karisa,
I got him from a broken shell!`.trim().split('\n'),
  },
  {
    id: 'f9',
    titleRk: 'Nzima na Njungu',
    titleEn: 'Nzima and Njunju',
    performer: 'Aida Rubabinda (Nshwere, Nyabushozi)',
    openingFormula: 'Mbaganire, mbaganire! — Tebere!',
    moral: 'Unconditional brotherly love can transform even a hardened heart.',
    excerptRk: ['Ekigano eki ndikuza kugana nikigamba ahari Nzima na Njunju. Bakaba bazairwe kumwe kwonka Nzima nyina yafa.'],
    storyEn: ['Stepbrothers Nzima and Njunju were inseparable after Nzima’s mother died. Jealous, Njunju’s mother mistreated Nzima and paid men to hang him in a distant granary. Njunju refused milk and food, wandering and singing sorrowfully that he would play their games and tend the calves properly so Nzima would never be disappointed. Seeing her own son wasting away from grief, the mother brought Nzima back, repented, and loved both boys equally ever after.'],
    songRefrainRk: `Tindikunywa amate ntakabweine Nzima
Ninshora obushoro bwa Nzima ataribimanya akangaya
Ntunz’ enyena nka Nzima ataribimanya akangaya`.trim().split('\n'),
    songRefrainEn: `I will not drink milk before I see Nzima;
I play Nzima’s games and tend calves just as he did, lest he be disappointed.`.trim().split('\n'),
  },
  {
    id: 'f10',
    titleRk: 'Omwishiki Owayetengire Omukira Gw’enkorokombi',
    titleEn: 'The Girl Who Wished for a Giraffe’s Tail',
    performer: 'Isirairi Katuka (Kikatsi, Nyabushozi)',
    openingFormula: 'Mbaganire, mbaganire! — Tebere!',
    moral: 'Loyalty among siblings and humble perseverance turn even an impossible wish into extraordinary abundance.',
    excerptRk: ['Omushaija akaba aine omukazi we bazaara abaana munaana b’aboojo, kwonka owa mwenda yazaarwa ari akarema. Kwonka bazaara omwishiki wa ikumi.'],
    storyEn: ['A couple had nine sons—the ninth disabled—and a tenth child, a daughter. When her friends teased her into making a wish, she impulsively wished for the tail of a giraffe (enkorokombi / ontwiga). Determined to honour her wish, her brothers journeyed far to find the fierce giraffe. It swallowed all eight elder brothers, but the humble disabled ninth brother outwitted and defeated the giraffe, cut off its tail, and released herds of cattle, servants, and a noble young man who married his sister.'],
  },
  {
    id: 'f11',
    titleRk: 'Omwana Owatambire Mukuruwe Owahutaire',
    titleEn: 'The Boy Who Saved His Wounded Stepbrother’s Life',
    performer: 'Yoweri Kyeishe (Rushere, Nyabushozi)',
    openingFormula: 'Mbaganire, mbaganire! — Tebere!',
    moral: 'Goodness and mercy triumph over jealousy and hatred; the boy who refused to harm his brother ended up saving him.',
    excerptRk: ['Omushaija akaba aine abakazi babiri... Kwonka oriya omukazi omukuru akaba ayenda ngu omwoojo w’omukazi omuto afe atakaahungura ebintu n’oriya omutabani.'],
    storyEn: ['An elder wife listened to her jealous mother and brewed poison to kill her stepson, ordering her own son to give it to him. Because the young boy genuinely loved his stepbrother, he secretly poured the poison away every single time. Later, the brothers fought in battle; the elder brother was speared and left for dead, while the younger carried him through the bush on his back for days until they reached home. Shocked and humbled, the mother cried out in remorse—realizing that her son’s kindness had saved the very boy she tried to destroy.'],
  },
];

export const ORAL_LITERATURE_NOTE =
  'Every riddle, song, and folktale in this archive is strictly Runyankore–Rukiga from Aaron Mushengyezi’s Oral Literature for Children (Appendices A, D, and G). Runyarwanda–Rufumbira (Appendices B/E/H) and Luganda (Appendices C/F/I) texts are intentionally excluded so the language is never confused.';
