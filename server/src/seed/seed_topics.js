import pool from '../config/db.js';

const initialTopics = [
  {
    name: 'Arrays',
    category: 'Data Structures',
    description: 'Contiguous memory allocation, two pointers, prefix sums, and sliding window.'
  },
  {
    name: 'Strings',
    category: 'Data Structures',
    description: 'String manipulation, pattern matching, palindromes, and anagrams.'
  },
  {
    name: 'Searching',
    category: 'Algorithms',
    description: 'Binary search, rotated sorted array searches, and search spaces.'
  },
  {
    name: 'Sorting',
    category: 'Algorithms',
    description: 'Merge sort, quick sort, cyclic sort, heap sort, and comparator logic.'
  },
  {
    name: 'Hashing',
    category: 'Data Structures',
    description: 'Hash tables, frequency maps, collision handling, and prefix sum lookups.'
  },
  {
    name: 'Linked Lists',
    category: 'Data Structures',
    description: 'Singly, doubly, and circular lists, reversal, and fast-slow pointers.'
  },
  {
    name: 'Stack',
    category: 'Data Structures',
    description: 'LIFO structure, monotonic stack, parentheses matching, and expression evaluation.'
  },
  {
    name: 'Queue',
    category: 'Data Structures',
    description: 'FIFO structure, circular queues, deques, and BFS queue tracking.'
  },
  {
    name: 'Trees',
    category: 'Data Structures',
    description: 'Binary trees, BST, BFS/DFS tree traversals, diameter, and LCA.'
  },
  {
    name: 'Graphs',
    category: 'Data Structures',
    description: 'Adjacency lists, BFS, DFS, Dijkstra, topological sort, and DSU.'
  },
  {
    name: 'Dynamic Programming',
    category: 'Algorithms',
    description: 'Optimal substructure, overlapping subproblems, 1D/2D DP, and knapsack.'
  },
  {
    name: 'Java Fundamentals',
    category: 'Language Fundamentals',
    description: 'JVM internals, Collections framework, multithreading, and OOP in Java.'
  },
  {
    name: 'Python Fundamentals',
    category: 'Language Fundamentals',
    description: 'Data types, comprehensions, decorators, generators, and Python standard libraries.'
  },
  {
    name: 'Aptitude',
    category: 'Aptitude & Reasoning',
    description: 'Quantitative aptitude, logical reasoning, percentages, time & work, probability.'
  },
  {
    name: 'DBMS',
    category: 'Core Computer Science',
    description: 'Relational algebra, SQL joins, ACID properties, normalization, indexing, and B-Trees.'
  },
  {
    name: 'OOP',
    category: 'Core Computer Science',
    description: 'Encapsulation, inheritance, polymorphism, abstraction, and SOLID principles.'
  },
  {
    name: 'Operating Systems',
    category: 'Core Computer Science',
    description: 'Processes, threads, CPU scheduling, synchronization, deadlocks, and virtual memory.'
  }
];

async function seedTopics() {
  console.log('🌱 [Seed]: Seeding initial topics into database...');
  const client = await pool.connect();
  try {
    for (const topic of initialTopics) {
      await client.query(
        `INSERT INTO topics (name, category, description)
         VALUES ($1, $2, $3)
         ON CONFLICT (name) DO UPDATE 
         SET category = EXCLUDED.category,
             description = EXCLUDED.description;`,
        [topic.name, topic.category, topic.description]
      );
    }
    console.log(`✅ [Seed]: Successfully seeded ${initialTopics.length} topics!`);
  } catch (error) {
    console.error('❌ [Seed Error]: Seeding topics failed:', error.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

seedTopics();
