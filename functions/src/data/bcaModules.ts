export type Quiz = [prompt: string, options: string[], answer: number, explanation: string]
export type Lesson = {
  key: string
  title: string
  rule: string
  task: string
  solution: string
  pitfall: string
  quiz?: Quiz[]
}

// Additional curriculum-independent modules, in teaching order within each subject.
export const additionalModules: Record<string, Lesson[]> = {
  c: [
    {
      key: "heap",
      title: "Dynamic memory and ownership",
      rule: "malloc reserves bytes but does not initialise them. The caller must check for failure and release the allocation after its last use.",
      task: "Allocate three integers and store 42 in the first slot.",
      solution: "```c\n#include <stdlib.h>\nint main(void) {\n    int *p = malloc(3 * sizeof *p);\n    if (!p) return 1;\n    p[0] = 42;\n    free(p);\n    return 0;\n}\n```\nThe allocation uses the size of the pointed-to type. On success the program releases the block and exits with status zero.",
      pitfall: "Do not dereference an alias after the block is freed.",
      quiz: [
        ["Which call allocates zero-filled storage for four integers?", ["free(4)", "malloc(4)", "sizeof(int)", "calloc(4, sizeof(int))"], 3, "calloc initialises all allocated bytes to zero."],
        ["What happens if the same non-null allocation is freed twice?", ["A required compiler error", "The memory is restored", "The second call is ignored", "Undefined behaviour"], 3, "Only a still-owned allocation or a null pointer may be passed to free."],
      ],
    },
  ],
  ds: [
    {
      key: "heap",
      title: "Priority queues and binary heaps",
      rule: "A min-heap is a complete binary tree in which each parent is no larger than its children. Its minimum sits at the root.",
      task: "Insert 2 into the zero-indexed min-heap [4,7,5,9].",
      solution: "Append 2 at index 4. Its parent at floor((4−1)/2) = 1 holds 7. Swap to obtain [4,2,5,9,7]. Swap again with 4 to obtain [2,4,5,9,7]. At most one path to the root changes.",
      pitfall: "Siblings need not be sorted. A heap is not a binary search tree.",
      quiz: [
        ["Where is the parent of index 8 in a zero-based binary heap?", ["4", "16", "7", "3"], 3, "Take floor((8−1)/2)."],
        ["Worst-case time to insert into a binary heap with spare capacity?", ["O(n log n)", "O(n²)", "O(log n)", "O(1)"], 2, "An item may rise through the height of the complete tree."],
      ],
    },
  ],
  dbms: [
    {
      key: "isolation",
      title: "Concurrency and lost updates",
      rule: "A read-modify-write sequence can lose an update when two transactions read the same old value. A relative update lets the database coordinate competing writes.",
      task: "Two clerks sell one ticket each from a stock of 10. Both read 10 and write 9. What went wrong?",
      solution: "The second write overwrites the first sale. Use `UPDATE Shows SET seats = seats - 1 WHERE id = 7 AND seats > 0` for each sale. Check that one row changed before confirming. With both updates committed serially, 10 → 9 → 8.",
      pitfall: "A successful statement that affects zero rows does not reserve a seat.",
      quiz: [
        ["Reading another transaction’s uncommitted changes is called what?", ["Deadlock", "Projection", "Dirty read", "Index scan"], 2, "A rollback could invalidate the value already read."],
        ["Which isolation level requires an outcome equivalent to a serial execution?", ["Read committed", "None", "Read uncommitted", "Serializable"], 3, "Serializable transactions must have an equivalent serial ordering."],
      ],
    },
  ],
  java: [
    {
      key: "generics",
      title: "Generics and type-safe methods",
      rule: "A type parameter relates the types of a method’s arguments and result. The compiler checks the relationship at each call.",
      task: "Write a method that retrieves the first element of a nonempty list without a cast.",
      solution: "```java\nstatic <T> T first(java.util.List<T> items) {\n    return items.get(0);\n}\n```\nFor `String s = first(java.util.List.of(\"Mysuru\", \"Pune\"));` Java infers String. The value of s is Mysuru. Check for an empty list before calling.",
      pitfall: "Generic parameters require reference types. Use Integer rather than int.",
      quiz: [
        ["Which declaration holds a list of integers?", ["List<1>", "List(void)", "List<int>", "List<Integer>"], 3, "Integer is the wrapper class for int."],
        ["What does get(0) on an empty ArrayList throw?", ["IOException", "IndexOutOfBoundsException", "ArithmeticException", "No exception"], 1, "An empty list has no valid element index."],
      ],
    },
  ],
  python: [
    {
      key: "functions",
      title: "Functions and argument binding",
      rule: "A function binds local parameter names to the objects supplied by its caller. Rebinding a local name differs from modifying the object.",
      task: "Explain why a list changes after a function returns.",
      solution: "```python\ndef record(items, score):\n    items.append(score)\n    items = []\nmarks = [7]\nrecord(marks, 9)\nprint(marks)\n```\nOutput: [7, 9]. append modifies the original object. The assignment then binds only the local name to a new list.",
      pitfall: "A mutable default list is created once at definition time. Use None and construct a new list inside the function when needed.",
      quiz: [
        ["What does a Python function return without a return statement?", ["An empty string", "None", "False", "0"], 1, "Falling off the end returns None."],
        ["Which expression makes a shallow copy of list a?", ["a.reverse()", "a.clear()", "a.append(1)", "a.copy()"], 3, "copy creates a new container but retains references to nested objects."],
      ],
    },
    {
      key: "maps",
      title: "Dictionaries and frequency tables",
      rule: "A dictionary maps unique hashable keys to values. Counting updates the value for each repeated key rather than storing duplicate keys.",
      task: "Count occurrences in the string banana.",
      solution: "```python\ncounts = {}\nfor ch in 'banana':\n    counts[ch] = counts.get(ch, 0) + 1\nprint(counts['a'])\n```\nOutput: 3. The first a uses default zero. The next two reads return 1 and 2. Final counts are b:1, a:3 and n:2.",
      pitfall: "Accessing an absent key with square brackets raises KeyError. get can supply an initial value.",
      quiz: [
        ["Which built-in value can be a dictionary key?", ["A mutable set", "A string", "A dictionary", "A list"], 1, "Strings are immutable and hashable."],
        ["What is len(dict(a=1, b=1))?", ["3", "0", "2", "1"], 2, "Length counts keys rather than distinct values."],
      ],
    },
    {
      key: "files",
      title: "Text files and exception handling",
      rule: "A with statement closes an opened file when control leaves its block. Catch specific exceptions where a useful response is possible.",
      task: "Sum valid integer lines in a file containing 8, absent and 12 on separate lines.",
      solution: "```python\ntotal = 0\nwith open('scores.txt', encoding='utf-8') as f:\n    for line in f:\n        try:\n            total += int(line)\n        except ValueError:\n            print('Skipped:', line.strip())\nprint(total)\n```\nThe program reports the skipped word and prints 20. It reads one line at a time.",
      pitfall: "Do not silently treat a missing file as an empty file. Opening a missing input raises FileNotFoundError.",
      quiz: [
        ["Which mode appends without truncating existing text?", ["x", "r", "a", "w"], 2, "Append mode writes at the end of the file."],
        ["Which error does int('abc') raise?", ["IndexError", "ZeroDivisionError", "KeyError", "ValueError"], 3, "The argument is a string but its contents do not represent an integer."],
      ],
    },
    {
      key: "objects",
      title: "Classes and instance state",
      rule: "An instance method receives the current object as its first argument. Store per-object values on self rather than in shared mutable class attributes.",
      task: "Build a counter that tracks each instance independently.",
      solution: "```python\nclass Counter:\n    def __init__(self):\n        self.n = 0\n    def tick(self):\n        self.n += 1\na, b = Counter(), Counter()\na.tick()\nprint(a.n, b.n)\n```\nOutput: 1 0. Each construction creates a separate instance and initialises its own n.",
      pitfall: "Writing b = a would create another reference to the same object, not a fresh counter.",
      quiz: [
        ["Which method usually initialises instance attributes?", ["__str__", "__len__", "__iter__", "__init__"], 3, "Python invokes __init__ on a newly created instance."],
        ["What does a is b compare?", ["String length", "Numeric magnitude", "Object identity", "Class names"], 2, "The is operator checks whether both names refer to the same object."],
      ],
    },
  ],
  os: [
    {
      key: "processes",
      title: "Process states and context switches",
      rule: "A ready process can run when assigned a CPU. A blocked process waits for an event. A context switch saves one execution state and restores another.",
      task: "Trace a process that starts running, requests disk input and later resumes.",
      solution: "Ready → running → blocked for I/O → ready → running. During the disk wait another ready process may use the CPU. On completion the first process rejoins the ready queue and must still be dispatched.",
      pitfall: "I/O completion does not guarantee immediate CPU ownership.",
      quiz: [
        ["What stores a process’s saved execution state?", ["Page offset", "Process control block", "Shell prompt", "Disk directory"], 1, "The operating system records registers and scheduling information in process metadata."],
        ["A runnable process loses its CPU when a time slice expires. Its next state?", ["Blocked on disk", "Terminated", "New", "Ready"], 3, "Preemption returns a still-runnable process to the ready queue."],
      ],
    },
    {
      key: "sync",
      title: "Critical sections and mutual exclusion",
      rule: "A critical section accesses shared state whose updates must not overlap. A mutex allows one holder at a time.",
      task: "Two threads each increment a shared total initially equal to 5. Why might the result be 6 rather than 7?",
      solution: "Both can read 5, compute 6 and store 6. Lock before reading, perform the update and unlock after writing. The second thread then reads 6 and writes 7. All writers must observe the same locking discipline.",
      pitfall: "Locking only the final store leaves the read and calculation exposed.",
      quiz: [
        ["Which primitive gives one owner exclusive entry?", ["Mutex", "Timer", "Page table", "File name"], 0, "A mutex serialises access among participants using that lock."],
        ["Which pattern can prevent circular wait for locks?", ["Acquire locks in one global order", "Increase the buffer", "Hold locks forever", "Disable logging"], 0, "A cycle cannot form when acquisition always moves forward in the same ordering."],
      ],
    },
    {
      key: "paging",
      title: "Virtual memory and paging",
      rule: "A virtual address splits into a page number and offset. A page table translates the page to a frame while preserving the offset.",
      task: "Translate virtual byte address 2500 with 1024-byte pages when page 2 maps to frame 6.",
      solution: "2500 = 2 × 1024 + 452. The page is 2 and offset is 452. Replace page 2 with frame 6. Physical address = 6 × 1024 + 452 = 6596.",
      pitfall: "Use the frame number rather than the page number in the final multiplication.",
      quiz: [
        ["How many offset bits are needed for 4096-byte pages?", ["8", "16", "10", "12"], 3, "4096 equals two raised to 12."],
        ["What occurs when a valid referenced page is not resident?", ["Successful cache hit", "Process creation", "Disk formatting", "Page fault"], 3, "The OS must handle the missing translation and bring the page into memory as needed."],
      ],
    },
    {
      key: "storage",
      title: "Files and disk scheduling",
      rule: "On a mechanical disk, first-come first-served visits requests in arrival order. Total head travel is the sum of absolute track differences.",
      task: "The head is at track 40. Requests arrive for 55, 20 and 30. Compare FCFS with shortest-seek-time-first.",
      solution: "FCFS moves 15 + 35 + 10 = 60 tracks. Nearest first visits 30, 20, 55 and moves 10 + 10 + 35 = 55. This example saves five tracks but does not establish fairness.",
      pitfall: "A stream of nearby requests can delay a distant request indefinitely. SSDs do not have a mechanical seek head.",
      quiz: [
        ["Which quantity measures head movement from track 90 to 25?", ["115 tracks", "25 tracks", "65 tracks", "90 tracks"], 2, "Use the absolute difference between positions."],
        ["Which policy visits disk requests strictly in arrival order?", ["SCAN", "SSTF", "LOOK", "FCFS"], 3, "FCFS preserves the request queue order."],
      ],
    },
  ],
  networks: [
    {
      key: "layers",
      title: "Layering and encapsulation",
      rule: "Each layer adds control information for its own task. Transport identifies application endpoints, IP routes packets and a link frame travels one hop.",
      task: "Trace a web request using TCP over IP and Ethernet.",
      solution: "HTTP bytes → TCP segment → IP packet → Ethernet frame. A router removes the incoming link frame, processes the IP header and constructs a new frame for the next link. At the destination the layers deliver the bytes to the listening application.",
      pitfall: "Link addresses can change across routed hops. Do not confuse an Ethernet address with an application port.",
      quiz: [
        ["Which field identifies a receiving TCP service?", ["Cable length", "Destination port", "Subnet mask", "Frame checksum"], 1, "The transport layer uses ports to deliver data to application endpoints."],
        ["Which device forwards IP packets between networks?", ["Repeater", "Patch panel", "Passive hub", "Router"], 3, "A router chooses a next hop using routing information."],
      ],
    },
    {
      key: "subnets",
      title: "IPv4 subnet boundaries",
      rule: "A prefix of length p leaves 32 − p host bits. An ordinary IPv4 LAN reserves the network and broadcast addresses.",
      task: "Find the subnet containing 192.0.2.77/26.",
      solution: "Six host bits give blocks of 64. The last octet 77 falls inside 64–127. Network: 192.0.2.64. Broadcast: 192.0.2.127. Ordinary host range: .65 through .126, giving 62 addresses.",
      pitfall: "The usual subtract-two host rule is not appropriate for every prefix, notably point-to-point /31 links.",
      quiz: [
        ["How many addresses are in a /28 block?", ["32", "16", "28", "14"], 1, "Four host bits provide 16 total addresses."],
        ["Which dotted mask corresponds to /24?", ["0.0.0.255", "255.255.255.0", "255.255.0.0", "255.255.255.128"], 1, "The first 24 bits are set to one."],
      ],
    },
    {
      key: "transport",
      title: "TCP reliability and UDP datagrams",
      rule: "TCP offers an ordered byte stream with acknowledgements and retransmission. UDP preserves datagram boundaries without built-in delivery guarantees.",
      task: "A TCP receiver expects byte 1000 and receives 300 contiguous data bytes starting at 1000. What does it acknowledge?",
      solution: "The received bytes run from 1000 through 1299. The cumulative acknowledgement is 1300, the next expected byte. If later bytes arrive with a gap, the cumulative acknowledgement cannot advance past that gap.",
      pitfall: "A TCP read need not correspond to a single application write. Define message framing in the application protocol.",
      quiz: [
        ["Which protocol preserves message boundaries as datagrams?", ["TCP", "IP routing tables", "Ethernet cabling", "UDP"], 3, "UDP delivers individual datagrams to its socket."],
        ["What is the next expected byte after bytes 40 through 59?", ["20", "40", "60", "59"], 2, "The acknowledgement follows the last contiguous byte."],
      ],
    },
    {
      key: "dns",
      title: "DNS and application requests",
      rule: "DNS resolves names to records. HTTP then expresses an application request and response. Cached DNS records have a lifetime controlled by TTL.",
      task: "A resolver caches an address at 09:00 with TTL 300 seconds. When does it expire?",
      solution: "300 seconds is five minutes. At 09:03 the entry has 120 seconds remaining. At 09:05 the ordinary cached lifetime ends. The client uses the resolved address to connect, then requests the desired path through HTTP.",
      pitfall: "A successful DNS answer does not establish that the web service is available.",
      quiz: [
        ["Which DNS record holds an IPv6 address?", ["AAAA", "MX", "TXT", "A"], 0, "AAAA stores a 128-bit IPv6 address."],
        ["Which HTTP status typically means the requested resource was not found?", ["201", "404", "301", "200"], 1, "404 is an HTTP response rather than a DNS error."],
      ],
    },
  ],
  web: [
    {
      key: "forms",
      title: "Semantic HTML and accessible forms",
      rule: "A label names a control for users and assistive technology. The name attribute supplies its submitted key and the id connects it to a label.",
      task: "Create an email field with a visible name and a required value.",
      solution: "```html\n<label for=\"contact\">Email</label>\n<input id=\"contact\" name=\"email\" type=\"email\" required>\n```\nSelecting the label focuses the input. Entering a valid address supplies a value under email when its form is submitted. The browser checks basic syntax, not mailbox ownership.",
      pitfall: "A placeholder disappears while typing and is not a substitute for a persistent label.",
      quiz: [
        ["Which label attribute points to an input id?", ["for", "name", "action", "href"], 0, "The for and id values must match."],
        ["Which input attribute supplies the submitted field key?", ["name", "class", "style", "placeholder"], 0, "Successful form controls contribute named entries."],
      ],
    },
    {
      key: "css",
      title: "Responsive layout and the box model",
      rule: "With content-box, horizontal padding and borders add to the specified width. With border-box, they are included in that width.",
      task: "A card has width 240px, padding 12px on each side and a 2px border. Find its outer width excluding margins.",
      solution: "Content-box gives 240 + 24 + 4 = 268px. Under `box-sizing: border-box` the total is 240px and the content gets 212px. Using a fluid width with a maximum lets the card shrink on narrow screens.",
      pitfall: "Margins remain outside the border box. Include gaps when fitting multiple cards in a row.",
      quiz: [
        ["Which property selects the width calculation model?", ["color", "display", "position", "box-sizing"], 3, "box-sizing determines which parts count toward the declared width."],
        ["Which CSS unit is relative to the root font size?", ["px", "rem", "vh", "vw"], 1, "rem follows the computed font size of the root element."],
      ],
    },
    {
      key: "async",
      title: "Asynchronous JavaScript and JSON",
      rule: "An asynchronous function returns a Promise. Await pauses that function until its input settles without blocking other browser tasks.",
      task: "Read a JSON object from a relative endpoint and return its title.",
      solution: "```javascript\nasync function title() {\n  const response = await fetch('/api/book');\n  if (!response.ok) throw new Error('Book unavailable');\n  const book = await response.json();\n  return book.title;\n}\n```\nFor a successful body containing {\"title\":\"Clouds\"}, the promise resolves to Clouds. The caller can catch a rejected promise.",
      pitfall: "An HTTP error response may fulfil the fetch promise. Inspect the status before using the body.",
      quiz: [
        ["What does an async function always return to its caller?", ["HTTP header", "Promise", "Plain string", "DOM node"], 1, "Even an ordinary returned value is wrapped in a promise."],
        ["Which method reads a Response body as JSON?", ["json()", "keys()", "push()", "join()"], 0, "The method returns a promise for the parsed value."],
      ],
    },
    {
      key: "http",
      title: "Resource APIs and HTTP methods",
      rule: "A resource URL identifies an entity or collection. The method describes the operation. Status codes communicate the outcome to the caller.",
      task: "Design a request sequence for adding and retrieving a library book.",
      solution: "Send POST /books with a title. A successful creation can return 201 Created with Location: /books/42. GET /books/42 then returns 200 and the representation. If the resource no longer exists the service can return 404.",
      pitfall: "Retrying an ordinary POST may create a duplicate. A timeout alone does not prove creation failed.",
      quiz: [
        ["Which status indicates a newly created resource?", ["201", "403", "404", "500"], 0, "201 indicates that the request created a resource."],
        ["Which method normally retrieves a representation without requesting a change?", ["GET", "POST", "PATCH", "DELETE"], 0, "GET has safe read semantics."],
      ],
    },
  ],
  se: [
    {
      key: "requirements",
      title: "Requirements and acceptance criteria",
      rule: "Functional requirements specify observable behaviour. Quality requirements constrain properties such as response time or availability.",
      task: "Replace the phrase “results should load quickly” with a verifiable requirement.",
      solution: "Specify the population, workload and threshold: under 100 concurrent users, at least 95% of results pages must render within two seconds during a ten-minute test. With 1,000 measured requests, at least 950 must meet the threshold.",
      pitfall: "An average can hide a slow minority. State where the measurement starts and ends.",
      quiz: [
        ["Which requirement describes functionality?", ["Export grades to CSV", "Use under 1 GB RAM", "Respond within 1 second", "Maintain 99.9% availability"], 0, "Exporting is observable behaviour rather than a performance constraint."],
        ["How many of 200 requests must pass a 95% target?", ["190", "180", "195", "100"], 0, "Multiply 200 by 0.95."],
      ],
    },
    {
      key: "design",
      title: "Cohesion and coupling",
      rule: "High cohesion groups closely related responsibilities. Low coupling reduces how much one component must know about another.",
      task: "A report class calculates marks, formats a PDF and sends email. How can it be easier to change?",
      solution: "Separate grade calculation, rendering and delivery. Pass the calculated result to a renderer, then send its output through a delivery interface. A new marking rule changes calculation tests without requiring a live mail service.",
      pitfall: "Splitting code into files does not remove coupling if all parts still modify the same global state.",
      quiz: [
        ["Which change most directly improves cohesion?", ["Mix UI and storage", "Share a global variable", "Group related calculations", "Duplicate delivery code"], 2, "Related operations then have one coherent reason to change."],
        ["What helps replace an email provider in tests?", ["A shared database", "Hard-coded credentials", "A delivery interface with a fake implementation", "A longer timeout"], 2, "The fake implements the same contract without external delivery."],
      ],
    },
    {
      key: "estimation",
      title: "Iteration planning and estimation",
      rule: "Velocity records work completed under a consistent definition of done. It is a planning aid for the same team rather than a guarantee.",
      task: "A team finished 18, 22 and 20 points over three iterations. Estimate the iterations needed for 75 remaining points.",
      solution: "The mean is (18 + 22 + 20)/3 = 20 points. Divide 75 by 20 to get 3.75. Plan approximately four whole iterations and reassess after the next delivery. Dependencies and changes in staffing can alter this forecast.",
      pitfall: "Do not compare different teams by raw story points. Their estimation scales may differ.",
      quiz: [
        ["Which work belongs in completed velocity?", ["All assigned work", "Every backlog item", "Rejected work", "Work meeting the definition of done"], 3, "Only finished work represents delivered capacity."],
        ["At 12 points per iteration how many whole iterations cover 25 points?", ["3", "4", "2", "1"], 0, "Two iterations cover only 24 points."],
      ],
    },
    {
      key: "maintenance",
      title: "Version control and continuous integration",
      rule: "A commit records a change. Continuous integration checks combined changes against automated build and test rules.",
      task: "A discount calculation rounds too early. How should a team deliver the fix?",
      solution: "Capture a failing case with the expected final total. Change the calculation to round at the specified stage. Run focused and full tests, review the diff and merge only after checks pass. Retain the test to guard against recurrence.",
      pitfall: "A green build cannot establish correctness for behaviours that the tests never cover.",
      quiz: [
        ["Which maintenance category fixes an existing defect?", ["Adaptive", "Preventive", "Perfective", "Corrective"], 3, "Corrective work restores required behaviour."],
        ["Which artefact records a reproducible bug example?", ["Code formatter", "Branch name", "Release logo", "Regression test with expected output"], 3, "A failing assertion can demonstrate the defect before the fix."],
      ],
    },
  ],
  architecture: [
    {
      key: "logic",
      title: "Boolean algebra and logic gates",
      rule: "AND is true only when both inputs are true. OR accepts either input. NOT reverses one input. De Morgan’s laws move negation across a compound condition.",
      task: "Simplify NOT(A AND B) and verify the result for A = 1 and B = 0.",
      solution: "De Morgan gives NOT A OR NOT B. Direct evaluation: A AND B = 0, so negation gives 1. The transformed expression gives 0 OR 1 = 1. For input pairs 00, 01, 10, 11 the outputs are 1, 1, 1, 0.",
      pitfall: "Negating each operand without swapping AND and OR changes the function.",
      quiz: [
        ["Which gate computes NOT(A AND B)?", ["AND", "NAND", "NOR", "XOR"], 1, "NAND inverts the AND output."],
        ["Which two-input gate is true exactly when inputs differ?", ["XOR", "AND", "XNOR", "NOR"], 0, "Exclusive OR accepts 01 and 10 only."],
      ],
    },
    {
      key: "cpu",
      title: "The instruction cycle",
      rule: "A processor fetches an instruction, decodes the operation, obtains operands and executes it. The program counter identifies the next instruction address.",
      task: "A simplified CPU uses four-byte instructions. At address 100 it executes ADD R1, R2 where R1 = 6 and R2 = 9. The first register is the destination.",
      solution: "Fetch the instruction at 100. Sequential execution moves the next address to 104. Decode ADD, read the registers, calculate 6 + 9 in the ALU and store 15 in R1. R2 remains 9.",
      pitfall: "A taken branch replaces the sequential next address. Not all architectures use fixed-width instructions.",
      quiz: [
        ["Which component performs integer addition?", ["Address bus", "Program counter", "Clock", "ALU"], 3, "The arithmetic logic unit performs arithmetic operations."],
        ["What follows address 200 with sequential four-byte instructions?", ["201", "208", "204", "400"], 2, "Add the byte width of one instruction."],
      ],
    },
    {
      key: "cache",
      title: "Memory hierarchy and cache performance",
      rule: "Average access time equals hit time plus the miss probability multiplied by the additional miss penalty.",
      task: "A cache takes 2 ns and hits 95% of the time. A miss adds 80 ns. Find average access time.",
      solution: "Miss probability is 1 − 0.95 = 0.05. Average time is 2 + 0.05 × 80 = 6 ns. Over 100 requests the base cost is 200 ns and five expected misses add 400 ns.",
      pitfall: "Distinguish extra miss penalty from total miss time. Counting the initial lookup twice inflates the result.",
      quiz: [
        ["Which locality describes reusing the same item soon?", ["Random", "Geographic", "Temporal", "Spatial"], 2, "Temporal locality concerns reuse over time."],
        ["How many misses occur in 1000 accesses with a 98% hit rate?", ["2", "980", "20", "98"], 2, "The miss rate is 2 percent."],
      ],
    },
    {
      key: "io",
      title: "Interrupts and direct memory access",
      rule: "Polling repeatedly checks device status. An interrupt signals an event. DMA lets a controller move a block between a device and memory after CPU setup.",
      task: "Trace a disk read that uses DMA and a completion interrupt.",
      solution: "The driver prepares a memory buffer and configures the transfer. The controller moves the block while the processor can run other work. A completion interrupt prompts the driver to check status and notify the waiting process.",
      pitfall: "DMA reduces CPU copying work but still uses memory bandwidth and requires setup.",
      quiz: [
        ["Which approach repeatedly checks a device status register?", ["Virtual memory", "Branch prediction", "DMA", "Polling"], 3, "The processor actively tests readiness in polling."],
        ["What usually signals that an asynchronous DMA operation has finished?", ["Arithmetic carry", "Page offset", "Cache miss", "Completion interrupt"], 3, "An interrupt lets the driver process the transfer outcome."],
      ],
    },
  ],
  discrete: [
    {
      key: "logic",
      title: "Propositions and implication",
      rule: "The implication P → Q is false only when P is true and Q is false. Its contrapositive is logically equivalent.",
      task: "Test the claim “If an integer is divisible by 4 then it is even” and its converse.",
      solution: "Write the integer as 4k = 2(2k), which proves it is even. The converse fails because 6 is even but is not divisible by 4. The contrapositive says an odd integer cannot be divisible by 4.",
      pitfall: "A true implication does not automatically make its converse true.",
      quiz: [
        ["Which input makes P → Q false?", ["P true and Q false", "P false and Q true", "Both true", "Both false"], 0, "A true premise paired with a false conclusion violates the implication."],
        ["Which expression is equivalent to P → Q?", ["NOT P OR Q", "P OR Q", "P AND Q", "NOT Q"], 0, "Both expressions fail only for P true and Q false."],
      ],
    },
    {
      key: "counting",
      title: "Permutations and combinations",
      rule: "Choose combinations when order is irrelevant. Use permutations when positions or roles are distinct.",
      task: "From five students choose two committee members. Then count the choices if the roles are chair and secretary.",
      solution: "The ordered count is 5 × 4 = 20. Each unordered pair appears twice in that count. Divide by 2! to obtain 10 committees. With distinct roles, swapping the people changes the result, so retain all 20.",
      pitfall: "Check whether repetition is permitted before reducing the number of choices for the next position.",
      quiz: [
        ["How many unordered pairs can be chosen from four people?", ["8", "12", "16", "6"], 3, "Four times three divided by two gives six."],
        ["How many ways can three distinct books be arranged in a row?", ["9", "3", "27", "6"], 3, "There are 3 × 2 × 1 arrangements."],
      ],
    },
    {
      key: "relations",
      title: "Relations and equivalence classes",
      rule: "An equivalence relation is reflexive, symmetric and transitive. Its equivalence classes partition the underlying set.",
      task: "Group 0 through 7 by equal remainder on division by 3.",
      solution: "The classes are {0,3,6}, {1,4,7} and {2,5}. Every number has its own remainder, equality of remainders works in either direction, and matching a common remainder makes two numbers related. Each number belongs to exactly one class.",
      pitfall: "Different representatives may name the same class. The classes of 0 and 6 here coincide.",
      quiz: [
        ["Which number shares the class of 2 modulo 3?", ["3", "6", "8", "4"], 2, "Both 8 and 2 leave remainder 2."],
        ["Which property requires every element to relate to itself?", ["Reflexivity", "Symmetry", "Transitivity", "Antisymmetry"], 0, "Reflexivity includes every diagonal pair."],
      ],
    },
    {
      key: "graphs",
      title: "Graph degree and trees",
      rule: "Every edge of an undirected graph contributes two to the degree sum. A finite tree with n vertices has n − 1 edges.",
      task: "A connected simple undirected graph has degrees 3, 2, 1, 1, 1. Is it a tree?",
      solution: "The degree sum is 8, giving four edges. There are five vertices. A connected graph with exactly five minus one edges is acyclic and therefore a tree. One construction connects A to B, C and D, then B to E.",
      pitfall: "An edge count of n − 1 alone is insufficient without connectivity.",
      quiz: [
        ["What is the degree sum for seven undirected edges?", ["21", "49", "14", "7"], 2, "Each edge contributes at both ends."],
        ["How many edges are in a tree of nine vertices?", ["8", "9", "10", "18"], 0, "A finite tree has one fewer edge than vertices."],
      ],
    },
  ],
  ai: [
    {
      key: "search",
      title: "State spaces and search strategies",
      rule: "Represent a problem with an initial state, allowed actions, a goal test and path costs. Breadth-first search minimises edge count. Uniform-cost search expands the cheapest path first for nonnegative costs.",
      task: "A direct edge from S to G costs 9. S to A costs 2 and A to G costs 3. Compare the searches.",
      solution: "Breadth-first search finds the single edge S → G. Uniform-cost search expands A at cost 2, discovers G at cost 5 and selects that cheaper route before the direct path of cost 9. Fewest edges and lowest cost differ here.",
      pitfall: "For uniform-cost search, test for the goal when removing a minimum-cost state, not merely when first discovering it.",
      quiz: [
        ["Which structure supports minimum-cost frontier removal?", ["Unordered set alone", "Plain stack", "Character array", "Priority queue"], 3, "The frontier is ordered by cumulative path cost."],
        ["When does minimising edge count also minimise path cost?", ["There are many goals", "All edges have equal positive cost", "Every path has a unique name", "The graph is directed"], 1, "A common edge cost makes total cost proportional to the number of edges."],
      ],
    },
    {
      key: "training",
      title: "Learning from labelled data",
      rule: "In supervised learning, examples pair features with known targets. Training fits parameters, validation guides choices and a held-out test estimates generalisation.",
      task: "Split 1,200 independent examples in a 70:15:15 ratio. Where should feature scaling be fitted?",
      solution: "Allocate 840 training, 180 validation and 180 test cases. Estimate means and standard deviations from training features only. Apply these fixed values to validation and test cases. This keeps information about unseen observations out of fitting.",
      pitfall: "Multiple records from the same person can leak information across splits. Keep related records together when evaluating on unseen people.",
      quiz: [
        ["Which task predicts a continuous selling price?", ["Tokenisation", "Sorting", "Classification", "Regression"], 3, "A numeric price is a continuous target."],
        ["Which split normally guides hyperparameter selection?", ["Unlabelled output", "Final test", "Production logs only", "Validation"], 3, "Validation compares alternatives while preserving an independent final test."],
      ],
    },
    {
      key: "neighbours",
      title: "Nearest-neighbour classification",
      rule: "A k-nearest-neighbours classifier assigns a class from nearby labelled examples. For Euclidean distance, square coordinate differences, sum and take the square root.",
      task: "Classify point (1,1) with k = 1. Class A has point (1,3) and class B has point (4,5).",
      solution: "Distance to A is √(0² + 2²) = 2. Distance to B is √(3² + 4²) = 5. The closest training example belongs to A, so predict A. For larger k, count neighbours of each class.",
      pitfall: "A feature measured in large units can dominate distance. Consider scaling features using the training sample.",
      quiz: [
        ["Euclidean distance from (0,0) to (6,8)?", ["14", "100", "48", "10"], 3, "The square root of 36 + 64 is 10."],
        ["With three neighbours labelled B, A and B what does majority voting predict?", ["Tie", "B", "No class", "A"], 1, "Two of the three neighbours vote for B."],
      ],
    },
    {
      key: "clustering",
      title: "Unsupervised learning with k-means",
      rule: "K-means alternates nearest-centroid assignment with recomputing each nonempty cluster’s mean. It does not require target labels.",
      task: "Perform one iteration on 1, 3, 9, 11 with starting centres 1 and 9.",
      solution: "The first cluster receives 1 and 3. The second receives 9 and 11. The new means are 2 and 10. Reassigning leaves the membership unchanged, so these centres are stable for this example.",
      pitfall: "Cluster numbers are arbitrary identifiers, not rankings. Different starting points can produce different solutions.",
      quiz: [
        ["What is the updated centroid of 2, 4 and 9?", ["9", "5", "15", "4"], 1, "Divide their sum of 15 by three."],
        ["What does k specify in standard k-means?", ["Number of features", "Learning rate", "Number of clusters", "Number of training labels"], 2, "The algorithm maintains k cluster centres."],
      ],
    },
  ],
  cloud: [
    {
      key: "models",
      title: "Cloud service models",
      rule: "IaaS supplies infrastructure, PaaS adds a managed application platform and SaaS delivers a finished application. The boundary determines who maintains each layer.",
      task: "Choose a model for a department that only needs hosted email and one for a team deploying its own web application without maintaining an OS.",
      solution: "Hosted email is SaaS: users configure accounts and operate the application. A managed application runtime is PaaS: developers deploy code while the provider manages the runtime and operating system. A rented virtual machine would require guest OS maintenance.",
      pitfall: "Using a managed service does not remove the customer’s responsibility for account permissions or data sharing.",
      quiz: [
        ["Which option offers direct guest operating system control?", ["Managed survey tool", "IaaS virtual machine", "Online spreadsheet", "Hosted email"], 1, "Infrastructure users manage the guest OS of their VM."],
        ["Which model provides a finished application to end users?", ["Bare metal", "A virtual network", "IaaS", "SaaS"], 3, "Software as a service exposes application functionality directly."],
      ],
    },
    {
      key: "containers",
      title: "Containers and virtual machines",
      rule: "A virtual machine has a guest kernel. Containers normally isolate processes while sharing the host kernel. An image packages application files and runtime dependencies.",
      task: "Two replicas of a web app must be replaced during a release. How can uploads survive the replacement?",
      solution: "Build a versioned image, start two new containers and point both at external persistent storage. Check readiness before routing requests to them. Removing the old containers then discards only their temporary files, not the stored uploads.",
      pitfall: "A container’s writable layer is not a durable shared store. Replacing the container can discard local changes.",
      quiz: [
        ["What is the running instance of a container image called?", ["Source commit", "Container", "Hyperlink", "Subnet"], 1, "A container executes the packaged environment."],
        ["Which resource do typical Linux containers on one host share?", ["Host kernel", "One process ID", "All environment variables", "Every private file"], 0, "Kernel isolation mechanisms separate processes without a guest kernel per container."],
      ],
    },
    {
      key: "storage",
      title: "Object, block and file storage",
      rule: "Object storage addresses objects by key, block storage exposes addressable blocks and file storage provides files in a directory hierarchy.",
      task: "Choose storage for archived lecture recordings, a VM boot disk and shared departmental documents.",
      solution: "Recordings fit object storage because each video can be retrieved by a key. A boot volume needs block access for its file system. A shared folder benefits from a managed file service with directory permissions. Select retention and backup policies separately.",
      pitfall: "Replication preserves availability but can replicate accidental deletions. Keep recoverable versions or separate backups.",
      quiz: [
        ["Which store most naturally supports a VM boot volume?", ["Mail queue", "Object tags", "Block storage", "DNS cache"], 2, "The operating system expects disk-like block access."],
        ["What identifies an object within a storage bucket?", ["Network port", "CPU core", "Page frame", "Object key"], 3, "A key names an object in the bucket namespace."],
      ],
    },
    {
      key: "reliability",
      title: "Availability and recovery objectives",
      rule: "Availability is uptime divided by total measured time. Recovery time objective limits restoration time. Recovery point objective limits acceptable loss measured in time.",
      task: "Estimate the downtime budget for 99.9% availability over 30 days and interpret an RPO of 15 minutes.",
      solution: "There are 30 × 24 × 60 = 43,200 minutes. A 0.1% downtime allowance gives 43.2 minutes. An RPO of 15 minutes requires a recoverable state no more than 15 minutes behind the disruption. Test restoration as well as backup creation.",
      pitfall: "An RPO is not a restoration deadline. A fresh backup may still take hours to restore.",
      quiz: [
        ["Which objective describes the desired time to restore service?", ["TTL", "RTO", "CPU", "RPO"], 1, "Recovery time objective concerns service restoration duration."],
        ["At 99% availability over 100 hours how much downtime is allowed?", ["10 hours", "1 hour", "99 hours", "1 minute"], 1, "One percent of 100 hours is one hour."],
      ],
    },
  ],
  security: [
    {
      key: "cia",
      title: "Confidentiality, integrity and availability",
      rule: "Confidentiality limits disclosure, integrity protects against improper changes and availability keeps services usable when needed.",
      task: "Map three failures in a results portal to the security objectives they most directly affect.",
      solution: "A private marksheet shown to the wrong student breaks confidentiality. An incorrect unauthorised grade change breaks integrity. A portal outage during registration harms availability. Access checks, change auditing and resilient hosting address different parts of this problem.",
      pitfall: "A control can support several objectives, but encrypting stored records alone will not keep the service online.",
      quiz: [
        ["Which objective concerns preventing unauthorised changes?", ["Compression", "Integrity", "Latency", "Availability"], 1, "Integrity concerns correctness and protection from improper alteration."],
        ["Which measure most directly supports availability during a server outage?", ["A tested failover service", "A longer username", "A larger font", "A privacy notice"], 0, "Failover lets another instance handle requests."],
      ],
    },
    {
      key: "identity",
      title: "Multifactor authentication and account recovery",
      rule: "Authentication factors include knowledge, possession and inherence. Multifactor authentication combines distinct factor categories.",
      task: "Compare a password plus PIN with a password plus a registered hardware security key.",
      solution: "A password and PIN are both knowledge. A registered key adds possession, so loss of the password alone need not permit sign-in. Enrol a backup method and keep recovery codes protected separately from the primary device.",
      pitfall: "Do not approve an unexpected sign-in request. Report it using the institution’s established support channel.",
      quiz: [
        ["Which pair spans two factor categories?", ["PIN and password", "Password and hardware key", "Two security questions", "Two passwords"], 1, "The key represents possession and the password represents knowledge."],
        ["What should happen when a registered device is lost?", ["Publish recovery codes", "Share a colleague’s login", "Ignore the loss", "Revoke its access and use verified recovery"], 3, "Revocation limits access from the lost device while verified recovery restores the account."],
      ],
    },
    {
      key: "privacy",
      title: "Data minimisation and retention",
      rule: "Collect only information required for a stated purpose. Limit who may use it, specify a retention period and dispose of it according to policy.",
      task: "Design an anonymous workshop feedback form when the only goal is comparing satisfaction by session.",
      solution: "Collect session code, rating and optional comments. Omit names, roll numbers and contact details. Warn users against including identifiers in comments. Restrict raw access, aggregate results and suppress small groups before sharing. Remove raw data when its approved purpose ends.",
      pitfall: "Removing names alone does not guarantee anonymity. Rare combinations of attributes may identify a person.",
      quiz: [
        ["Which field is least necessary for anonymous satisfaction ratings?", ["Optional feedback", "Session code", "Rating", "Student registration number"], 3, "An individual identifier is not needed to compare session-level satisfaction."],
        ["Which practice limits unnecessary long-term exposure?", ["A defined retention and deletion policy", "Sharing unrestricted exports", "Keeping every copy forever", "Publishing raw responses"], 0, "A retention policy limits how long sensitive records remain available."],
      ],
    },
    {
      key: "recovery",
      title: "Backup verification and incident response",
      rule: "A recovery plan assigns responsibilities for reporting, containment, restoration and review. A backup is useful only if it can be restored to a trustworthy state.",
      task: "A department discovers its shared course folder is corrupted. Outline a safe recovery sequence.",
      solution: "Notify the designated support team, pause affected writes and preserve relevant records. Identify a known-good backup. Restore it to a separate location, compare file counts and sample contents with approved records, then obtain approval before returning it to service. Document the timeline and lessons learned.",
      pitfall: "Do not overwrite the only remaining copy before validating the replacement. Schedule restore drills rather than relying on success emails.",
      quiz: [
        ["What provides the strongest evidence that a backup is usable?", ["A green icon alone", "A large archive size", "A successful verified test restore", "A recent filename"], 2, "A test restore checks both retrieval and the recovered contents."],
        ["Why preserve incident records?", ["To replace backups", "To increase downtime", "To reconstruct events and improve controls", "To publish private data"], 2, "A reliable timeline supports review and corrective actions."],
      ],
    },
  ],
}
