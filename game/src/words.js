// WORDROP's dictionary: common English words, 3 to 8 letters long.
// A submitted word must be in this list AND its letters must be on the board.
// (All words here are ordinary everyday words; no proper nouns, no plurals
// of obscure stems — the list is deliberately small so every word in it is
// a word most players already know.)
const WORD_TEXT = `
ace act add age ago aid aim air ale all and ant ape apt arc are arm art ash ask ate
rainbow thunder tempest monsoon cyclone blizzard tornado twister hurricane sunrise sunset
volcano rocket evening weekend birthday beautiful wonderful different important together
morning afternoon tonight tomorrow yesterday mountain valley river ocean beach island
forest garden flower summer winter spring autumn season weather climate stormy rainy
cloudy sunny windy snowy thunder lightning rainbow waterfall snowflake sunshine moonlight
starlight firefly butterfly dragonfly ladybug honeybee sunflower strawberry blueberry
blackberry raspberry watermelon pineapple coconut chocolate vanilla cinnamon peppermint
breakfast lunch dinner supper kitchen bedroom bathroom living garden garage basement
elephant giraffe penguin dolphin monkey rabbit turtle spider butterfly mosquito crocodile
alligator kangaroo leopard cheetah jaguar panther panther tiger lion zebra hippo rhino
airplane helicopter submarine motorcycle bicycle tricycle sailboat speedboat spaceship
computer keyboard monitor printer scanner speaker headphone microphone telephone television
backpack suitcase umbrella raincoat sunglasses sunscreen toothbrush toothpaste shampoo
notebook pencil crayon scissors glue stick paper clip staple ruler eraser marker poster
bad bag bar bat bay bed bee beg bet bid big bit bow box boy bud bug bun bus but buy
cab can cap car cat cod cog cow coy cry cup cut dab dad dam day den dew did die dig
dim din dip dog dot dry due dug ear eat egg ego elf elk elm end era eve eye fan far
fat fee few fig fin fir fit fix flu fly fog for fox fun fur gap gas gem get gig gin
god got gum gun gut guy gym ham has hat hay hen her hey hid him hip his hit hog hot
how hub hue hug hum hut ice ill ink inn ion jam jar jaw joy jug jut keg ken key kid
kin kit lab lad lag lap law lay leg let lid lie lip lit log lot low mad man map mat
may men met mix mob mom mud mug nap net new nil nod nor not now nut oak oar oat odd
off oil old one opt orb our out owl own pad pal pan pat paw pay pea pen per pet pie
pig pin pit pod pop pot pro pry pub put rag ram ran rap rat raw ray red rib rid rig
rim rip rob rod rot row rub rug rum run rut sad sag sap sat saw say sea see set sew
shy sin sip sir sit six ski sky sob son sow soy spa spy sty sub sun tab tag tan tap
tar tea ten the tie tin tip toe ton top tow toy try tub tug two use van vat vet via
vow war was wax way web wed wet who why win wit wok won yak yam yap yard yarn yawn
year yell yes yet you zig zip zoo
able acid aged aide aim air alarm album alert alike alive alley allow alloy almost
alone aloud alpha altar amber amend among ample angel anger angle angry animal ankle
answer ant ant apple apply april apron arc area arena argue arise armor army around
arrow art aside ask asleep asset atlas atom attic audio audit aunt author autumn
avenue avoid awake award aware awful awkward axis baby back badge bag bake balance
ball band bank bar base basic basin basis basket bath battle bay beach beam bean bear
beard beast beat beauty bed beef beer before begin begun behave behind being belief
bell belt bench bend benefit bent berry beside best bet better beyond bible bid big
bill bird birth bit bite bitter black blade blame blank blast blaze bleed blend bless
blind block blood bloom blow blue board boast boat body boil bold bolt bond bone book
boom boost boot border bore born borrow boss both bother bottle bottom bound bowl box
brain branch brand brave bread break breath breeze brick bride bridge brief bright
bring broad broke bronze brook broom brother brown brush bubble bucket budget buffer
build bulb bulk bullet bunch burden burn burst bury bus bush busy butter button buy
buyer buzz cabin cable cake calm camel camera camp canal can cancel cancer candle
candy cane canvas cap capital captain capture car carbon card care career careful
cargo carpet carry cart case cash cast castle cat catch cattle cause cease ceiling
cell cent center century certain chain chair chalk chance change chaos chapter charge
chart chase cheap check cheese chef chest chicken chief child chill chip choice
choose church circle cite citizen city civil claim class clean clear clerk clever
click client cliff climb clock close cloth cloud club coach coast coat code coffee
coin cold collar collect college color column comb come comedy comfort comic command
comment common company compare compass compete complain complete complex compose
computer concert condition conduct cone confess confidence confirm conflict congress
connect consent consider consist constant contact contain content contest context
cook cool cope copy core corn corner correct cost cotton couch cough could count
county couple course court cousin cover crack craft crash crazy cream create credit
creek crew crime crisis crisp critic crop cross crowd crown crucial cruel cruise
crush cry crystal culture cup cure curious current curtain curve custom cut cycle
daily dairy damage dance danger dare dark data date daughter dawn day dead deal dear
death debate debt decade decide decision declare deep deer defeat defend define
degree delay deliver demand demo deny dense deny depart depend deposit depth deputy
derive describe desert design desk despite detail detect develop device devil devote
diagram dial diamond diary dice differ difficult dig digital dimension dinner direct
dirt dirty disagree disappear disaster discount discover discuss disease dish dismiss
display distance distinct ditch dive divide doctor document dog dollar domain donate
door dose dot double doubt down dozen draft drag drain drama draw dream dress drift
drink drive drop drum dry duck due dull dump dust duty each eager eagle early earn
earth ease east easy eat echo edge edit educate effort egg eight either elbow elder
elect elegant element elephant elite else email embark emerge emotion empire employ
empty enable end enemy energy engage engine enjoy enough ensure enter entire entry
equal equip error escape essay essential estate even event every evidence evil exact
exam example exceed except exchange excite excuse exercise exist exit expand expect
expense expert explain explode explore export expose express extend extra eye face
fact factor fail fair faith fall false family famous fan fancy far farm fashion fast
fat fate father fault favor fear feather feature february federal fee feed feel fellow
fence fever few fiber fiction field fierce fifteen fifth fifty fight figure file fill
film final finance find fine finger finish fire firm first fiscal fish fit fitness
fix flag flame flash flat flavor flee fleet flesh flex flight float flood floor flour
flow fluid fly focus fog fold folk follow food fool foot for force forecast foreign
forest forget form formal former forth fortune forward found frame free freeze
frequent fresh friend frog from front frost fruit fuel full fun fund funny fur
future gain galaxy gallery game gap garden garlic gas gate gather gay gear gender
gene general genius gentle genuine gesture get ghost giant gift girl give glad glass
gleam glide glimpse global glory glove glow goal goat god gold golf good govern grab
grace grade grain grand grant grape graph grasp grass grateful grave gray great green
greet grid grief grin grip grocery ground group grow growth guard guess guest guide
guilt guitar gun habit half hall hand handle hang happen happy hard harm harvest hat
hate have hawk hay head health hear heart heat heavy height hello help hen her here
hero hidden high hill hint hip hire his history hit hobby hold hole holiday hollow
holy home honest honor hook hope horizon horn horse hospital host hot hotel hour
house however huge human humor hunt hurry hurt husband ice icon idea ideal identify
ignore ill image imagine impact import impose improve inch income indeed index
indoor industry infant info initial injury inner input inquiry insect inside insight
insist inspect inspire install instance instead instrument insult intact intake
intend intense intent interact interest internal international internet interpret
interrupt interview into introduce invent invest invite involve iron island issue
item itself jacket january jazz jeans jet jewel job join joint joke journal journey
joy judge juice july jump june junior jury just keen keep key kick kid kill kind
king kiss kit kitchen knee knife knock know lab label labor lack ladder lady lake
lamp land lane language lap large largely laser last late laugh launch law layer lazy
lead leaf league lean learn least leather leave lecture left leg legal legend lemon
lend length lens lesson let letter level liar liberal liberty library license lid
life lift light like likely limb limit line link lion lip liquid list listen little
live load loan local locate lock log logic lonely long look loose lord lose loss lost
lot loud love low lower luck lunch lung machine mad magazine magic mail main major
make male mall man manage manner manual many map march margin marine mark market
marry mask mass master match mate math matter may maybe mayor meal mean measure meat
media medical meet member memory mental mention menu mercy mere mess metal meter
method middle might mild mile milk mill mind mine minor minute mirror miss mission
mistake mix mode model modern modest mom moment money monitor monkey month moon
moral more morning most mother motion motor mount mouse mouth move movie much mud
multiple muscle museum music must mutual my myself nail name narrow nation native
nature near neat necessary neck need negative neglect neighbor neither nerve nest net
network never new news next nice night nine no noble nobody nod noise none noon nor
normal north nose note nothing notice notion novel now nuclear number nurse nut oak
oar obey object observe obtain obvious occasion occupy ocean odd of off offer office
officer official often oh oil old on once one only onto open operate opinion oppose
option or orange order organ origin other our out outcome outer outfit output
outside oven over own owner pace pack page pain paint pair palace pale pan panel
panic paper parent park part party pass past patch path patience patient pattern pause
pay peace peak peanut peer pen pencil people pepper per perfect perform perhaps period
permit person pet phase phone photo phrase pick picture piece pig pilot pin pink pipe
pitch place plain plan plane planet plant plastic plate play pleasant please plenty
plot plus pocket poem poet point police policy polish polite pool poor pop popular
port pose position possible post pot potato pound pour power praise pray precise
prefer prepare present president press pressure pretty prevent price pride priest
prime prince print prior prison private prize probably problem proceed process
produce product profile profit program progress project promise prompt proof proper
propose protect proud prove provide public pull pulse pump punch pure purple purpose
push put quality quarter queen question quick quiet quit quite rabbit race radio rail
rain raise range rank rapid rare rate rather raw reach react read ready real realm
rear reason rebel receive recent recipe record red reduce refer reflect reform refuse
regard region regret regular relate relax release relief remain remark remember
remote remove rent repair repeat replace reply report represent request rescue
research resemble reserve resist resolve resort resource respect respond rest result
return reveal revenue review reward rice rich ride right ring rise risk river road
roast rock role roll roof room root rope rose rough round route row royal rub rude
rule run rural rush sad safe sail salad sale salt same sample sand save say scale
scan scare scene schedule scheme school science scope score scrap screen screw
sea seal search season seat second secret section sector secure see seed seek seem
segment select sell send sense sentence separate series serious serve service session
set settle seven several shade shadow shake shall shame shape share sharp she sheep
sheet shelf shell shift shine ship shirt shock shoe shoot shop shore short shot
should shoulder shout show shower shut shy sick side sigh sight sign signal silence
silk silly silver similar simple since sing single sink sir sister sit site situation
six size ski skill skin skirt sky sleep slice slide slight slim slip slope slow small
smart smell smile smoke smooth snake snap snow so soap soccer social sock soft soil
solar soldier solid solve some son song soon sorry sort soul sound soup source south
space spare speak special speech speed spell spend sphere spill spin spirit split
spoil spoke sport spot spray spread spring square stable staff stage stain stair
stake stand star start state station stay steady steak steal steam steel steep stem
step stick still sting stir stock stomach stone stop store storm story stove straight
strange strap straw stream street stress stretch strict strike string strip stroke
strong struggle student study stuff stupid style subject submit success such sudden
suffer sugar suggest suit summer sun super supply support suppose sure surface
surprise surround survey survive sweet swim swing switch symbol system table tackle
tail take tale talk tall tank tape target task taste tax tea teach team tear tech
tell temple ten tend tennis tent term test text than thank that the their them then
there these they thick thin thing think third this those though thought thousand
threat three throat through throw thumb thus ticket tide tie tight time tin tiny tip
tired title to today toe together toilet tomato tomorrow ton tone tongue tonight too
tool tooth top topic total touch tough tour toward towel tower town toy trace track
trade traffic trail train transfer trap travel tray tread treat tree trend trial tribe
trick trip troop trouble truck true trust truth try tube tune turn twelve twenty twice
twin two type typical ugly ultimate unable uncle under understand unit until up upon
upper upset urban urge use used useful usual valley value various vary vast vegetable
vehicle vendor venture verbal very vessel veteran via victim video view village
violin virtual virus visible vision visit visual vital voice volume vote wage wait
wake walk wall want war warm warn wash waste watch water wave way weak wealth weapon
wear weather web wedding week weird welcome well west wet what wheat wheel when where
which while white who whole why wide wife wild will win wind window wine wing winner
winter wipe wire wise wish with within without witness wolf woman wonder wood wool
word work world worry worth would wound wrap wrist write wrong yard year yellow yes
yesterday yet yield you young your youth zone
`;

// The storm words: long words the rain spells out one level at a time.
// Spelling one clears the whole board.
export const STORM_WORDS = ['RAINBOW', 'THUNDER', 'TEMPEST'];

const WORDS = new Set(
  WORD_TEXT.split(/\s+/).filter((w) => w.length >= 3 && w.length <= 8),
);
export const DICTIONARY = WORDS;
export function isWord(word) {
  return WORDS.has(word.toLowerCase());
}
