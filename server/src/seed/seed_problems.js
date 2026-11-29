import pool from '../config/db.js';

// Curated authentic placement problems across 10 essential categories
const problemsData = [
  // --- ARRAYS (25 Genuine Problems) ---
  { title: "Two Sum", platform: "LeetCode", url: "https://leetcode.com/problems/two-sum/", difficulty: "Easy", topic: "Arrays" },
  { title: "Best Time to Buy and Sell Stock", platform: "LeetCode", url: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/", difficulty: "Easy", topic: "Arrays" },
  { title: "Contains Duplicate", platform: "LeetCode", url: "https://leetcode.com/problems/contains-duplicate/", difficulty: "Easy", topic: "Arrays" },
  { title: "Maximum Subarray (Kadane's)", platform: "LeetCode", url: "https://leetcode.com/problems/maximum-subarray/", difficulty: "Medium", topic: "Arrays" },
  { title: "Product of Array Except Self", platform: "LeetCode", url: "https://leetcode.com/problems/product-of-array-except-self/", difficulty: "Medium", topic: "Arrays" },
  { title: "Find Minimum in Rotated Sorted Array", platform: "LeetCode", url: "https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/", difficulty: "Medium", topic: "Arrays" },
  { title: "Search in Rotated Sorted Array", platform: "LeetCode", url: "https://leetcode.com/problems/search-in-rotated-sorted-array/", difficulty: "Medium", topic: "Arrays" },
  { title: "3Sum", platform: "LeetCode", url: "https://leetcode.com/problems/3sum/", difficulty: "Medium", topic: "Arrays" },
  { title: "Container With Most Water", platform: "LeetCode", url: "https://leetcode.com/problems/container-with-most-water/", difficulty: "Medium", topic: "Arrays" },
  { title: "Merge Intervals", platform: "LeetCode", url: "https://leetcode.com/problems/merge-intervals/", difficulty: "Medium", topic: "Arrays" },
  { title: "Insert Interval", platform: "LeetCode", url: "https://leetcode.com/problems/insert-interval/", difficulty: "Medium", topic: "Arrays" },
  { title: "Sort Colors (Dutch National Flag)", platform: "LeetCode", url: "https://leetcode.com/problems/sort-colors/", difficulty: "Medium", topic: "Arrays" },
  { title: "Trapping Rain Water", platform: "LeetCode", url: "https://leetcode.com/problems/trapping-rain-water/", difficulty: "Hard", topic: "Arrays" },
  { title: "Rotate Image", platform: "LeetCode", url: "https://leetcode.com/problems/rotate-image/", difficulty: "Medium", topic: "Arrays" },
  { title: "Set Matrix Zeroes", platform: "LeetCode", url: "https://leetcode.com/problems/set-matrix-zeroes/", difficulty: "Medium", topic: "Arrays" },
  { title: "Spiral Matrix", platform: "LeetCode", url: "https://leetcode.com/problems/spiral-matrix/", difficulty: "Medium", topic: "Arrays" },
  { title: "Subarray Sum Equals K", platform: "LeetCode", url: "https://leetcode.com/problems/subarray-sum-equals-k/", difficulty: "Medium", topic: "Arrays" },
  { title: "Majority Element", platform: "LeetCode", url: "https://leetcode.com/problems/majority-element/", difficulty: "Easy", topic: "Arrays" },
  { title: "Move Zeroes", platform: "LeetCode", url: "https://leetcode.com/problems/move-zeroes/", difficulty: "Easy", topic: "Arrays" },
  { title: "Merge Sorted Array", platform: "LeetCode", url: "https://leetcode.com/problems/merge-sorted-array/", difficulty: "Easy", topic: "Arrays" },
  { title: "Pascal's Triangle", platform: "LeetCode", url: "https://leetcode.com/problems/pascals-triangle/", difficulty: "Easy", topic: "Arrays" },
  { title: "Next Permutation", platform: "LeetCode", url: "https://leetcode.com/problems/next-permutation/", difficulty: "Medium", topic: "Arrays" },
  { title: "First Missing Positive", platform: "LeetCode", url: "https://leetcode.com/problems/first-missing-positive/", difficulty: "Hard", topic: "Arrays" },
  { title: "Sliding Window Maximum", platform: "LeetCode", url: "https://leetcode.com/problems/sliding-window-maximum/", difficulty: "Hard", topic: "Arrays" },
  { title: "Maximum Product Subarray", platform: "LeetCode", url: "https://leetcode.com/problems/maximum-product-subarray/", difficulty: "Medium", topic: "Arrays" },

  // --- STRINGS (20 Genuine Problems) ---
  { title: "Valid Anagram", platform: "LeetCode", url: "https://leetcode.com/problems/valid-anagram/", difficulty: "Easy", topic: "Strings" },
  { title: "Valid Palindrome", platform: "LeetCode", url: "https://leetcode.com/problems/valid-palindrome/", difficulty: "Easy", topic: "Strings" },
  { title: "Longest Substring Without Repeating Characters", platform: "LeetCode", url: "https://leetcode.com/problems/longest-substring-without-repeating-characters/", difficulty: "Medium", topic: "Strings" },
  { title: "Longest Repeating Character Replacement", platform: "LeetCode", url: "https://leetcode.com/problems/longest-repeating-character-replacement/", difficulty: "Medium", topic: "Strings" },
  { title: "Minimum Window Substring", platform: "LeetCode", url: "https://leetcode.com/problems/minimum-window-substring/", difficulty: "Hard", topic: "Strings" },
  { title: "Group Anagrams", platform: "LeetCode", url: "https://leetcode.com/problems/group-anagrams/", difficulty: "Medium", topic: "Strings" },
  { title: "Valid Parentheses", platform: "LeetCode", url: "https://leetcode.com/problems/valid-parentheses/", difficulty: "Easy", topic: "Strings" },
  { title: "Longest Palindromic Substring", platform: "LeetCode", url: "https://leetcode.com/problems/longest-palindromic-substring/", difficulty: "Medium", topic: "Strings" },
  { title: "Palindromic Substrings", platform: "LeetCode", url: "https://leetcode.com/problems/palindromic-substrings/", difficulty: "Medium", topic: "Strings" },
  { title: "Encode and Decode Strings", platform: "Striver", url: "https://takeuforward.org/data-structure/encode-and-decode-strings/", difficulty: "Medium", topic: "Strings" },
  { title: "String to Integer (atoi)", platform: "LeetCode", url: "https://leetcode.com/problems/string-to-integer-atoi/", difficulty: "Medium", topic: "Strings" },
  { title: "Longest Common Prefix", platform: "LeetCode", url: "https://leetcode.com/problems/longest-common-prefix/", difficulty: "Easy", topic: "Strings" },
  { title: "Implement strStr() (Find the Index of the First Occurrence)", platform: "LeetCode", url: "https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/", difficulty: "Easy", topic: "Strings" },
  { title: "Reverse String", platform: "LeetCode", url: "https://leetcode.com/problems/reverse-string/", difficulty: "Easy", topic: "Strings" },
  { title: "Reverse Words in a String", platform: "LeetCode", url: "https://leetcode.com/problems/reverse-words-in-a-string/", difficulty: "Medium", topic: "Strings" },
  { title: "Count and Say", platform: "LeetCode", url: "https://leetcode.com/problems/count-and-say/", difficulty: "Medium", topic: "Strings" },
  { title: "Compare Version Numbers", platform: "LeetCode", url: "https://leetcode.com/problems/compare-version-numbers/", difficulty: "Medium", topic: "Strings" },
  { title: "Ransom Note", platform: "LeetCode", url: "https://leetcode.com/problems/ransom-note/", difficulty: "Easy", topic: "Strings" },
  { title: "Is Subsequence", platform: "LeetCode", url: "https://leetcode.com/problems/is-subsequence/", difficulty: "Easy", topic: "Strings" },
  { title: "Word Pattern", platform: "LeetCode", url: "https://leetcode.com/problems/word-pattern/", difficulty: "Easy", topic: "Strings" },

  // --- SEARCHING & SORTING (15 Genuine Problems) ---
  { title: "Binary Search", platform: "LeetCode", url: "https://leetcode.com/problems/binary-search/", difficulty: "Easy", topic: "Searching" },
  { title: "Search Insert Position", platform: "LeetCode", url: "https://leetcode.com/problems/search-insert-position/", difficulty: "Easy", topic: "Searching" },
  { title: "Find First and Last Position of Element in Sorted Array", platform: "LeetCode", url: "https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/", difficulty: "Medium", topic: "Searching" },
  { title: "Search a 2D Matrix", platform: "LeetCode", url: "https://leetcode.com/problems/search-a-2d-matrix/", difficulty: "Medium", topic: "Searching" },
  { title: "Search a 2D Matrix II", platform: "LeetCode", url: "https://leetcode.com/problems/search-a-2d-matrix-ii/", difficulty: "Medium", topic: "Searching" },
  { title: "Koko Eating Bananas", platform: "LeetCode", url: "https://leetcode.com/problems/koko-eating-bananas/", difficulty: "Medium", topic: "Searching" },
  { title: "Find Peak Element", platform: "LeetCode", url: "https://leetcode.com/problems/find-peak-element/", difficulty: "Medium", topic: "Searching" },
  { title: "Median of Two Sorted Arrays", platform: "LeetCode", url: "https://leetcode.com/problems/median-of-two-sorted-arrays/", difficulty: "Hard", topic: "Searching" },
  { title: "Capacity To Ship Packages Within D Days", platform: "LeetCode", url: "https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/", difficulty: "Medium", topic: "Searching" },
  { title: "Merge Sort Implementation", platform: "Striver", url: "https://takeuforward.org/data-structure/merge-sort-algorithm/", difficulty: "Medium", topic: "Sorting" },
  { title: "Quick Sort Implementation", platform: "Striver", url: "https://takeuforward.org/data-structure/quick-sort-algorithm/", difficulty: "Medium", topic: "Sorting" },
  { title: "Kth Largest Element in an Array", platform: "LeetCode", url: "https://leetcode.com/problems/kth-largest-element-in-an-array/", difficulty: "Medium", topic: "Sorting" },
  { title: "Top K Frequent Elements", platform: "LeetCode", url: "https://leetcode.com/problems/top-k-frequent-elements/", difficulty: "Medium", topic: "Sorting" },
  { title: "Sort an Array", platform: "LeetCode", url: "https://leetcode.com/problems/sort-an-array/", difficulty: "Medium", topic: "Sorting" },
  { title: "Find the Duplicate Number", platform: "LeetCode", url: "https://leetcode.com/problems/find-the-duplicate-number/", difficulty: "Medium", topic: "Searching" },

  // --- HASHING (15 Genuine Problems) ---
  { title: "Intersection of Two Arrays II", platform: "LeetCode", url: "https://leetcode.com/problems/intersection-of-two-arrays-ii/", difficulty: "Easy", topic: "Hashing" },
  { title: "Happy Number", platform: "LeetCode", url: "https://leetcode.com/problems/happy-number/", difficulty: "Easy", topic: "Hashing" },
  { title: "Isomorphic Strings", platform: "LeetCode", url: "https://leetcode.com/problems/isomorphic-strings/", difficulty: "Easy", topic: "Hashing" },
  { title: "Longest Consecutive Sequence", platform: "LeetCode", url: "https://leetcode.com/problems/longest-consecutive-sequence/", difficulty: "Medium", topic: "Hashing" },
  { title: "Design HashMap", platform: "LeetCode", url: "https://leetcode.com/problems/design-hashmap/", difficulty: "Easy", topic: "Hashing" },
  { title: "Design HashSet", platform: "LeetCode", url: "https://leetcode.com/problems/design-hashset/", difficulty: "Easy", topic: "Hashing" },
  { title: "4Sum", platform: "LeetCode", url: "https://leetcode.com/problems/4sum/", difficulty: "Medium", topic: "Hashing" },
  { title: "First Unique Character in a String", platform: "LeetCode", url: "https://leetcode.com/problems/first-unique-character-in-a-string/", difficulty: "Easy", topic: "Hashing" },
  { title: "Find All Anagrams in a String", platform: "LeetCode", url: "https://leetcode.com/problems/find-all-anagrams-in-a-string/", difficulty: "Medium", topic: "Hashing" },
  { title: "Contiguous Array", platform: "LeetCode", url: "https://leetcode.com/problems/contiguous-array/", difficulty: "Medium", topic: "Hashing" },
  { title: "LRU Cache", platform: "LeetCode", url: "https://leetcode.com/problems/lru-cache/", difficulty: "Medium", topic: "Hashing" },
  { title: "LFU Cache", platform: "LeetCode", url: "https://leetcode.com/problems/lfu-cache/", difficulty: "Hard", topic: "Hashing" },
  { title: "Insert Delete GetRandom O(1)", platform: "LeetCode", url: "https://leetcode.com/problems/insert-delete-getrandom-o1/", difficulty: "Medium", topic: "Hashing" },
  { title: "Subarray Sums Divisible by K", platform: "LeetCode", url: "https://leetcode.com/problems/subarray-sums-divisible-by-k/", difficulty: "Medium", topic: "Hashing" },
  { title: "Continuous Subarray Sum", platform: "LeetCode", url: "https://leetcode.com/problems/continuous-subarray-sum/", difficulty: "Medium", topic: "Hashing" },

  // --- STACK & QUEUE (15 Genuine Problems) ---
  { title: "Min Stack", platform: "LeetCode", url: "https://leetcode.com/problems/min-stack/", difficulty: "Medium", topic: "Stack" },
  { title: "Evaluate Reverse Polish Notation", platform: "LeetCode", url: "https://leetcode.com/problems/evaluate-reverse-polish-notation/", difficulty: "Medium", topic: "Stack" },
  { title: "Daily Temperatures", platform: "LeetCode", url: "https://leetcode.com/problems/daily-temperatures/", difficulty: "Medium", topic: "Stack" },
  { title: "Next Greater Element I", platform: "LeetCode", url: "https://leetcode.com/problems/next-greater-element-i/", difficulty: "Easy", topic: "Stack" },
  { title: "Next Greater Element II", platform: "LeetCode", url: "https://leetcode.com/problems/next-greater-element-ii/", difficulty: "Medium", topic: "Stack" },
  { title: "Largest Rectangle in Histogram", platform: "LeetCode", url: "https://leetcode.com/problems/largest-rectangle-in-histogram/", difficulty: "Hard", topic: "Stack" },
  { title: "Maximal Rectangle", platform: "LeetCode", url: "https://leetcode.com/problems/maximal-rectangle/", difficulty: "Hard", topic: "Stack" },
  { title: "Asteroid Collision", platform: "LeetCode", url: "https://leetcode.com/problems/asteroid-collision/", difficulty: "Medium", topic: "Stack" },
  { title: "Implement Queue using Stacks", platform: "LeetCode", url: "https://leetcode.com/problems/implement-queue-using-stacks/", difficulty: "Easy", topic: "Queue" },
  { title: "Implement Stack using Queues", platform: "LeetCode", url: "https://leetcode.com/problems/implement-stack-using-queues/", difficulty: "Easy", topic: "Queue" },
  { title: "Design Circular Queue", platform: "LeetCode", url: "https://leetcode.com/problems/design-circular-queue/", difficulty: "Medium", topic: "Queue" },
  { title: "Remove All Adjacent Duplicates In String", platform: "LeetCode", url: "https://leetcode.com/problems/remove-all-adjacent-duplicates-in-string/", difficulty: "Easy", topic: "Stack" },
  { title: "Decode String", platform: "LeetCode", url: "https://leetcode.com/problems/decode-string/", difficulty: "Medium", topic: "Stack" },
  { title: "Simplify Path", platform: "LeetCode", url: "https://leetcode.com/problems/simplify-path/", difficulty: "Medium", topic: "Stack" },
  { title: "Online Stock Span", platform: "LeetCode", url: "https://leetcode.com/problems/online-stock-span/", difficulty: "Medium", topic: "Stack" },

  // --- LINKED LISTS (15 Genuine Problems) ---
  { title: "Reverse Linked List", platform: "LeetCode", url: "https://leetcode.com/problems/reverse-linked-list/", difficulty: "Easy", topic: "Linked Lists" },
  { title: "Merge Two Sorted Lists", platform: "LeetCode", url: "https://leetcode.com/problems/merge-two-sorted-lists/", difficulty: "Easy", topic: "Linked Lists" },
  { title: "Linked List Cycle", platform: "LeetCode", url: "https://leetcode.com/problems/linked-list-cycle/", difficulty: "Easy", topic: "Linked Lists" },
  { title: "Linked List Cycle II", platform: "LeetCode", url: "https://leetcode.com/problems/linked-list-cycle-ii/", difficulty: "Medium", topic: "Linked Lists" },
  { title: "Reorder List", platform: "LeetCode", url: "https://leetcode.com/problems/reorder-list/", difficulty: "Medium", topic: "Linked Lists" },
  { title: "Remove Nth Node From End of List", platform: "LeetCode", url: "https://leetcode.com/problems/remove-nth-node-from-end-of-list/", difficulty: "Medium", topic: "Linked Lists" },
  { title: "Copy List with Random Pointer", platform: "LeetCode", url: "https://leetcode.com/problems/copy-list-with-random-pointer/", difficulty: "Medium", topic: "Linked Lists" },
  { title: "Add Two Numbers", platform: "LeetCode", url: "https://leetcode.com/problems/add-two-numbers/", difficulty: "Medium", topic: "Linked Lists" },
  { title: "Merge k Sorted Lists", platform: "LeetCode", url: "https://leetcode.com/problems/merge-k-sorted-lists/", difficulty: "Hard", topic: "Linked Lists" },
  { title: "Reverse Nodes in k-Group", platform: "LeetCode", url: "https://leetcode.com/problems/reverse-nodes-in-k-group/", difficulty: "Hard", topic: "Linked Lists" },
  { title: "Palindrome Linked List", platform: "LeetCode", url: "https://leetcode.com/problems/palindrome-linked-list/", difficulty: "Easy", topic: "Linked Lists" },
  { title: "Intersection of Two Linked Lists", platform: "LeetCode", url: "https://leetcode.com/problems/intersection-of-two-linked-lists/", difficulty: "Easy", topic: "Linked Lists" },
  { title: "Odd Even Linked List", platform: "LeetCode", url: "https://leetcode.com/problems/odd-even-linked-list/", difficulty: "Medium", topic: "Linked Lists" },
  { title: "Sort List", platform: "LeetCode", url: "https://leetcode.com/problems/sort-list/", difficulty: "Medium", topic: "Linked Lists" },
  { title: "Middle of the Linked List", platform: "LeetCode", url: "https://leetcode.com/problems/middle-of-the-linked-list/", difficulty: "Easy", topic: "Linked Lists" },

  // --- TREES & GRAPHS (20 Genuine Problems) ---
  { title: "Maximum Depth of Binary Tree", platform: "LeetCode", url: "https://leetcode.com/problems/maximum-depth-of-binary-tree/", difficulty: "Easy", topic: "Trees" },
  { title: "Invert Binary Tree", platform: "LeetCode", url: "https://leetcode.com/problems/invert-binary-tree/", difficulty: "Easy", topic: "Trees" },
  { title: "Same Tree", platform: "LeetCode", url: "https://leetcode.com/problems/same-tree/", difficulty: "Easy", topic: "Trees" },
  { title: "Subtree of Another Tree", platform: "LeetCode", url: "https://leetcode.com/problems/subtree-of-another-tree/", difficulty: "Easy", topic: "Trees" },
  { title: "Lowest Common Ancestor of a BST", platform: "LeetCode", url: "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/", difficulty: "Medium", topic: "Trees" },
  { title: "Lowest Common Ancestor of a Binary Tree", platform: "LeetCode", url: "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/", difficulty: "Medium", topic: "Trees" },
  { title: "Binary Tree Level Order Traversal", platform: "LeetCode", url: "https://leetcode.com/problems/binary-tree-level-order-traversal/", difficulty: "Medium", topic: "Trees" },
  { title: "Validate Binary Search Tree", platform: "LeetCode", url: "https://leetcode.com/problems/validate-binary-search-tree/", difficulty: "Medium", topic: "Trees" },
  { title: "Kth Smallest Element in a BST", platform: "LeetCode", url: "https://leetcode.com/problems/kth-smallest-element-in-a-bst/", difficulty: "Medium", topic: "Trees" },
  { title: "Construct Binary Tree from Preorder and Inorder Traversal", platform: "LeetCode", url: "https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/", difficulty: "Medium", topic: "Trees" },
  { title: "Binary Tree Maximum Path Sum", platform: "LeetCode", url: "https://leetcode.com/problems/binary-tree-maximum-path-sum/", difficulty: "Hard", topic: "Trees" },
  { title: "Serialize and Deserialize Binary Tree", platform: "LeetCode", url: "https://leetcode.com/problems/serialize-and-deserialize-binary-tree/", difficulty: "Hard", topic: "Trees" },
  { title: "Diameter of Binary Tree", platform: "LeetCode", url: "https://leetcode.com/problems/diameter-of-binary-tree/", difficulty: "Easy", topic: "Trees" },
  { title: "Number of Islands", platform: "LeetCode", url: "https://leetcode.com/problems/number-of-islands/", difficulty: "Medium", topic: "Graphs" },
  { title: "Clone Graph", platform: "LeetCode", url: "https://leetcode.com/problems/clone-graph/", difficulty: "Medium", topic: "Graphs" },
  { title: "Pacific Atlantic Water Flow", platform: "LeetCode", url: "https://leetcode.com/problems/pacific-atlantic-water-flow/", difficulty: "Medium", topic: "Graphs" },
  { title: "Course Schedule", platform: "LeetCode", url: "https://leetcode.com/problems/course-schedule/", difficulty: "Medium", topic: "Graphs" },
  { title: "Course Schedule II", platform: "LeetCode", url: "https://leetcode.com/problems/course-schedule-ii/", difficulty: "Medium", topic: "Graphs" },
  { title: "Rotting Oranges", platform: "LeetCode", url: "https://leetcode.com/problems/rotting-oranges/", difficulty: "Medium", topic: "Graphs" },
  { title: "Word Ladder", platform: "LeetCode", url: "https://leetcode.com/problems/word-ladder/", difficulty: "Hard", topic: "Graphs" },

  // --- JAVA FUNDAMENTALS (20 Verified Practice & Concept Modules) ---
  { title: "Java OOP: Inheritance and Polymorphism", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/java-inheritance-2/problem", difficulty: "Easy", topic: "Java Fundamentals" },
  { title: "Java Abstract Class and Interfaces", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/java-abstract-class/problem", difficulty: "Easy", topic: "Java Fundamentals" },
  { title: "Java Collections: ArrayList and LinkedList", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/java-arraylist/problem", difficulty: "Easy", topic: "Java Fundamentals" },
  { title: "Java HashMap and Frequency Mapping", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/phone-book/problem", difficulty: "Easy", topic: "Java Fundamentals" },
  { title: "Java Stack: Balanced Brackets Verification", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/java-stack/problem", difficulty: "Medium", topic: "Java Fundamentals" },
  { title: "Java Comparator and Sorting Custom Objects", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/java-comparator/problem", difficulty: "Medium", topic: "Java Fundamentals" },
  { title: "Java PriorityQueue and Min-Heap", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/java-priority-queue/problem", difficulty: "Medium", topic: "Java Fundamentals" },
  { title: "Java Exception Handling (Try-Catch-Finally)", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/java-exception-handling/problem", difficulty: "Easy", topic: "Java Fundamentals" },
  { title: "Java Generics and Type Safety", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/java-generics/problem", difficulty: "Easy", topic: "Java Fundamentals" },
  { title: "Java String Tokens and Regex Parsing", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/java-string-tokens/problem", difficulty: "Easy", topic: "Java Fundamentals" },
  { title: "Java BitSet Data Structure", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/java-bitset/problem", difficulty: "Easy", topic: "Java Fundamentals" },
  { title: "Java 8 Streams and Lambda Operations", platform: "Other", url: "https://dev.java/learn/lambdas/functional-interfaces/", difficulty: "Medium", topic: "Java Fundamentals" },
  { title: "Java Multithreading and Synchronization", platform: "Other", url: "https://docs.oracle.com/javase/tutorial/essential/concurrency/", difficulty: "Medium", topic: "Java Fundamentals" },
  { title: "Java Memory Management and Garbage Collection", platform: "Other", url: "https://www.oracle.com/webfolder/technetwork/tutorials/obe/java/gc01/index.html", difficulty: "Medium", topic: "Java Fundamentals" },
  { title: "Java BigInteger and Large Arithmetic", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/java-biginteger/problem", difficulty: "Easy", topic: "Java Fundamentals" },
  { title: "Java BigDecimal and Currency Precision", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/java-bigdecimal/problem", difficulty: "Medium", topic: "Java Fundamentals" },
  { title: "Java Method Overriding and Super Keyword", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/java-method-overriding/problem", difficulty: "Easy", topic: "Java Fundamentals" },
  { title: "Java Interface Design Pattern Implementation", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/java-interface/problem", difficulty: "Easy", topic: "Java Fundamentals" },
  { title: "Java Singleton Pattern Architecture", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/java-singleton/problem", difficulty: "Easy", topic: "Java Fundamentals" },
  { title: "Java Reflection Attributes and Inspection", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/java-reflection-attributes/problem", difficulty: "Medium", topic: "Java Fundamentals" },

  // --- PYTHON FUNDAMENTALS (15 Verified Practice Modules) ---
  { title: "Python List Comprehensions and Filtering", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/list-comprehensions/problem", difficulty: "Easy", topic: "Python Fundamentals" },
  { title: "Python Find the Runner-Up Score", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/find-second-maximum-number-in-a-list/problem", difficulty: "Easy", topic: "Python Fundamentals" },
  { title: "Python Nested Lists and Sorting by Grades", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/nested-list/problem", difficulty: "Easy", topic: "Python Fundamentals" },
  { title: "Python Finding the Percentage with Dictionaries", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/finding-the-percentage/problem", difficulty: "Easy", topic: "Python Fundamentals" },
  { title: "Python collections.Counter Analysis", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/collections-counter/problem", difficulty: "Easy", topic: "Python Fundamentals" },
  { title: "Python collections.defaultdict Operations", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/defaultdict-tutorial/problem", difficulty: "Easy", topic: "Python Fundamentals" },
  { title: "Python collections.OrderedDict Practice", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/py-collections-ordereddict/problem", difficulty: "Easy", topic: "Python Fundamentals" },
  { title: "Python collections.deque Fast Queue Manipulation", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/py-collections-deque/problem", difficulty: "Easy", topic: "Python Fundamentals" },
  { title: "Python itertools.permutations and Combinations", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/itertools-permutations/problem", difficulty: "Easy", topic: "Python Fundamentals" },
  { title: "Python Any or All Logical Reductions", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/any-or-all/problem", difficulty: "Easy", topic: "Python Fundamentals" },
  { title: "Python Decorators: Name Directory Formatting", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/decorators-2-name-directory/problem", difficulty: "Medium", topic: "Python Fundamentals" },
  { title: "Python Generators and Memory Efficient Iteration", platform: "Other", url: "https://docs.python.org/3/howto/functional.html#generators", difficulty: "Medium", topic: "Python Fundamentals" },
  { title: "Python Regular Expressions and Group Parsing", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/re-group-groups/problem", difficulty: "Easy", topic: "Python Fundamentals" },
  { title: "Python Sorting: ginortS Custom Sort Logic", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/ginorts/problem", difficulty: "Medium", topic: "Python Fundamentals" },
  { title: "Python Lambda and Map Functions", platform: "HackerRank", url: "https://www.hackerrank.com/challenges/map-and-lambda-expression/problem", difficulty: "Easy", topic: "Python Fundamentals" },

  // --- APTITUDE & QUANTITATIVE REASONING (20 Verified Practice Modules) ---
  { title: "Quantitative Aptitude: Time and Work Problems", platform: "Other", url: "https://www.indiabix.com/aptitude/time-and-work/", difficulty: "Easy", topic: "Aptitude" },
  { title: "Quantitative Aptitude: Pipes and Cisterns", platform: "Other", url: "https://www.indiabix.com/aptitude/pipes-and-cistern/", difficulty: "Easy", topic: "Aptitude" },
  { title: "Quantitative Aptitude: Time and Distance", platform: "Other", url: "https://www.indiabix.com/aptitude/time-and-distance/", difficulty: "Medium", topic: "Aptitude" },
  { title: "Quantitative Aptitude: Problems on Trains", platform: "Other", url: "https://www.indiabix.com/aptitude/problems-on-trains/", difficulty: "Easy", topic: "Aptitude" },
  { title: "Quantitative Aptitude: Boats and Streams", platform: "Other", url: "https://www.indiabix.com/aptitude/boats-and-streams/", difficulty: "Medium", topic: "Aptitude" },
  { title: "Quantitative Aptitude: Simple and Compound Interest", platform: "Other", url: "https://www.indiabix.com/aptitude/simple-interest/", difficulty: "Medium", topic: "Aptitude" },
  { title: "Quantitative Aptitude: Profit and Loss", platform: "Other", url: "https://www.indiabix.com/aptitude/profit-and-loss/", difficulty: "Easy", topic: "Aptitude" },
  { title: "Quantitative Aptitude: Percentage Calculations", platform: "Other", url: "https://www.indiabix.com/aptitude/percentage/", difficulty: "Easy", topic: "Aptitude" },
  { title: "Quantitative Aptitude: Ratio and Proportion", platform: "Other", url: "https://www.indiabix.com/aptitude/ratio-and-proportion/", difficulty: "Easy", topic: "Aptitude" },
  { title: "Quantitative Aptitude: Partnership Distributions", platform: "Other", url: "https://www.indiabix.com/aptitude/partnership/", difficulty: "Easy", topic: "Aptitude" },
  { title: "Quantitative Aptitude: Averages and Weighted Mean", platform: "Other", url: "https://www.indiabix.com/aptitude/averages/", difficulty: "Easy", topic: "Aptitude" },
  { title: "Quantitative Aptitude: Problems on Ages", platform: "Other", url: "https://www.indiabix.com/aptitude/problems-on-ages/", difficulty: "Easy", topic: "Aptitude" },
  { title: "Quantitative Aptitude: Permutation and Combination", platform: "Other", url: "https://www.indiabix.com/aptitude/permutation-and-combination/", difficulty: "Medium", topic: "Aptitude" },
  { title: "Quantitative Aptitude: Probability and Events", platform: "Other", url: "https://www.indiabix.com/aptitude/probability/", difficulty: "Medium", topic: "Aptitude" },
  { title: "Quantitative Aptitude: Alligation and Mixture", platform: "Other", url: "https://www.indiabix.com/aptitude/alligation-or-mixture/", difficulty: "Medium", topic: "Aptitude" },
  { title: "Logical Reasoning: Number Series and Patterns", platform: "Other", url: "https://www.indiabix.com/logical-reasoning/number-series/", difficulty: "Easy", topic: "Aptitude" },
  { title: "Logical Reasoning: Blood Relations", platform: "Other", url: "https://www.indiabix.com/logical-reasoning/blood-relation-test/", difficulty: "Easy", topic: "Aptitude" },
  { title: "Logical Reasoning: Seating Arrangements", platform: "Other", url: "https://www.indiabix.com/logical-reasoning/seating-arrangement/", difficulty: "Medium", topic: "Aptitude" },
  { title: "Logical Reasoning: Syllogisms and Deductive Logic", platform: "Other", url: "https://www.indiabix.com/logical-reasoning/syllogism/", difficulty: "Medium", topic: "Aptitude" },
  { title: "Logical Reasoning: Coding-Decoding Analysis", platform: "Other", url: "https://www.indiabix.com/logical-reasoning/coding-and-decoding/", difficulty: "Easy", topic: "Aptitude" }
];

async function seedProblems() {
  console.log(`🌱 [Seed]: Seeding ${problemsData.length} curated placement problems into database...`);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Fetch topics mapping
    const topicsResult = await client.query('SELECT id, name FROM topics');
    const topicMap = {};
    topicsResult.rows.forEach(t => {
      topicMap[t.name.toLowerCase()] = t.id;
    });

    let insertedCount = 0;
    for (const item of problemsData) {
      // Find matching topic id
      let topicId = topicMap[item.topic.toLowerCase()];
      if (!topicId) {
        // Fallback for compound topics
        if (item.topic === 'Trees') topicId = topicMap['trees'];
        if (item.topic === 'Graphs') topicId = topicMap['graphs'];
        if (item.topic === 'Stack') topicId = topicMap['stack'];
        if (item.topic === 'Queue') topicId = topicMap['queue'];
      }

      // Check if problem already exists by title
      const existing = await client.query('SELECT id FROM problems WHERE title = $1', [item.title]);
      let problemId;
      if (existing.rowCount > 0) {
        problemId = existing.rows[0].id;
      } else {
        const insertRes = await client.query(
          `INSERT INTO problems (title, platform, problem_url, difficulty, description)
           VALUES ($1, $2, $3, $4, $5)
           RETURNING id`,
          [
            item.title,
            item.platform,
            item.url,
            item.difficulty,
            `Essential placement problem for ${item.topic}.`
          ]
        );
        problemId = insertRes.rows[0].id;
        insertedCount++;
      }

      // Link topic
      if (topicId && problemId) {
        await client.query(
          `INSERT INTO problem_topics (problem_id, topic_id)
           VALUES ($1, $2)
           ON CONFLICT DO NOTHING`,
          [problemId, topicId]
        );
      }
    }

    await client.query('COMMIT');
    console.log(`✅ [Seed]: Successfully seeded ${insertedCount} new problems (Total Library: ${problemsData.length})!`);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ [Seed Error]: Seeding problems failed:', error.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

seedProblems();
