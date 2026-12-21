// Original practice MCQs for Quant Phase 1C. Six per new topic; three
// refreshed questions for each reworked legacy topic. Existing IDs remain.
import type { UniversalQuestion } from '../prepShared'
import { mcq, QA_SUBJECT_ID as S } from './aptitudeShared'

export const QUANT_PHASE1C_QUESTIONS: UniversalQuestion[] = [
  // Permutations and Combinations — refreshed (q-qa-pc is reserved for Pipes).
  mcq({ id: 'q-qa-pnc-1c-01', subjectId: S, topicId: 'qa-permutations-combinations', q: 'From 7 people, how many ways can a chair and a secretary be selected if one person cannot hold both roles?', options: ['21','35','42','49'], answer: 2, why: 'The roles are distinct: 7 choices for chair and then 6 for secretary, so 7×6=42.' }),
  mcq({ id: 'q-qa-pnc-1c-02', subjectId: S, topicId: 'qa-permutations-combinations', q: 'How many distinct arrangements can be made from the letters of LEVEL?', options: ['20','30','60','120'], answer: 1, why: 'There are 5! arrangements, divided by 2! for the two Es and 2! for the two Ls: 120/4=30.' }),
  mcq({ id: 'q-qa-pnc-1c-03', subjectId: S, topicId: 'qa-permutations-combinations', q: 'How many 3-person committees can be selected from 8 people?', options: ['24','48','56','336'], answer: 2, why: 'Committee order does not matter: 8C3=8×7×6/(3×2×1)=56.' }),
  // Probability — refreshed.
  mcq({ id: 'q-qa-prob-1c-01', subjectId: S, topicId: 'qa-probability', q: 'Two fair dice are rolled. What is the probability that their sum is 8?', options: ['1/6','5/36','1/9','7/36'], answer: 1, why: 'Five ordered pairs sum to 8: (2,6),(3,5),(4,4),(5,3),(6,2), out of 36 equally likely pairs.' }),
  mcq({ id: 'q-qa-prob-1c-02', subjectId: S, topicId: 'qa-probability', q: 'A bag has 4 red and 3 blue counters. Two are drawn without replacement. What is the probability of exactly one red?', options: ['2/7','3/7','4/7','5/7'], answer: 2, why: 'Choose one red and one blue: 4×3=12 favourable pairs. Total pairs are 7C2=21, so the probability is 12/21=4/7.' }),
  mcq({ id: 'q-qa-prob-1c-03', subjectId: S, topicId: 'qa-probability', q: 'A standard deck is shuffled. Given that a drawn card is a face card, what is the probability it is a king?', options: ['1/13','1/4','1/3','4/13'], answer: 2, why: 'There are 12 face cards (J, Q, K) and 4 kings, so the conditional probability is 4/12=1/3.' }),
  // Set Theory — new topic.
  mcq({ id: 'q-qa-set-01', subjectId: S, topicId: 'qa-set-theory', q: 'In a group of 60, 32 study English, 27 study French and 12 study both. How many study neither?', options: ['11','13','15','19'], answer: 1, why: 'At least one =32+27−12=47. Neither =60−47=13.' }),
  mcq({ id: 'q-qa-set-02', subjectId: S, topicId: 'qa-set-theory', q: 'If |A|=18, |B|=14 and |A∩B|=5, find |A∪B|.', options: ['27','32','37','252'], answer: 0, why: 'Inclusion–exclusion gives |A∪B|=18+14−5=27.' }),
  mcq({ id: 'q-qa-set-03', subjectId: S, topicId: 'qa-set-theory', q: 'A universal set has 90 elements and set A has 36. How many elements are in A complement?', options: ['36','54','64','126'], answer: 1, why: '|Aᶜ|=|U|−|A|=90−36=54.' }),
  mcq({ id: 'q-qa-set-04', subjectId: S, topicId: 'qa-set-theory', q: 'In a class of 100, 55 know Excel, 40 know Python and 20 know both. How many know exactly one?', options: ['55','65','75','95'], answer: 0, why: 'Excel only=55−20=35; Python only=40−20=20. Exactly one=35+20=55.' }),
  mcq({ id: 'q-qa-set-05', subjectId: S, topicId: 'qa-set-theory', q: 'In a survey of 50 people, 28 like tea, 24 like coffee and 10 like both. How many like tea or coffee?', options: ['32','38','42','52'], answer: 2, why: 'The union counts the overlap once: 28+24−10=42.' }),
  mcq({ id: 'q-qa-set-06', subjectId: S, topicId: 'qa-set-theory', q: 'For any sets A and B, which expression counts elements in A but not in B?', options: ['A∩B','A∪B','A−B','B−A'], answer: 2, why: 'A−B contains members belonging to A and not to B; set difference is directional.' }),
  // Algebra — new topic.
  mcq({ id: 'q-qa-alg-01', subjectId: S, topicId: 'qa-algebra', q: 'Evaluate 49²−51².', options: ['−200','−100','100','200'], answer: 0, why: 'Use the difference of squares: (49−51)(49+51)=(−2)(100)=−200.' }),
  mcq({ id: 'q-qa-alg-02', subjectId: S, topicId: 'qa-algebra', q: 'Factorise x²−16.', options: ['(x−8)(x+2)','(x−4)(x+4)','(x−4)²','(x−16)(x+1)'], answer: 1, why: 'x²−16=x²−4²=(x−4)(x+4).'}),
  mcq({ id: 'q-qa-alg-03', subjectId: S, topicId: 'qa-algebra', q: 'If x=−2, what is x²+5x?', options: ['−14','−6','6','14'], answer: 1, why: 'Substitute with brackets: (−2)²+5(−2)=4−10=−6.' }),
  mcq({ id: 'q-qa-alg-04', subjectId: S, topicId: 'qa-algebra', q: 'Simplify (a+b)²−(a−b)².', options: ['2a²+2b²','4ab','2ab','4a²'], answer: 1, why: 'Expand and subtract: the a² and b² terms cancel, leaving 4ab.' }),
  mcq({ id: 'q-qa-alg-05', subjectId: S, topicId: 'qa-algebra', q: 'Simplify (x²−9)/(x−3), where x≠3.', options: ['x−3','x+3','x²+3','x−9'], answer: 1, why: 'Factor the numerator: (x−3)(x+3)/(x−3)=x+3, with x≠3.' }),
  mcq({ id: 'q-qa-alg-06', subjectId: S, topicId: 'qa-algebra', q: 'If a+b=10 and ab=21, find a²+b².', options: ['37','58','79','100'], answer: 1, why: 'a²+b²=(a+b)²−2ab=100−42=58.' }),
  // Linear Equations — split from legacy combined topic, ID retained.
  mcq({ id: 'q-qa-lin-1c-01', subjectId: S, topicId: 'qa-linear-quadratic-equations', q: 'Solve 5x−7=18.', options: ['3','4','5','6'], answer: 2, why: 'Add 7 to both sides: 5x=25, so x=5.' }),
  mcq({ id: 'q-qa-lin-1c-02', subjectId: S, topicId: 'qa-linear-quadratic-equations', q: 'Solve 2x+y=11 and x−y=1.', options: ['x=3,y=5','x=4,y=3','x=5,y=1','x=6,y=−1'], answer: 1, why: 'Add the equations to get 3x=12, so x=4. Then 4−y=1 gives y=3.' }),
  mcq({ id: 'q-qa-lin-1c-03', subjectId: S, topicId: 'qa-linear-quadratic-equations', q: 'A number and its successor sum to 41. What is the number?', options: ['19','20','21','22'], answer: 1, why: 'Let the number be n. Then n+(n+1)=41, so 2n=40 and n=20.' }),
  // Quadratic Equations — new topic, separated from the legacy combined content.
  mcq({ id: 'q-qa-qe-01', subjectId: S, topicId: 'qa-quadratic-equations', q: 'Solve x²−5x+6=0.', options: ['x=1 or 6','x=2 or 3','x=−2 or −3','x=−1 or −6'], answer: 1, why: 'Factor: (x−2)(x−3)=0, so x=2 or x=3.' }),
  mcq({ id: 'q-qa-qe-02', subjectId: S, topicId: 'qa-quadratic-equations', q: 'What is the discriminant of 3x²+2x+5=0?', options: ['−56','−16','16','64'], answer: 0, why: 'D=b²−4ac=2²−4(3)(5)=4−60=−56.' }),
  mcq({ id: 'q-qa-qe-03', subjectId: S, topicId: 'qa-quadratic-equations', q: 'The roots of x²−7x+10=0 are:', options: ['2 and 5','−2 and −5','1 and 10','−1 and −10'], answer: 0, why: 'Factor as (x−2)(x−5)=0, giving roots 2 and 5.' }),
  mcq({ id: 'q-qa-qe-04', subjectId: S, topicId: 'qa-quadratic-equations', q: 'For what value of k does x²−6x+k=0 have equal roots?', options: ['6','8','9','12'], answer: 2, why: 'Equal roots require D=0: 36−4k=0, hence k=9.' }),
  mcq({ id: 'q-qa-qe-05', subjectId: S, topicId: 'qa-quadratic-equations', q: 'If α and β are roots of x²−5x+6=0, find α²+β².', options: ['11','13','19','25'], answer: 1, why: 'α+β=5 and αβ=6, so α²+β²=(α+β)²−2αβ=25−12=13.' }),
  mcq({ id: 'q-qa-qe-06', subjectId: S, topicId: 'qa-quadratic-equations', q: 'The equation x²+4x+8=0 has:', options: ['two distinct real roots','two equal real roots','no real roots','one zero root'], answer: 2, why: 'D=16−32=−16<0, so there are no real roots.' }),
  // Inequalities — new topic.
  mcq({ id: 'q-qa-inq-01', subjectId: S, topicId: 'qa-inequalities', q: 'Solve −3x<12.', options: ['x<−4','x>−4','x<4','x>4'], answer: 1, why: 'Divide both sides by −3 and reverse the inequality: x>−4.' }),
  mcq({ id: 'q-qa-inq-02', subjectId: S, topicId: 'qa-inequalities', q: 'Solve 2x+5≤13.', options: ['x≤4','x≥4','x<9','x>9'], answer: 0, why: 'Subtract 5 to get 2x≤8; divide by positive 2: x≤4.' }),
  mcq({ id: 'q-qa-inq-03', subjectId: S, topicId: 'qa-inequalities', q: 'Solve (x−1)(x+2)>0.', options: ['−2<x<1','x<−2 or x>1','x≤−2 or x≥1','x>−2'], answer: 1, why: 'The product of the two factors is positive outside the roots −2 and 1, so x<−2 or x>1.' }),
  mcq({ id: 'q-qa-inq-04', subjectId: S, topicId: 'qa-inequalities', q: 'Solve x²−9≤0.', options: ['x≤−3','x≥3','−3≤x≤3','−3<x<3'], answer: 2, why: 'The quadratic is non-positive between its roots, including both roots because the inequality is ≤.' }),
  mcq({ id: 'q-qa-inq-05', subjectId: S, topicId: 'qa-inequalities', q: 'If 2<x≤5, which interval notation is correct?', options: ['[2,5]','(2,5]','[2,5)','(2,5)'], answer: 1, why: 'The lower bound 2 is excluded and the upper bound 5 is included, so the interval is (2,5].' }),
  mcq({ id: 'q-qa-inq-06', subjectId: S, topicId: 'qa-inequalities', q: 'If a<b and c<0, which statement is always true?', options: ['ac<bc','ac>bc','a+c>b+c','a/c>b/c'], answer: 1, why: 'Multiplication by a negative reverses order, so ac>bc.' }),
  // Progressions — refreshed.
  mcq({ id: 'q-qa-prog-1c-01', subjectId: S, topicId: 'qa-progressions', q: 'Find the 12th term of the AP 3, 7, 11, …', options: ['43','45','47','51'], answer: 2, why: 'a=3,d=4; T12=a+11d=3+44=47.' }),
  mcq({ id: 'q-qa-prog-1c-02', subjectId: S, topicId: 'qa-progressions', q: 'Find the sum of the first 10 terms of 2, 4, 6, …', options: ['100','110','120','200'], answer: 1, why: 'The tenth term is 20. S10=10(2+20)/2=110.' }),
  mcq({ id: 'q-qa-prog-1c-03', subjectId: S, topicId: 'qa-progressions', q: 'Find the 8th term of the GP 3, 6, 12, …', options: ['192','256','384','768'], answer: 2, why: 'a=3,r=2; T8=3×2⁷=384.' }),
]
