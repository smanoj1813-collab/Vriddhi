// Phase 1C: Quantitative Aptitude master topics 28–36.
// Reworked legacy records retain their established IDs; the scoped publisher
// uses merge writes so existing Studio-owned visualLearning fields survive.
import type { PrepTopic } from '../prepShared'
import { subs, topic, QA_SUBJECT_ID } from './aptitudeShared'

const S = QA_SUBJECT_ID

type TopicSpec = {
  id: string; title: string; order: number; moduleNumber: number; moduleName: string
  featured: string[]; labels: [string, string, string]; formulas: [string, string, string]
  details: [string, string][]; trap: string; boardTrap: string; example: string[]
  worked: [string, string][]; shortcuts: string[]; answers: [string, string][]
  icons: [string, string, string]; subtopics: [string, string][]
}

function makeTopic(s: TopicSpec): PrepTopic {
  const [c1, c2, c3] = s.labels
  const [q, work, answer] = s.example
  const explanationMd = `# ${s.title}\n\n![${s.title} Diagram](${s.id}.webp)\n\n${s.title} becomes manageable once the question is translated into a small model. This lesson connects the notation to the decision behind each step: identify what is counted or compared, choose the matching rule, and check that the result answers the wording rather than just producing a number.\n\n### Reading the board\n- **Card 1 — ${c1}**: ${s.details[0][0]} ${s.details[0][1]}\n- **Card 2 — ${c2}**: ${s.details[1][0]} ${s.details[1][1]}\n- **Card 3 — ${c3}**: ${s.details[2][0]} ${s.details[2][1]}\n- **Exam trap (bottom strip)**: ${s.boardTrap}\n\n### Why it matters\n${s.title} tests careful modelling more than lengthy arithmetic. A reliable setup makes the method reusable across word problems and multiple-choice questions, while a quick check prevents common errors such as treating an ordered choice as an unordered one, using the wrong denominator, or losing a sign. The subtopic briefs below build the vocabulary and the key cases; the worked examples show how to move from wording to a justified answer.\n\n### Core method\n1. Mark the objects, quantities, conditions and whether order or repetition matters.\n2. Select the rule shown on the board and write it before substituting values.\n3. Calculate in manageable stages, then test the result against the constraints and units.\n\n### Make the method reliable\nStart by stating what one counted item or variable represents. Then decide which conditions define an admissible result. Read each board card as a role: **${c1}** sets up the representation; **${c2}** handles a common transformation; **${c3}** supplies a check or complementary view. Keep intermediate values exact, and delay rounding until the question requests it. For a word problem, express the outcome in its stated unit and confirm that it meets every condition. When answer choices are close, estimate the plausible range before selecting; when a condition changes, rebuild the setup instead of patching the final number. This short audit catches modelling and arithmetic slips without repeating the whole solution. Use the subtopic briefs as a checklist: move from definition to rule to application, and revisit boundary conditions whenever a result looks surprising.\n\n### Worked solutions\n1. **${s.worked[0][0]}** ${s.worked[0][1]}\n2. **${s.worked[1][0]}** ${s.worked[1][1]}\n\n### Shortcuts and error traps\n- ${s.shortcuts[0]}\n- ${s.shortcuts[1]}\n- ${s.trap}\n\n### Exam-style descriptive questions (with model answers)\n**Q1 (4 marks): ${s.answers[0][0]}**\n*Model answer:* ${s.answers[0][1]}\n\n**Q2 (2 marks): ${s.answers[1][0]}**\n*Model answer:* ${s.answers[1][1]}\n\n### Past-paper note\nQuestions here are original practice-standard items based on general placement-exam patterns. No past-paper, university or company-specific question claim is made.\n`
  return topic({
    id: s.id, subjectId: S, title: s.title, moduleNumber: s.moduleNumber,
    moduleName: s.moduleName, order: s.order, difficulty: 'core', examFrequency: 'high',
    featuredQuestionIds: s.featured,
    subtopicDetails: subs(s.id, s.subtopics), explanationMd,
    formulas: s.labels.map((label, i) => ({
      id: `f-${s.id}-${i + 1}`, label,
      formula: s.formulas[i],
      exampleQ: q, exampleA: `${work} ${answer}`,
    })),
    tricks: [
      { id: `t-${s.id}-1`, title: 'Choose the model first', trick: s.shortcuts[0], whenToUse: `Before calculating a ${s.title} question.` },
      { id: `t-${s.id}-2`, title: 'Check the boundary case', trick: s.shortcuts[1], whenToUse: 'When options are close or constraints affect the count.' },
    ],
    howToSolve: [
      { id: `h-${s.id}-1`, step: 'Step 1: Translate the wording', detail: 'List the given values and conditions; decide what is being counted, solved or compared.', questionType: 'All question types' },
      { id: `h-${s.id}-2`, step: 'Step 2: Apply the matching rule', detail: `${s.labels[0]} and ${s.labels[1]} cover the common setups. Keep the working symbolic until the values are clear.`, questionType: 'Routine and word problems' },
      { id: `h-${s.id}-3`, step: 'Step 3: Verify the result', detail: 'Check signs, units, order/repetition assumptions and the original condition before selecting an option.', questionType: 'All question types' },
    ],
  })
}

const entries: TopicSpec[] = [
  {
    id: 'qa-permutations-combinations', title: 'Permutations and Combinations', order: 28, moduleNumber: 4, moduleName: 'Module 4: Counting and Probability',
    featured: ['q-qa-pnc-01','q-qa-pnc-02','q-qa-pnc-1c-01'],
    labels: ['Counting principle','Permutation','Combination'], formulas: ['n₁ × n₂ × … choices','ⁿPᵣ = n!/(n−r)!','ⁿCᵣ = n!/[r!(n−r)!]'],
    details: [['Multiply independent stages.', 'Fill each distinct position in sequence.'],['Order matters.', 'For r distinct positions chosen from n objects.'],['Order does not matter.', 'Selection alone; circular arrangements fix one position.']],
    trap: 'A selection and an arrangement are different: do not multiply by r! unless the chosen objects are assigned distinct positions.',
    boardTrap: 'Do not confuse a group with assigned roles.',
    example: ['Choose a chair and secretary from 6 volunteers.','6 × 5 assignments.','30 assignments', 'A selection and an arrangement are different: do not multiply by r! unless the chosen objects are assigned distinct positions.'],
    worked: [['From 7 people, choose a chair and a secretary.', 'The offices are distinct: 7 × 6 = 42 ways.'],['How many 3-person committees can be formed from 8 people?', 'Order is irrelevant: ⁸C₃ = 8×7×6/(3×2×1) = 56 committees.']],
    shortcuts: ['For a row of n distinct objects, use n!; for repeated objects divide by each repeated factorial.', 'For a circle with distinct people, fix one person and arrange the remaining n−1: (n−1)!; check whether reflections count as the same.'],
    answers: [['Explain the difference between ⁿPᵣ and ⁿCᵣ, with an example.', 'A permutation assigns objects to ordered positions, so ⁿPᵣ = n!/(n−r)!. A combination selects a group without order, so ⁿCᵣ = n!/[r!(n−r)!]. For 5 people, assigning president and secretary gives 5P2 = 20, while selecting two representatives gives 5C2 = 10.'],['How many 2-letter arrangements can be made from A, B, C, D without repetition?', 'There are 4 choices for the first place and 3 for the second: 4P2 = 12.']],
    icons: ['shuffle','users','layers'],
    subtopics: [['Fundamental principle of counting','If a task has successive stages with n₁, n₂, … choices, multiply the stage counts. If choices depend on earlier stages, update the next count rather than reusing the original total.'],['Permutations: order matters','Arrange r distinct objects from n using n!/(n−r)!. For repeated letters, divide by factorials of the repeat counts to avoid counting identical arrangements more than once.'],['Combinations: order does not matter','Choose r from n with n!/[r!(n−r)!]. Use this for committees, teams and selections where swapping members does not create a new outcome.'],['Restrictions and circular arrangements','Treat an inseparable pair as a block for together conditions, subtract forbidden cases for “never together”, and fix one person in circular arrangements. Circular reflections are equivalent only when the problem says so.'],['Identical items and distributions','For selecting identical items under minimum/maximum limits, define the integer variables and count only allowed allocations. Distinguish indistinguishable objects from labelled recipients.']],
  },
  {
    id: 'qa-probability', title: 'Probability', order: 29, moduleNumber: 4, moduleName: 'Module 4: Counting and Probability',
    featured: ['q-qa-prob-01','q-qa-prob-02','q-qa-prob-1c-01'],
    labels: ['Sample space','Complement','Conditional'], formulas: ['P(E)=favourable / total','P(not E)=1−P(E)','P(A|B)=P(A∩B)/P(B)'],
    details: [['Count equally likely outcomes.', 'Use a consistent sample space.'],['Count the opposite event.', 'Often quicker for “at least one”.'],['Update the denominator.', 'Condition on the information already given.']],
    trap: 'Without replacement changes the next denominator and the composition; do not treat dependent draws as independent.',
    boardTrap: 'Without replacement changes the next denominator.',
    example: ['Two fair dice: probability their sum is 8?','Favourable pairs: (2,6),(3,5),(4,4),(5,3),(6,2).','5/36','Without replacement changes the next denominator and the composition; do not treat dependent draws as independent.'],
    worked: [['A fair die is rolled. Find the probability of a number greater than 4.', 'Outcomes 5 and 6 are favourable among six: P = 2/6 = 1/3.'],['A bag has 4 red and 3 blue counters. Two are drawn without replacement. Find P(exactly one red).', 'Favourable pairs = 4×3 = 12; all pairs = ⁷C₂ = 21. Hence P = 12/21 = 4/7.']],
    shortcuts: ['For “at least one”, calculate 1 − P(none) when the complement is simpler.', 'For mutually exclusive events add probabilities; for independent successive events multiply. State which condition applies.'],
    answers: [['State the addition rule for two events and explain the overlap term.', 'P(A∪B)=P(A)+P(B)−P(A∩B). The intersection is subtracted because outcomes common to both events are counted twice in the first two terms. If A and B are mutually exclusive, their intersection is zero.'],['A fair coin is tossed three times. Find the probability of at least one head.', 'The complement is no heads, which is one outcome out of eight. Therefore P(at least one head)=1−1/8=7/8.']],
    icons: ['target','repeat','scale'],
    subtopics: [['Classical probability and sample spaces','When outcomes are equally likely, probability is favourable outcomes divided by total outcomes. List or systematically count the sample space before selecting favourable cases.'],['Complement, union and exclusive events','P(Aᶜ)=1−P(A). For two events, P(A∪B)=P(A)+P(B)−P(A∩B); mutually exclusive events have no overlap.'],['Independent events and multiplication','For independent events, P(A∩B)=P(A)P(B). “With replacement” often preserves probabilities; “without replacement” generally makes later draws conditional.'],['Conditional probability','P(A|B)=P(A∩B)/P(B), provided P(B)>0. Rebuild the sample space using the condition B before counting favourable outcomes.'],['Dice, cards, balls and expected value','Use the correct total: 36 ordered outcomes for two dice, 52 cards in a standard deck, or the stated contents of a bag. Expected value is the sum of outcome × probability.']],
  },
  {
    id: 'qa-set-theory', title: 'Set Theory', order: 30, moduleNumber: 4, moduleName: 'Module 4: Counting and Probability',
    featured: ['q-qa-set-01','q-qa-set-02','q-qa-set-03'],
    labels: ['Union','Intersection','Complement'], formulas: ['|A∪B|=|A|+|B|−|A∩B|','A∩B: in both sets','|Aᶜ|=|U|−|A|'],
    details: [['Count in either set.', 'Subtract the overlap once.'],['Count shared members.', 'The overlap belongs to both sets.'],['Count outside a set.', 'The universal set U fixes the boundary.']],
    trap: 'In a two-set total, the intersection is counted twice by |A|+|B|; subtract it once before finding “neither”.',
    boardTrap: 'Subtract the overlap once before finding neither.',
    example: ['In a class, 24 study A, 18 study B and 7 study both. How many study either?','24 + 18 − 7.','35 students','In a two-set total, the intersection is counted twice by |A|+|B|; subtract it once before finding “neither”.'],
    worked: [['Out of 60 students, 32 like tea, 27 like coffee and 12 like both. How many like neither?', 'At least one = 32+27−12=47. Neither = 60−47=13.'],['In a group of 100, 55 know Excel, 40 know Python and 20 know both. How many know exactly one?', 'Excel only = 55−20=35; Python only = 40−20=20. Exactly one = 55.']],
    shortcuts: ['Fill the intersection first, then the “only” regions, and leave “neither” until last.', 'For three sets use inclusion–exclusion: add singles, subtract pairwise intersections, then add the triple intersection.'],
    answers: [['Derive the two-set inclusion–exclusion formula and state why the intersection is subtracted.', 'Adding |A| and |B| counts every member in exactly one set once and every member in both sets twice. The union should count each member once, so subtract |A∩B| once: |A∪B|=|A|+|B|−|A∩B|.'],['A universal set has 80 members and A has 29. Find the number outside A.', 'The complement has |U|−|A|=80−29=51 members.']],
    icons: ['layers','users','check'],
    subtopics: [['Sets, elements and notation','A set is a well-defined collection; x∈A means x belongs to A, and A⊆B means every member of A is also in B. The universal set U contains the members under discussion.'],['Union and intersection','A∪B contains members in A or B or both. A∩B contains members shared by both. Venn diagrams make overlap visible before arithmetic begins.'],['Complement and difference','Aᶜ contains members of U outside A. A−B contains members in A but not B; it is not generally the same as B−A.'],['Two-set counting','Use |A∪B|=|A|+|B|−|A∩B|. Derive only-A and only-B by subtracting the overlap, then find neither from the universal total.'],['Three-set inclusion–exclusion','For three sets, add all three sizes, subtract all three pairwise intersections and add the triple intersection back once. Track whether intersection counts are inclusive.']],
  },
  {
    id: 'qa-logarithms', title: 'Logarithms', order: 31, moduleNumber: 5, moduleName: 'Module 5: Algebra and Progressions',
    featured: ['q-qa-lg-01','q-qa-lg-02','q-qa-lg-03'],
    labels: ['Log laws','Digit count','Change of base'], formulas: ['log(ab)=log a+log b','floor(log)+1 digits','log b / log a'],
    details: [['Products add; powers drop.', 'Use the laws to expand or combine.'],['Characteristic = digits − 1.', 'Apply floor(log₁₀N)+1.'],['Rebuild from log 2, log 3.', 'logₐb = log b / log a.']],
    trap: 'Log arguments must be positive — reject x ≤ 0 roots.',
    boardTrap: 'Log arguments must be positive — reject x ≤ 0 roots.',
    example: ['Count the digits in 2⁵⁰.','50 × log 2 = 50 × 0.301 = 15.05.','16 digits','Log arguments must be positive — reject x ≤ 0 roots.'],
    worked: [['Evaluate log₃81.', 'Since 3⁴=81, log₃81=4.'],['Solve log₂(x−1)=3.', 'Convert to exponential form: x−1=2³=8, so x=9; it satisfies x>1.']],
    shortcuts: ['Rewrite values as powers of the same base before calculating; logₐ(aᵏ)=k.', 'Apply domain checks first: every logarithm argument must be positive and the base cannot be 1.'],
    answers: [['State and prove the product law of logarithms.', 'Let logₐx=m and logₐy=n, so x=aᵐ and y=aⁿ. Then xy=aᵐaⁿ=aᵐ⁺ⁿ, hence logₐ(xy)=m+n=logₐx+logₐy, for a>0, a≠1 and x,y>0.'],['Evaluate log₁₀0.01.', '0.01=10⁻², so log₁₀0.01=−2.']],
    icons: ['hash','trending-up','divide'],
    subtopics: [['Meaning and domain','logₐx is the exponent y for which aʸ=x. A valid real logarithm has a>0, a≠1 and x>0; these conditions must survive any equation-solving step.'],['Product, quotient and power laws','Products become sums, quotients become differences, and powers move in front: logₐ(xy)=logₐx+logₐy, logₐ(x/y)=logₐx−logₐy, logₐ(xʳ)=r logₐx.'],['Change of base','logₐb=logₖb/logₖa for any valid common base k. Base 10 and natural logarithms are convenient for calculator evaluation.'],['Equations and inequalities','Convert logarithmic equations to exponential form, then check the original domain. For a>1 logₐx increases; for 0<a<1 it decreases, so inequality direction depends on the base.'],['Characteristic and digit counts','For positive N, the integer part of log₁₀N helps determine the number of digits: digits = floor(log₁₀N)+1. Distinguish the characteristic from the mantissa when using common-log tables.']],
  },
  {
    id: 'qa-algebra', title: 'Algebra', order: 32, moduleNumber: 5, moduleName: 'Module 5: Algebra and Progressions',
    featured: ['q-qa-alg-01','q-qa-alg-02','q-qa-alg-03'],
    labels: ['Identity','Factorise','Substitution'], formulas: ['(a±b)²=a²±2ab+b²','a²−b²=(a−b)(a+b)','Evaluate f(x) by substitution'],
    details: [['Recognise a standard pattern.', 'Expand or factor without lengthy multiplication.'],['Write as a product.', 'Look for common factors and identities.'],['Replace the variable carefully.', 'Use brackets for negative values.']],
    trap: 'A minus sign belongs to the substituted value too: square the entire negative number using brackets.',
    boardTrap: 'Square a negative input with brackets.',
    example: ['Evaluate 49²−51².','(49−51)(49+51)=−2×100.','−200','A minus sign belongs to the substituted value too: square the entire negative number using brackets.'],
    worked: [['Simplify (x+3)²−(x−3)².', 'Expand or use difference of squares: [(x+3)−(x−3)][(x+3)+(x−3)]=6×2x=12x.'],['Evaluate x²+5x at x=−2.', 'Use brackets: (−2)²+5(−2)=4−10=−6.']],
    shortcuts: ['Before expanding, check whether the expression is a difference of squares or a perfect-square trinomial.', 'Substitute a convenient value when an identity or multiple-choice expression is independent of the variable.'],
    answers: [['Show that (a+b)²−(a−b)²=4ab.', 'Expand each square: a²+2ab+b² minus (a²−2ab+b²). The a² and b² terms cancel, leaving 4ab.'],['Factorise x²−16.', 'This is a difference of squares: x²−4²=(x−4)(x+4).']],
    icons: ['calculator','divide','sigma'],
    subtopics: [['Algebraic expressions and terms','A term combines a numerical coefficient with variables and powers. Collect only like terms, keeping the variable part identical, and apply operation order consistently.'],['Identities and expansion','Use (a+b)², (a−b)² and (a+b)(a−b) to expand or simplify efficiently. Brackets prevent sign errors when subtracting a whole expression.'],['Factorisation','Take out a common factor first, then test grouping, trinomials and standard identities. Factorisation exposes roots, cancellation opportunities and hidden structure.'],['Substitution and evaluation','Replace each variable with its full value in brackets, especially for negative numbers. Evaluate powers before addition and multiplication according to precedence.'],['Algebraic fractions and simplification','Factor numerator and denominator before cancelling common factors. Cancellation applies to factors, not terms joined by addition; state restrictions where a denominator could be zero.']],
  },
  {
    id: 'qa-linear-quadratic-equations', title: 'Linear Equations', order: 33, moduleNumber: 5, moduleName: 'Module 5: Algebra and Progressions',
    featured: ['q-qa-lin-1c-01','q-qa-lin-1c-02','q-qa-lin-1c-03'],
    labels: ['Balance','Elimination','Translate'], formulas: ['ax+b=c ⇒ x=(c−b)/a','Scale then add/subtract equations','Define unknowns from the wording'],
    details: [['Do the same operation to both sides.', 'Keep equality balanced.'],['Remove one variable.', 'Use a common coefficient, then solve.'],['Convert each fact to an equation.', 'Check the result in the original statement.']],
    trap: 'When multiplying or dividing an equation, apply the operation to every term on both sides; do not move a term without changing its sign.',
    boardTrap: 'Apply every operation to every term.',
    example: ['Solve 5x−7=18.','Add 7 to both sides, then divide by 5.','x=5','When multiplying or dividing an equation, apply the operation to every term on both sides; do not move a term without changing its sign.'],
    worked: [['Solve 3x+8=2x+15.', 'Subtract 2x and 8 from both sides: x=7. Check: 21+8=14+15=29.'],['Solve 2x+y=11 and x−y=1.', 'Add the equations: 3x=12, so x=4; substitute in x−y=1 to get y=3.']],
    shortcuts: ['For two equations, choose elimination when one variable has equal or opposite coefficients; it avoids fractions.', 'After finding variables, substitute into an original equation and answer the requested quantity, not automatically x.'],
    answers: [['Solve the system 3x+2y=16 and x+y=6 using elimination.', 'Multiply the second equation by 2: 2x+2y=12. Subtract it from the first to obtain x=4. Substitute into x+y=6 to get y=2. Verify both equations.'],['A number increased by 9 is 23. Find the number.', 'Let the number be x. Then x+9=23, so x=14.']],
    icons: ['list-ordered','divide','check'],
    subtopics: [['Linear equations in one variable','An equation states two expressions are equal. Apply inverse operations to both sides to isolate the unknown, maintaining equality at every step.'],['Linear equations in two variables','A pair of independent linear equations can be solved by substitution or elimination. The solution is the ordered pair satisfying both equations.'],['Word problems and variable definition','Name each unknown and translate every sentence into a relation. Digit problems use place value (10a+b); age and price problems need consistent units.'],['Ratios and proportions as equations','Cross-multiplication is valid when denominators are nonzero. For direct proportion y=kx; for inverse proportion xy=k, with k determined from a known pair.'],['Checking and interpreting solutions','Substitute values into the original equations and apply context restrictions. A negative length or a fractional count may signal an inadmissible root or a modelling error.']],
  },
  {
    id: 'qa-quadratic-equations', title: 'Quadratic Equations', order: 34, moduleNumber: 5, moduleName: 'Module 5: Algebra and Progressions',
    featured: ['q-qa-qe-01','q-qa-qe-02','q-qa-qe-03'],
    labels: ['Factorise','Formula','Discriminant'], formulas: ['ax²+bx+c=0','x=[−b±√(b²−4ac)]/(2a)','D=b²−4ac'],
    details: [['Find two factors or split the middle term.', 'Set each factor to zero.'],['Use when factorisation is not immediate.', 'Keep the ± and denominator 2a.'],['Classify real roots.', 'D>0 distinct; D=0 equal; D<0 none real.']],
    trap: 'The denominator is 2a, not 2; forgetting ± loses one root, and roots must be checked against the original context.',
    boardTrap: 'Divide by 2a and keep both roots.',
    example: ['Solve x²−5x+6=0.','(x−2)(x−3)=0.','x=2 or 3','The denominator is 2a, not 2; forgetting ± loses one root, and roots must be checked against the original context.'],
    worked: [['Solve 2x²−7x+3=0.', 'Factor: (2x−1)(x−3)=0, so x=1/2 or x=3.'],['For x²+4x+4=0, state the nature of its roots.', 'D=4²−4(1)(4)=0, so the equation has two equal real roots, both −2.']],
    shortcuts: ['If only the sum or product of roots is required, use α+β=−b/a and αβ=c/a instead of solving.', 'Set D=0 for equal roots; D≥0 for real roots. Apply the condition only after identifying a, b and c.'],
    answers: [['Solve x²−7x+10=0 and verify the roots.', 'Factor as (x−5)(x−2)=0, giving x=5 or x=2. Substitution makes each factor zero, so both satisfy the equation.'],['Find the discriminant and nature of roots of 3x²+2x+5=0.', 'D=2²−4(3)(5)=−56<0, so there are no real roots.']],
    icons: ['square-radical','divide','check'],
    subtopics: [['Standard form and factorisation','Write ax²+bx+c=0 with a≠0. When integer or rational factors are apparent, factorise and use the zero-product rule.'],['Quadratic formula','For any real-coefficient quadratic, x=[−b±√(b²−4ac)]/(2a). Carefully preserve signs and divide both numerator terms by 2a.'],['Discriminant and root nature','D=b²−4ac determines real roots: positive gives two distinct roots, zero gives a repeated root, and negative gives no real roots.'],['Sum and product of roots','For roots α and β, α+β=−b/a and αβ=c/a. These relations answer symmetric expressions without computing each root.'],['Applications and context checks','Translate area, product and motion statements into a quadratic, solve, then reject values that violate the original restrictions such as positive lengths or whole-number counts.']],
  },
  {
    id: 'qa-inequalities', title: 'Inequalities', order: 35, moduleNumber: 5, moduleName: 'Module 5: Algebra and Progressions',
    featured: ['q-qa-inq-01','q-qa-inq-02','q-qa-inq-03'],
    labels: ['Order rule','Sign flip','Interval test'], formulas: ['a<b ⇒ a+c<b+c','Multiply by negative ⇒ reverse sign','Test intervals around critical roots'],
    details: [['Add or subtract equally.', 'The inequality direction stays.'],['Multiply or divide by a negative.', 'Reverse < to > and vice versa.'],['Mark roots and sign intervals.', 'Use a test point in each interval.']],
    trap: 'Multiplication or division by a negative reverses the inequality; multiplying an inequality by an unknown-sign expression is unsafe.',
    boardTrap: 'Dividing by a negative reverses the sign.',
    example: ['Solve −3x<12.','Divide by −3 and reverse the sign.','x>−4','Multiplication or division by a negative reverses the inequality; multiplying an inequality by an unknown-sign expression is unsafe.'],
    worked: [['Solve 2x+5≤13.', 'Subtract 5: 2x≤8. Divide by positive 2: x≤4.'],['Solve (x−1)(x+2)>0.', 'Critical points are −2 and 1. The product is positive outside the roots, so x<−2 or x>1.']],
    shortcuts: ['Move all terms to one side and factor before drawing a number line for a quadratic inequality.', 'Use an open endpoint for < or > and a closed endpoint for ≤ or ≥; test one value in each interval.'],
    answers: [['Solve −2(3x−1)≥10 and show the sign change.', 'Expand: −6x+2≥10, so −6x≥8. Divide by −6 and reverse the direction: x≤−4/3.'],['Solve x²−9<0.', 'Factor: (x−3)(x+3)<0. The product is negative between the roots, giving −3<x<3.']],
    icons: ['scale','alert-triangle','check'],
    subtopics: [['Order properties','Adding or subtracting the same real quantity preserves order. Multiplying by a positive number preserves it; multiplying by a negative reverses it.'],['Linear inequalities','Solve like a linear equation while tracking the direction sign. Represent the solution as an interval or on a number line, with endpoint inclusion shown correctly.'],['Compound inequalities','For a<x≤b, perform the same operation across all three parts when valid. The result is an interval with one open and one closed endpoint.'],['Quadratic inequalities','Factor the expression, mark its real roots and test signs in the intervals they create. Include roots only for non-strict inequalities.'],['Comparing expressions safely','Do not multiply both sides by an expression of unknown sign without splitting cases. When comparing quantities, use their stated domains and check equality cases.']],
  },
  {
    id: 'qa-progressions', title: 'Progressions (AP GP HP)', order: 36, moduleNumber: 5, moduleName: 'Module 5: Algebra and Progressions',
    featured: ['q-qa-prog-01','q-qa-prog-02','q-qa-prog-1c-01'],
    labels: ['Arithmetic AP','Geometric GP','Harmonic HP'], formulas: ['Tₙ=a+(n−1)d; Sₙ=n/2[2a+(n−1)d]','Tₙ=arⁿ⁻¹; Sₙ=a(rⁿ−1)/(r−1)','Reciprocals of HP terms form an AP'],
    details: [['Constant difference d.', 'Linear change from term to term.'],['Constant ratio r.', 'Multiplicative growth or decay.'],['Take reciprocals.', 'The reciprocal sequence is an AP.']],
    trap: 'The number of terms is one more than the number of gaps; use n−1 in the nth-term formula.',
    boardTrap: 'Use n−1 gaps for the nth term.',
    example: ['Find the 12th term of 3, 7, 11, …','a=3, d=4; T₁₂=3+11×4.','47','The number of terms is one more than the number of gaps; use n−1 in the nth-term formula.'],
    worked: [['Find the sum of the first 10 terms of 2, 4, 6, …', 'a=2, d=2; T₁₀=20. S₁₀=10(2+20)/2=110.'],['Find the 8th term of the GP 3, 6, 12, …', 'a=3, r=2. T₈=3×2⁷=384.']],
    shortcuts: ['In an odd-length AP, the sum equals the number of terms times the middle term.', 'For a GP, check r=1 separately in finite-sum formulas; an infinite sum exists only when |r|<1.'],
    answers: [['Find the nth term and sum of the first n terms of an AP with first term a and common difference d.', 'The nth term is a+(n−1)d. Pairing first with last gives n/2 pairs of total 2a+(n−1)d, so Sₙ=n/2[2a+(n−1)d].'],['Find the common ratio and 6th term of 5, 10, 20, …', 'The common ratio is r=2. T₆=5×2⁵=160.']],
    icons: ['list-ordered','trending-up','repeat'],
    subtopics: [['Arithmetic progression: terms and sums','An AP has constant difference d. Its nth term is a+(n−1)d; the sum is n/2 times the first-plus-last pair, equivalently n/2[2a+(n−1)d].'],['Geometric progression: terms and sums','A GP has constant ratio r. Tₙ=arⁿ⁻¹; for r≠1, Sₙ=a(rⁿ−1)/(r−1). For |r|<1, the infinite sum is a/(1−r).'],['Harmonic progression','A sequence is an HP when its nonzero reciprocals form an AP. Convert to reciprocals, solve the arithmetic pattern and convert back.'],['Means: AM, GM and HM','For positive a,b, AM=(a+b)/2, GM=√ab and HM=2ab/(a+b), with AM≥GM≥HM. Equal-distance average speed is the harmonic mean.'],['Counting terms and applications','Use n=(last−first)/d+1 for a regularly spaced AP. Simple-interest amounts form an AP; repeated proportional growth and compound interest form a GP.']],
  },
]

export const QUANT_PHASE1C_TOPICS: PrepTopic[] = entries.map(makeTopic)
