/* Our own drawings. Text is [English, Bulgarian]. Pictures: characters/<id>.svg */
const STARTERS = [
  { id: "dracula", name: ["Dracula", "Дракула"],
    no: [["vampire, count", "blood, bat, Transylvania", "garlic, coffin"], ["вампир, граф", "кръв, прилеп, Трансилвания", "чесън, ковчег"]],
    yes: [["hair with a sharp point in the middle of the forehead", "two pointed teeth", "stand-up collar as high as the ears", "pointed ears, sharp chin"], ["коса на остър връх по средата на челото", "два остри зъба", "вдигната яка, висока до ушите", "заострени уши, остра брадичка"]] },
  { id: "pinocchio", name: ["Pinocchio", "Пинокио"],
    no: [["puppet, wooden", "lies, his nose grows", "Geppetto, the fairy, the cricket"], ["кукла, дървен", "лъже, носът му расте", "Джепето, феята, щурчето"]],
    yes: [["very long, straight nose", "pointed hat, tilted to one side", "two lines from the mouth to the chin", "zigzag collar, round eyes"], ["много дълъг, прав нос", "островърха шапка, наклонена настрани", "две линии от устата до брадичката", "назъбена яка, кръгли очи"]] },
  { id: "medusa", name: ["Medusa", "Медуза"],
    no: [["snakes, Gorgon", "turns you to stone", "Greek myth, Perseus"], ["змии, Горгона", "вкаменява с поглед", "гръцки мит, Персей"]],
    yes: [["instead of hair: 10 thick wavy lines, each with an eye and a tongue", "eyes with narrow upright pupils", "two pointed teeth", "round earrings, frowning eyebrows"], ["вместо коса: 10 дебели извити линии, всяка с око и език", "очи с тесни, изправени зеници", "два остри зъба", "кръгли обеци, намръщени вежди"]] },
  { id: "mad-hatter", name: ["The Mad Hatter", "Лудият шапкар"],
    no: [["hatter, mad", "tea party, Alice", "Wonderland"], ["шапкар, луд", "чаено парти, Алиса", "Страната на чудесата"]],
    yes: [["huge top hat with a label", "wild hair sticking out at the sides", "one big eye and one small eye", "fat nose, two front teeth, big bow tie"], ["огромен цилиндър с етикет", "рошава коса, която стърчи отстрани", "едно голямо и едно малко око", "дебел нос, два предни зъба, голяма папийонка"]] }
];
