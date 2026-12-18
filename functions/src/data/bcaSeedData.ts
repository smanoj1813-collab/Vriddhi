// Curriculum-independent lessons. Regenerate bank with data/question-bank/generate_seed.py.
import type { PrepSubject, PrepTopic, UniversalQuestion } from '../prepShared'
import { additionalModules, type Lesson, type Quiz } from './bcaModules'
import bank from './bcaBank.json'

export const BCA_SUBJECTS: PrepSubject[] = []
export const SEEDED_BCA_TOPICS: Record<string, PrepTopic[]> = {}
export const SEEDED_BCA_QUESTIONS: UniversalQuestion[] = []

function subject(code: string, name: string, initial: Lesson[]) {
  const lessons = [...initial, ...additionalModules[code]]
  const subjectId = `bca-${code}`
  BCA_SUBJECTS.push({
    id: subjectId, name, programs: ['bca'], stream: 'computing', track: 'academic',
    degreeLevel: 'undergraduate', status: 'published', order: BCA_SUBJECTS.length + 1,
    icon: 'Code', topicCount: lessons.length, description: lessons.map(l => l.title).join(' · '),
  })
  SEEDED_BCA_TOPICS[subjectId] = lessons.map((lesson, index): PrepTopic => {
    const { key, title, rule, task, solution, pitfall } = lesson
    const id = `${subjectId}-${key}`
    const rows = bank.filter(r => r.subject === name && r.unit === title)
    const viva = rows.filter(r => r.type === 'short_answer')
    const quiz = lesson.quiz ?? rows.filter(r => r.type !== 'short_answer').map((r): Quiz => {
      const binary = r.type === 'true_false'
      const options = binary ? ['True', 'False'] : r.options.split('|')
      const answer = binary ? options.indexOf(r.correctAnswer) : 'ABCD'.indexOf(r.correctAnswer)
      return [r.text, options, answer, r.explanation]
    })
    const featuredQuestionIds = quiz.map(([questionText, options, correctIndex, explanation], i) => {
      const questionId = `q-${id}-${i + 1}`
      SEEDED_BCA_QUESTIONS.push({
        id: questionId, questionText, options, correctIndex, explanation,
        status: 'approved', difficulty: 'core',
        prepTags: { subjectId, topicIds: [id], program: 'bca', stream: 'computing' },
      })
      return questionId
    })
    const details = viva.map((r, i) => ({
      id: `${id}-viva-${i + 1}`, title: r.subtopic,
      briefMd: `**${r.text}**\n\n${r.correctAnswer}`,
    }))
    return {
      id, subjectId, title, moduleName: title, order: index + 1, moduleNumber: index + 1,
      status: 'published', generatedBy: 'curator', contentVersion: 1, tier: 'free', difficulty: 'core',
      featuredQuestionIds, subtopics: details.length ? details.map(d => d.title) : [title],
      ...(details.length ? { subtopicDetails: details } : {}),
      explanationMd: [`# ${title}`, rule, `## Worked example\n\n${task}`, solution,
        `**Common mistake:** ${pitfall}`, ...details.map(d => `### ${d.title}\n\n${d.briefMd}`)].join('\n\n'),
      formulas: [{ id: `${id}-rule`, label: title, formula: rule, exampleQ: task, exampleA: solution }],
      tricks: [{ id: `${id}-check`, title: 'Check your reasoning', trick: pitfall, whenToUse: task }],
      howToSolve: [{ id: `${id}-solve`, step: task, detail: solution, questionType: 'Worked example' }],
    }
  })
}

subject('c', 'Programming in C', [
  { key: 'expressions', title: 'C Fundamentals and Expressions',
    rule: 'Integer division truncates toward zero. Convert an operand before division to retain a fractional part.',
    task: 'Find the average of 7 and 4. Why use 2.0?',
    solution: '```c\n#include <stdio.h>\nint main(void) {\n    printf("%.1f\\n", (7 + 4) / 2.0);\n    return 0;\n}\n```\n\nOutput: 5.5. The double operand converts 11 to 11.0 before division.',
    pitfall: 'Assigning 11 / 2 to a double stores 5.0. The fraction was already lost.' },
  { key: 'arrays', title: 'Control Flow and Arrays', rule: 'An array of length n has indices 0 through n − 1. A running total starts at zero.',
    task: 'Trace the loop and record the total after each iteration.',
    solution: '```c\nint a[] = {3, 5, 2}, sum = 0;\nfor (int i = 0; i < 3; ++i) sum += a[i];\n```\n\nAt i = 0, 1 and 2 the totals are 3 → 8 → 10. The condition fails at 3.',
    pitfall: 'Using i <= 3 reads past the array. C does not guarantee a diagnostic.' },
  { key: 'pointers', title: 'Functions and Pointers', rule: 'C passes arguments by value. A copied pointer can still identify an object in the caller.',
    task: 'How can a void function update a caller’s integer?',
    solution: '```c\nvoid increment(int *p) { ++(*p); }\nint main(void) {\n    int n = 4;\n    increment(&n);\n    return n == 5 ? 0 : 1;\n}\n```\n\nThe address of n is copied into p. Dereferencing p changes n from 4 to 5, so main returns 0.',
    pitfall: 'Incrementing p itself advances the pointer rather than the stored number.' },
  { key: 'files', title: 'Structures and File Handling', rule: 'Open a stream, test the result, process successful reads and close the stream.',
    task: 'Read a student name and score from a text file containing Asha 87.',
    solution: '```c\n#include <stdio.h>\nint main(void) {\n    struct Student { char name[20]; int score; } s;\n    FILE *f = fopen("marks.txt", "r");\n    if (!f) return 1;\n    if (fscanf(f, "%19s%d", s.name, &s.score) == 2)\n        printf("%s: %d\\n", s.name, s.score);\n    fclose(f);\n    return 0;\n}\n```\n\nOutput: Asha: 87. Two successful conversions are required before printing.',
    pitfall: 'Reserve space for the terminating null character. A 20-byte array can hold at most 19 bytes of name text.' },
])

subject('ds', 'Data Structures', [
  { key: 'search', title: 'Algorithm Analysis and Arrays', rule: 'Binary search halves a sorted search interval on each comparison. Worst-case time grows as O(log n).',
    task: 'Find 14 in [2, 5, 9, 14, 20] using zero-based indices.', solution: 'Start at indices 0–4. Index 2 holds 9, so discard indices 0–2. The lower midpoint of 3–4 is 3. Its value is 14: two comparisons.', pitfall: 'An unsorted array invalidates the decision to discard half the elements.' },
  { key: 'linear', title: 'Linked Lists Stacks and Queues', rule: 'A stack removes the newest item. A FIFO queue removes the oldest. Linked nodes store a value and a link to the next node.',
    task: 'Insert A, B, C in order. Remove once from each structure.', solution: 'Stack: top → C → B → A. Pop C and move top to B. Queue: front → A → B → C ← rear. Remove A and move front to B. Each removal changes one head link in this example.', pitfall: 'When the last queue node is removed, clear the rear pointer too.' },
  { key: 'graphs', title: 'Trees and Graphs', rule: 'Breadth-first search uses a queue and explores vertices by distance in an unweighted graph.',
    task: 'Trace BFS from A with edges A–B, A–C, B–D and C–D. Visit neighbours alphabetically.', solution: 'Mark A. After processing A the queue is [B,C]. B adds D, giving [C,D]. C sees D already marked. Visit order: A, B, C, D. A shortest path to D is A → B → D.', pitfall: 'Mark vertices when enqueuing, not after processing, to avoid duplicate queue entries.' },
  { key: 'hash', title: 'Sorting and Hashing', rule: 'Sorting orders keys. Hashing maps each key to a bucket and must handle collisions.',
    task: 'Insert 12, 7 and 14 using h(k) = k mod 5 and separate chaining.', solution: '12 and 7 both leave remainder 2. Store both in bucket 2. Key 14 goes to bucket 4. Searching for 7 requires inspecting bucket 2, not sorting all keys.', pitfall: 'A matching hash is not proof of equal keys. Compare the keys in the bucket.' },
])

subject('dbms', 'Database Management Systems', [
  { key: 'keys', title: 'Relational Model and Keys', rule: 'A primary key uniquely identifies a row. A foreign key references a candidate key in a related table.',
    task: 'Model students enrolling in several courses. Each student may enrol once per course.', solution: 'Student(id, name) → Enrolment(student_id, course_id) ← Course(id, title). The pair of IDs is the enrolment primary key. Each component also references its parent table. (2,7) and (2,8) are valid together.', pitfall: 'Making student_id alone unique would restrict each student to one course.' },
  { key: 'sql', title: 'SQL Fundamentals', rule: 'LEFT JOIN preserves unmatched left rows. COUNT(expression) skips NULL values.',
    task: 'List course IDs and enrolment totals, including empty courses.', solution: '```sql\nSELECT c.id, COUNT(e.student_id) AS total\nFROM Course c LEFT JOIN Enrolment e ON c.id = e.course_id\nGROUP BY c.id ORDER BY c.id;\n```\n\nFor courses 7 and 8 with enrolments (2,7) and (5,7), the rows are (7,2) and (8,0).', pitfall: 'COUNT(*) would count the unmatched row for course 8 and report one.' },
  { key: 'transactions', title: 'Normalization and Transactions', rule: 'Normalisation reduces repeated facts. Transactions group changes so all succeed together or none take effect.',
    task: 'An order records customer ID and customer phone. The phone depends only on customer ID. How can an update anomaly be avoided?', solution: 'Move phone to Customer(id, phone) and reference Customer from Orders. One phone update now changes one row. When creating a customer and first order together, use a transaction and roll back both inserts if either fails.', pitfall: 'Keep deliberately historical facts such as the agreed sale price on the order rather than reading today’s price.' },
  { key: 'index', title: 'Indexing and Database Design', rule: 'An ordered composite index groups entries by the leading column, then by subsequent columns within each group.',
    task: 'Support queries for one customer’s orders within a date range.', solution: '```sql\nCREATE INDEX orders_customer_date\nON Orders(customer_id, order_date);\n```\n\nThe database can locate the customer’s entries and scan the requested interval. Compare query plans before and after indexing.', pitfall: 'An index costs storage and write time. A date-only query may not benefit from this column order.' },
])

subject('java', 'Object-Oriented Programming with Java', [
  { key: 'objects', title: 'Java Basics and Objects', rule: 'A class defines fields and behaviour. Each object has its own instance fields, while references may point to the same object.',
    task: 'Trace two references to one counter.', solution: '```java\nclass Counter {\n  int n;\n  public static void main(String[] args) {\n    Counter a = new Counter();\n    Counter b = a;\n    b.n++;\n    System.out.println(a.n);\n  }\n}\n```\n\nOutput: 1. Both references point to the same counter, whose field started at zero.', pitfall: 'Assigning a reference does not copy the object.' },
  { key: 'dispatch', title: 'Inheritance and Polymorphism', rule: 'For overridden instance methods, the runtime object determines the implementation.',
    task: 'Predict the result when a base reference holds a subclass instance.', solution: '```java\nclass Animal { String sound() { return "?"; } }\nclass Dog extends Animal {\n  @Override String sound() { return "Woof"; }\n}\n```\n\nInside main, `Animal a = new Dog();` followed by `System.out.println(a.sound());` prints Woof. The declared type exposes sound and the runtime type supplies its body.', pitfall: 'Overloading chooses a signature at compile time. It is not the same as overriding.' },
  { key: 'collections', title: 'Exceptions Collections I O', rule: 'A set keeps distinct elements. A try-with-resources block closes its reader even when reading fails.',
    task: 'Count distinct lines in a file containing A, B and A on separate lines.', solution: '```java\nSet<String> seen = new HashSet<>();\ntry (BufferedReader in = Files.newBufferedReader(path)) {\n  String line;\n  while ((line = in.readLine()) != null) seen.add(line);\n}\nSystem.out.println(seen.size());\n```\n\nWith a valid Path and IOException handled by the caller, the output is 2. Adding A again does not change the set.', pitfall: 'HashSet does not guarantee iteration order. Use LinkedHashSet when insertion order matters.' },
  { key: 'jdbc', title: 'Multithreading and JDBC', rule: 'A thread runs a task independently. A JDBC query returns a cursor positioned before its first row.',
    task: 'A worker receives its own JDBC connection con. Read the name for student ID 7.', solution: '```java\nString sql = "SELECT name FROM Student WHERE id = ?";\ntry (PreparedStatement s = con.prepareStatement(sql)) {\n  s.setInt(1, 7);\n  try (ResultSet rs = s.executeQuery()) {\n    if (rs.next()) System.out.println(rs.getString(1));\n  }\n}\n```\n\nIf row 7 contains Asha, the worker prints Asha. An empty result prints nothing. The caller must handle SQLException.', pitfall: 'Avoid sharing a mutable cursor across worker threads. Each call to next changes its position.' },
])

// Introductory lessons outside the four subjects in the curated question bank.
subject('python', 'Python Programming', [{
  key: 'lists', title: 'Filtering and transforming lists',
  rule: 'A list comprehension visits each item, applies an optional condition and evaluates the expression for each retained item.',
  task: 'Keep even numbers and square them without altering the input.',
  solution: '```python\nvalues = [3, 2, 4, 1]\nsquares = [n**2 for n in values if n % 2 == 0]\nprint(squares)\n```\n\nOutput: [4, 16]. Only 2 and 4 have remainder zero. Their order is preserved. The original list still contains four entries.',
  pitfall: 'Use ** for powers. The ^ operator performs bitwise XOR on integers.',
  quiz: [
    ['What does [x + 1 for x in [1, 3] if x > 1] produce?', ['[2, 4]', '[4]', '[3]', '[]'], 1, 'Only 3 passes the filter. Adding one gives 4.'],
    ['Which expression creates a new list in reverse order without modifying list a?', ['a.reverse()', 'a.sort()', 'a[::-1]', 'a[1:]'], 2, 'A slice with a step of −1 walks backwards and returns a new list.'],
  ],
}])
subject('os', 'Operating Systems', [{
  key: 'scheduling', title: 'CPU scheduling and waiting time',
  rule: 'Turnaround = completion − arrival. For a single CPU burst with no I/O, waiting = turnaround − burst.',
  task: 'P1 and P2 arrive at time 0 with bursts of 6 and 2 ms. Compare P1-first with shortest-job-first, ignoring overhead.',
  solution: 'P1-first: 0 → P1 → 6 → P2 → 8. Waiting times are 0 and 6 ms; mean 3 ms. Shortest first: 0 → P2 → 2 → P1 → 8. Waiting times are 0 and 2 ms; mean 1 ms. The CPU performs the same 8 ms of work in both cases.',
  pitfall: 'Arrival time is not necessarily zero. Never schedule a process before it arrives.',
  quiz: [
    ['A process arrives at 3 ms and finishes at 11 ms. Find turnaround.', ['3 ms', '11 ms', '14 ms', '8 ms'], 3, 'Subtract arrival from completion: 11 − 3 = 8 ms.'],
    ['Which scheduler rotates ready processes using a time quantum?', ['Round robin', 'FCFS', 'Non-preemptive SJF', 'FIFO batch processing'], 0, 'At quantum expiry an unfinished runnable process returns to the ready queue.'],
  ],
}])
subject('networks', 'Computer Networks', [{
  key: 'delay', title: 'Transmission and propagation delay',
  rule: 'Transmission delay = packet bits ÷ link rate. Propagation delay = link distance ÷ signal speed.',
  task: 'Send 1,500 bytes over a 10 Mbps link spanning 200 km. Signal speed is 200,000 km/s. Ignore other delays.',
  solution: 'Convert 1,500 bytes to 12,000 bits. Transmission takes 12,000 ÷ 10,000,000 s = 1.2 ms. Propagation takes 200 ÷ 200,000 s = 1 ms. The last bit arrives after 2.2 ms.',
  pitfall: 'A faster bit rate reduces transmission time but does not change the distance a signal must travel.',
  quiz: [
    ['How many bits are in 500 bytes?', ['500', '4,000', '8,000', '62.5'], 1, 'Multiply bytes by eight.'],
    ['Doubling distance at fixed signal speed changes propagation delay by what factor?', ['0.5', '1', '2', '4'], 2, 'Distance is the numerator in distance divided by speed.'],
  ],
}])
subject('web', 'Web Technologies', [{
  key: 'dom', title: 'HTML events and DOM updates',
  rule: 'HTML defines the document, CSS controls presentation and JavaScript can update DOM nodes in response to events.',
  task: 'Make a button display a confirmation without navigating away.',
  solution: '```html\n<button type="button" id="save">Save</button>\n<p id="status" role="status"></p>\n<script>\n  const button = document.querySelector("#save");\n  button.addEventListener("click", () => {\n    document.querySelector("#status").textContent = "Ready";\n  });\n</script>\n```\n\nAfter a click the paragraph reads Ready. This local update alone does not persist data.',
  pitfall: 'Register the handler after the elements exist. Calling the handler while registering it would run it immediately.',
  quiz: [
    ['Which selector targets the element with id result?', ['.result', 'result', '#result', '*'], 2, 'The hash prefix selects by ID.'],
    ['Which property inserts a string as plain text?', ['textContent', 'innerHTML', 'outerHTML', 'className'], 0, 'textContent treats markup characters as text rather than parsing HTML.'],
  ],
}])
subject('se', 'Software Engineering', [{
  key: 'testing', title: 'Boundary value testing',
  rule: 'Partition inputs by expected behaviour and test values on both sides of each boundary.',
  task: 'Design tests for an integer mark accepted from 0 through 100 inclusive.',
  solution: 'Use −1 (reject), 0 (accept), 1 (accept), 99 (accept), 100 (accept) and 101 (reject). Add 50 as an ordinary valid case. A mistaken condition mark < 100 fails exactly at the upper boundary.',
  pitfall: 'Record expected results before running the implementation. Otherwise the observed behaviour can be mistaken for the requirement.',
  quiz: [
    ['Which test distinguishes age >= 18 from age > 18?', ['17', '18', '19', '21'], 1, 'Only equality changes the truth value.'],
    ['What is a regression test intended to detect?', ['Project cost', 'User preferences', 'Team size', 'Previously working behaviour breaking after a change'], 3, 'Rerunning established tests reveals unintended changes.'],
  ],
}])
subject('architecture', 'Computer Organisation', [{
  key: 'binary', title: 'Unsigned binary and overflow',
  rule: 'An unsigned n-bit field represents 2ⁿ values from 0 through 2ⁿ − 1.',
  task: 'Add 1101 and 0101 in a four-bit unsigned register.',
  solution: '1101 represents 8 + 4 + 1 = 13. Adding 5 gives 18, or 10010 in binary. The low four bits are 0010, so a wrapping register stores 2 and produces carry 1.',
  pitfall: 'Carry out indicates unsigned overflow. Signed two’s-complement overflow follows a different rule.',
  quiz: [
    ['Largest unsigned eight-bit value?', ['128', '256', '255', '127'], 2, '2⁸ − 1 = 255.'],
    ['What is unsigned 1010 in decimal?', ['10', '12', '5', '8'], 0, 'The set bits contribute 8 and 2.'],
  ],
}])
subject('discrete', 'Discrete Mathematics', [{
  key: 'sets', title: 'Sets and inclusion–exclusion',
  rule: 'For finite sets, |A ∪ B| = |A| + |B| − |A ∩ B|.',
  task: 'Of 50 students, 30 know C, 24 know Java and 12 know both. How many know neither?',
  solution: 'C only: 30 − 12 = 18. Java only: 24 − 12 = 12. Add the three disjoint regions: 18 + 12 + 12 = 42 know at least one. The remaining 50 − 42 = 8 know neither.',
  pitfall: 'Adding the two totals counts every student in the intersection twice.',
  quiz: [
    ['Sets of sizes 7 and 5 share 2 elements. Find the union size.', ['12', '10', '14', '2'], 1, 'Subtract the overlap once: 7 + 5 − 2 = 10.'],
    ['How many subsets does a three-element set have?', ['3', '6', '9', '8'], 3, 'Each element may be included or excluded independently, giving 2³ choices.'],
  ],
}])
subject('ai', 'Artificial Intelligence', [{
  key: 'evaluation', title: 'Evaluating a binary classifier',
  rule: 'Precision = TP ÷ (TP + FP). Recall = TP ÷ (TP + FN). TP means true positives, FP false positives and FN false negatives.',
  task: 'A spam filter flags 40 messages. Of these, 30 are spam. Another 20 spam messages are missed. Find precision and recall.',
  solution: 'TP = 30, FP = 10 and FN = 20. Precision is 30/40 = 75% of flagged mail. Recall is 30/50 = 60% of all spam. The two percentages answer different questions.',
  pitfall: 'Reserve unseen data for final evaluation. Repeatedly tuning on the test set makes its results optimistic.',
  quiz: [
    ['A genuine message is flagged as spam. With spam positive this is a:', ['True positive', 'True negative', 'False positive', 'False negative'], 2, 'The positive prediction was incorrect.'],
    ['Which metric asks what fraction of actual positives were found?', ['Recall', 'Precision', 'Specificity', 'Training loss'], 0, 'Recall uses all actual positives as its denominator.'],
  ],
}])
subject('cloud', 'Cloud Computing', [{
  key: 'capacity', title: 'Elastic capacity and metered cost',
  rule: 'Compute cost = sum of active instance-hours × hourly price for identical instances billed proportionally.',
  task: 'Two servers run for 24 hours. Three additional servers run for 4 peak hours. Each costs ₹6 per hour.',
  solution: 'Baseline usage is 2 × 24 = 48 instance-hours. Peak capacity adds 3 × 4 = 12. The total is 60 × ₹6 = ₹360. Running five continuously costs ₹720. Scaling saves ₹360 before other charges.',
  pitfall: 'Include storage, transfer and minimum billing increments in a real estimate. Stopping compute need not stop storage charges.',
  quiz: [
    ['Adding more instances is called what?', ['Vertical scaling', 'Horizontal scaling', 'Archiving', 'Compression'], 1, 'Horizontal scaling changes the instance count.'],
    ['Four instances run for 30 minutes each. Total instance-hours?', ['4', '8', '0.5', '2'], 3, 'Four multiplied by half an hour gives two instance-hours.'],
  ],
}])
subject('security', 'Cyber Security Fundamentals', [{
  key: 'access', title: 'Authentication and least privilege',
  rule: 'Authentication checks identity. Authorisation checks whether that identity may perform a particular action on a specific resource.',
  task: 'Design grade access for a student, an instructor and a registrar.',
  solution: 'Students read only their own released grades. Instructors edit drafts for assigned classes. Registrars approve release under institutional policy. Check role, resource ownership and release state on the server for every request. Log changes and review permissions when assignments end.',
  pitfall: 'Hiding an edit button is a usability measure, not a permission check. Deny access when required information is missing.',
  quiz: [
    ['Which task is authorisation?', ['Checking a password', 'Verifying a sign-in code', 'Checking permission to publish marks', 'Verifying a fingerprint'], 2, 'Publishing requires a decision about what the identified user may do.'],
    ['A temporary reviewer only needs to read one report. Which grant best follows least privilege?', ['Time-limited read access to that report', 'Permanent administrator', 'Edit all reports', 'Shared staff account'], 0, 'Limit permissions by action, resource and duration.'],
  ],
}])
