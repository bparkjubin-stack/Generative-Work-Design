/**
 * Task Pool Generator
 *
 * Generates pairs of customer records with controlled differences.
 * Each task has a known set of differences that participants must find.
 *
 * Difficulty levels:
 *   1 (easy)   - 1 obvious difference (e.g., different city name)
 *   2 (medium) - 2 differences, one subtle (e.g., transposed digits)
 *   3 (hard)   - 3 differences, including very subtle ones
 */

export interface CustomerRecord {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postcode: string;
  orderId: string;
  amount: string;
}

export interface TaskDifference {
  field: keyof CustomerRecord;
  description: string;
}

export interface Task {
  id: string;
  difficulty: number;
  recordA: CustomerRecord;
  recordB: CustomerRecord;
  differences: TaskDifference[];
}

// --- Name pools ---
const firstNames = [
  "Emma", "Liam", "Olivia", "Noah", "Ava", "James", "Sophia", "William",
  "Isabella", "Oliver", "Mia", "Benjamin", "Charlotte", "Elijah", "Amelia",
  "Lucas", "Harper", "Mason", "Evelyn", "Logan", "Aria", "Alexander",
  "Scarlett", "Ethan", "Grace", "Daniel", "Chloe", "Henry", "Zoey", "Jack",
  "Lily", "Sebastian", "Hannah", "Owen", "Nora", "Samuel", "Riley", "Ryan",
  "Ella", "Nathan", "Hazel", "Leo", "Aurora", "Isaac", "Savannah", "David",
  "Audrey", "Gabriel", "Brooklyn", "Julian",
];

const lastNames = [
  "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller",
  "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez",
  "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin",
  "Lee", "Perez", "Thompson", "White", "Harris", "Sanchez", "Clark",
  "Ramirez", "Lewis", "Robinson", "Walker", "Young", "Allen", "King",
  "Wright", "Scott", "Torres", "Nguyen", "Hill", "Flores", "Green",
  "Adams", "Nelson", "Baker", "Hall", "Rivera", "Campbell", "Mitchell",
  "Carter", "Roberts",
];

const streets = [
  "Oak Street", "Maple Avenue", "Cedar Lane", "Pine Road", "Elm Drive",
  "Birch Way", "Willow Court", "Ash Boulevard", "Spruce Terrace",
  "Cherry Circle", "Walnut Place", "Poplar Lane", "Cypress Avenue",
  "Hawthorn Drive", "Alder Road", "Juniper Way", "Laurel Street",
  "Magnolia Boulevard", "Sycamore Lane", "Chestnut Drive",
];

const cities = [
  "London", "Manchester", "Birmingham", "Leeds", "Glasgow", "Liverpool",
  "Bristol", "Edinburgh", "Sheffield", "Cardiff", "Nottingham", "Leicester",
  "Newcastle", "Brighton", "Oxford", "Cambridge", "York", "Bath",
  "Southampton", "Plymouth",
];

const postcodes = [
  "SW1A 1AA", "M1 1AE", "B1 1BB", "LS1 1UR", "G1 1XQ", "L1 1JQ",
  "BS1 1HT", "EH1 1YZ", "S1 1WB", "CF10 1EP", "NG1 1GN", "LE1 1WB",
  "NE1 7RU", "BN1 1AL", "OX1 1BX", "CB2 1TN", "YO1 7HH", "BA1 1SU",
  "SO14 7DW", "PL1 1EA",
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randDigits(n: number): string {
  return Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join("");
}

function generateRecord(): CustomerRecord {
  const first = pick(firstNames);
  const last = pick(lastNames);
  const cityIdx = Math.floor(Math.random() * cities.length);
  const houseNum = Math.floor(Math.random() * 200) + 1;

  return {
    name: `${first} ${last}`,
    email: `${first.toLowerCase()}.${last.toLowerCase()}@email.co.uk`,
    phone: `07${randDigits(3)} ${randDigits(3)} ${randDigits(3)}`,
    address: `${houseNum} ${pick(streets)}`,
    city: cities[cityIdx],
    postcode: postcodes[cityIdx],
    orderId: `ORD-${randDigits(4)}-${randDigits(4)}`,
    amount: `£${(Math.floor(Math.random() * 50000) / 100).toFixed(2)}`,
  };
}

// --- Difference injection functions ---

type Mutator = (record: CustomerRecord) => TaskDifference;

const easyMutators: Mutator[] = [
  (r) => {
    const old = r.city;
    r.city = pick(cities.filter((c) => c !== old));
    return { field: "city", description: "Different city" };
  },
  (r) => {
    const parts = r.name.split(" ");
    parts[0] = pick(firstNames.filter((n) => n !== parts[0]));
    r.name = parts.join(" ");
    return { field: "name", description: "Different first name" };
  },
  (r) => {
    r.amount = `£${(Math.floor(Math.random() * 50000) / 100).toFixed(2)}`;
    return { field: "amount", description: "Different amount" };
  },
  (r) => {
    r.orderId = `ORD-${randDigits(4)}-${randDigits(4)}`;
    return { field: "orderId", description: "Different order ID" };
  },
];

const subtleMutators: Mutator[] = [
  (r) => {
    // Transpose two adjacent digits in phone
    const digits = r.phone.replace(/\s/g, "").split("");
    const i = 2 + Math.floor(Math.random() * (digits.length - 3));
    [digits[i], digits[i + 1]] = [digits[i + 1], digits[i]];
    r.phone = `${digits.slice(0, 5).join("")} ${digits.slice(5, 8).join("")} ${digits.slice(8).join("")}`;
    return { field: "phone", description: "Transposed digits in phone" };
  },
  (r) => {
    // Change one letter in email
    const idx = Math.floor(Math.random() * (r.email.indexOf("@") - 1)) + 1;
    const chars = r.email.split("");
    chars[idx] = chars[idx] === "a" ? "e" : "a";
    r.email = chars.join("");
    return { field: "email", description: "Typo in email" };
  },
  (r) => {
    // Change house number by 1
    const match = r.address.match(/^(\d+)/);
    if (match) {
      const num = parseInt(match[1]);
      r.address = r.address.replace(/^\d+/, String(num + 1));
    }
    return { field: "address", description: "House number off by one" };
  },
  (r) => {
    // Change one character in postcode
    const parts = r.postcode.split("");
    const letterIdx = parts.findIndex((c, i) => i > 0 && /[A-Z]/.test(c));
    if (letterIdx >= 0) {
      parts[letterIdx] = parts[letterIdx] === "A" ? "B" : "A";
      r.postcode = parts.join("");
    }
    return { field: "postcode", description: "One letter different in postcode" };
  },
];

function applyMutations(
  record: CustomerRecord,
  count: number,
  useSubtle: boolean
): TaskDifference[] {
  const diffs: TaskDifference[] = [];
  const usedFields = new Set<string>();
  const pool = useSubtle
    ? [...subtleMutators, ...easyMutators]
    : [...easyMutators];

  let attempts = 0;
  while (diffs.length < count && attempts < 20) {
    const mutator = pick(pool);
    // Clone record fields we might mutate
    const diff = mutator(record);
    if (!usedFields.has(diff.field)) {
      usedFields.add(diff.field);
      diffs.push(diff);
      // After first easy diff, switch to subtle pool
      if (diffs.length === 1 && useSubtle) {
        pool.length = 0;
        pool.push(...subtleMutators.filter((m) => {
          // Test which field each mutator targets by running on a dummy
          return true; // Keep all, field dedup handles conflicts
        }));
      }
    }
    attempts++;
  }
  return diffs;
}

function generateTask(id: string, difficulty: number): Task {
  const recordA = generateRecord();
  // Deep clone for recordB
  const recordB: CustomerRecord = JSON.parse(JSON.stringify(recordA));

  let differences: TaskDifference[];
  switch (difficulty) {
    case 1:
      differences = applyMutations(recordB, 1, false);
      break;
    case 2:
      differences = applyMutations(recordB, 2, true);
      break;
    case 3:
      differences = applyMutations(recordB, 3, true);
      break;
    default:
      differences = applyMutations(recordB, 1, false);
  }

  return { id, difficulty, recordA, recordB, differences };
}

/**
 * Generate the full task pool.
 * Creates 50 tasks per difficulty level = 150 total.
 * The experiment will select 50 from this pool per participant.
 */
export function generateTaskPool(): Task[] {
  const tasks: Task[] = [];
  for (let d = 1; d <= 3; d++) {
    for (let i = 0; i < 50; i++) {
      tasks.push(generateTask(`task-d${d}-${String(i).padStart(3, "0")}`, d));
    }
  }
  return tasks;
}

/**
 * Select and order 50 tasks for a participant based on their condition.
 *
 * - CONTROL / GENERIC_GAME: random selection, random order
 * - SMART_ORDER / PERSONALIZED: ordered by difficulty curve
 */
export function selectTasksForParticipant(
  pool: Task[],
  difficultyCurve?: number[]
): Task[] {
  if (difficultyCurve && difficultyCurve.length === 50) {
    // Pick tasks matching the difficulty curve
    const byDifficulty = new Map<number, Task[]>();
    for (const t of pool) {
      const arr = byDifficulty.get(t.difficulty) || [];
      arr.push(t);
      byDifficulty.set(t.difficulty, arr);
    }
    // Shuffle each difficulty pool
    for (const [, arr] of byDifficulty) {
      arr.sort(() => Math.random() - 0.5);
    }

    const counters = new Map<number, number>([
      [1, 0], [2, 0], [3, 0],
    ]);

    return difficultyCurve.map((d) => {
      const arr = byDifficulty.get(d) || byDifficulty.get(1)!;
      const idx = counters.get(d) || 0;
      counters.set(d, idx + 1);
      return arr[idx % arr.length];
    });
  }

  // Random selection: ~17 easy, ~17 medium, ~16 hard
  const selected: Task[] = [];
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  const perDifficulty = [17, 17, 16];

  for (let d = 1; d <= 3; d++) {
    const ofD = shuffled.filter((t) => t.difficulty === d);
    selected.push(...ofD.slice(0, perDifficulty[d - 1]));
  }

  // Shuffle final order
  return selected.sort(() => Math.random() - 0.5);
}

/**
 * Default difficulty curves for different rhythm preferences.
 */
export const DIFFICULTY_CURVES = {
  // Gradual ramp with peak at 70% then cooldown
  wave: [
    1,1,1,1,1, 1,1,2,1,1,   // warm-up (1-10)
    2,1,2,2,1, 2,2,2,2,2,   // build-up (11-20)
    2,2,3,2,3, 2,3,3,2,3,   // escalation (21-30)
    3,3,3,3,3, 3,3,2,3,2,   // peak (31-40)
    2,2,2,1,2, 1,1,2,1,1,   // cooldown (41-50)
  ],
  // Evenly distributed difficulty
  steady: [
    2,1,2,3,1, 2,1,3,2,1,
    2,3,1,2,2, 1,3,2,1,2,
    3,1,2,2,3, 1,2,1,3,2,
    2,1,3,2,1, 2,3,1,2,2,
    1,3,2,1,2, 3,1,2,2,1,
  ],
} as const;
