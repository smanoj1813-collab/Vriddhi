// Shared placement workshops. Example answers are fictional, not company questions.
import type { PrepSubject, PrepTopic, UniversalQuestion } from '../prepShared'
import { ALL_PROGRAMS, mcq, subs, topic } from './aptitudeShared'

type Workshop = {
  key: string
  title: string
  method: string
  situation: string
  approach: string
  example: string
  rehearsal: string
  choice: [prompt: string, options: string[], answer: number, explanation: string]
  check: [statement: string, correct: boolean, explanation: string]
}

export const careerSubjects: PrepSubject[] = []
export const careerTopics: Record<string, PrepTopic[]> = {}
export const careerQuestions: UniversalQuestion[] = []

function pack(subjectId: string, name: string, order: number, description: string, modules: [string, Workshop[]][]) {
  const lessons: PrepTopic[] = []
  for (const [index, [moduleName, workshops]] of modules.entries()) {
    for (const w of workshops) {
      const id = `${subjectId}-${w.key}`
      const [q, options, answer, why] = w.choice
      const [statement, correct, reason] = w.check
      const base = { subjectId, topicId: id }
      const questions = [
        mcq({ ...base, id: `q-${id}-choice`, q, options, answer, why }),
        mcq({ ...base, id: `q-${id}-check`, q: statement, options: ['True', 'False'], answer: correct ? 0 : 1, why: reason }),
      ]
      careerQuestions.push(...questions)
      const details = subs(id, [
        ['Situation', w.situation], ['Approach', w.approach],
        ['Example response', w.example], ['Rehearsal', w.rehearsal],
      ])
      lessons.push(topic({
        id, subjectId, title: w.title, order: lessons.length + 1, moduleNumber: index + 1, moduleName,
        difficulty: 'core', subtopicDetails: details, featuredQuestionIds: questions.map(q => q.id),
        explanationMd: [`# ${w.title}`, `**Practice framework:** ${w.method}`,
          ...details.map(d => `## ${d.title}\n\n${d.briefMd}`),
          '## Review your attempt', 'Use your own facts rather than memorising the example. Ask your partner to name one specific detail that worked and one change to try. Repeat the exercise with that change.',
        ].join('\n\n'),
        formulas: [{ id: `${id}-framework`, label: 'Response framework', formula: w.method, exampleQ: w.situation, exampleA: w.example }],
        tricks: [{ id: `${id}-tip`, title: 'What to remember', whenToUse: w.title, trick: why }],
        howToSolve: [
          { id: `${id}-prepare`, step: 'Plan your response', detail: w.approach, questionType: 'Role play' },
          { id: `${id}-review`, step: 'Rehearse and review', detail: w.rehearsal, questionType: 'Role play' },
        ],
      }))
    }
  }
  careerSubjects.push({
    id: subjectId, name, description, order, track: 'aptitude', stream: 'communication', programs: [...ALL_PROGRAMS],
    icon: 'MessagesSquare', topicCount: lessons.length, status: 'published',
  })
  careerTopics[subjectId] = lessons
}

pack('apt-soft-skills', 'Soft Skills', 104,
  'Practise workplace communication, teamwork and judgement through realistic role plays and peer feedback.', [
    ['Clear communication', [
      {
        key: "listen",
        title: "Active listening and clarification",
        method: "Listen → paraphrase → check",
        situation: "A teammate says the slides are wrong just before a presentation. Resist the urge to defend the deck. Find out whether the issue is accuracy, layout or a missed request.",
        approach: "Let them finish. Summarise the concern in neutral words and ask one precise question. Repeat any dates or quantities, then agree who will make and check the change.",
        example: "“I heard that the revenue slide uses the old figures. Is the chart on slide six the only one affected? I can replace it now. Could you compare it with the approved sheet before we present?”",
        rehearsal: "Ask a partner to describe a change with one missing detail. Summarise it in twenty seconds without proposing a fix. Ask them to identify anything you missed, then swap roles.",
        choice: ["Someone says the brief is unclear. What should you ask first?", ["Why did you ignore it?", "Can you finish anyway?", "Which part leaves you unsure what to deliver?", "Should I rewrite everything?"], 2, "An open, specific question identifies the gap before prescribing a solution."],
        check: ["Repeating every word is the only way to show that you listened.", false, "A short paraphrase followed by a check shows understanding and leaves room for correction."],
      },
      {
        key: "brief",
        title: "Concise spoken updates",
        method: "Outcome → risk → request",
        situation: "Your project lead has one minute before another call. You have completed the analysis but a missing approval could delay release. Decide what the listener must do next.",
        approach: "Open with what has changed. Name the risk and its consequence, then ask the person who can resolve it for one action by a specific time. Leave background available for questions.",
        example: "“The analysis is ready. We still need permission to use the survey chart. Without it, I’ll send a text-only draft at four. Could you confirm approval by three or tell me who can?”",
        rehearsal: "Record an update of thirty seconds. Play it once to a partner. Ask them to name the status, risk and requested decision. Rewrite only the part they could not identify.",
        choice: ["What is most useful at the end of a blocked status update?", ["A list of every meeting", "A named action and deadline", "An apology with no request", "A repeated project title"], 1, "An explicit request lets the listener act on the blocker."],
        check: ["A short update can include a fallback plan if a decision is delayed.", true, "A clear fallback explains the effect of delay without burying the request in background."],
      },
      {
        key: "writing",
        title: "Professional email and chat",
        method: "Subject → context → action",
        situation: "A faculty mentor needs to review a revised internship report. The previous version is still in the shared folder, and a vague message may send them to the wrong file.",
        approach: "Use a searchable subject, identify the exact document and specify the kind of review needed. Confirm the recipient can open the link and state a realistic response date.",
        example: "“Subject: Review requested by 6 June — internship report v3. Hello Professor, I revised the findings on pages 4–5. Could you check whether the chart supports the conclusion by 6 June? The link opens version 3. Thank you, Kavya.”",
        rehearsal: "Rewrite a message that only says “please check”. Ask a partner to locate the right document and explain the task without asking you for additional information.",
        choice: ["Which detail prevents feedback on an obsolete report?", ["A larger email signature", "An urgent flag", "A direct link to the named current version", "Copying the whole class"], 2, "Version and link identify exactly which document needs review."],
        check: ["An urgent flag replaces the need to state a deadline.", false, "Urgency does not specify when a reply is needed or what the reader should do."],
      },
      {
        key: "present",
        title: "Presenting a recommendation",
        method: "Claim → evidence → implication",
        situation: "Your audience must decide whether to extend library hours. You have one chart showing attendance during a short pilot, but no evidence about demand during holidays.",
        approach: "Start with a bounded recommendation. Explain the comparison behind one number, make the limitation explicit and ask for a decision that the available evidence can support.",
        example: "“I recommend another four-week evening pilot during term. Average visits after six rose from 18 to 31 per day. Both weeks were near exams, so we should also measure demand in a regular teaching week before committing to year-round hours.”",
        rehearsal: "Present one chart in forty-five seconds without reading its labels aloud. Ask a listener what the figures compare and what remains uncertain. Revise the headline if either is unclear.",
        choice: ["Which addition makes a claim of increased visits interpretable?", ["Another animation", "A longer title slide", "A stronger adjective", "Baseline and comparison periods"], 3, "A baseline and matching periods give a change meaning."],
        check: ["A short exam-week pilot proves demand throughout the year.", false, "Seasonal patterns may change attendance. State what the pilot measured and what it did not."],
      },
    ]],
    ['Working with others', [
      {
        key: "delegate",
        title: "Delegating and handing over work",
        method: "Owner → deliverable → acceptance check",
        situation: "Two volunteers think the other person is finalising registrations. The event starts tomorrow and the list needs to be complete before printing begins.",
        approach: "Agree on a single owner, a named output, a due time and a check for completion. Provide access to the working file and ask the owner to surface any conflict before accepting.",
        example: "“Ravi, can you own the final attendee list by 4 pm? Use the shared registration sheet, remove duplicates and flag missing names. I’ll verify the total at 4:15 and send it for printing. Do you have access and time?”",
        rehearsal: "Write a handover for an unfamiliar task. Give it to a partner who cannot see your notes. Ask them to repeat the expected output, deadline and verification step before starting.",
        choice: ["Which handover makes completion easiest to verify?", ["Submit a deduplicated list with the final count by four", "Handle registrations", "Help out when free", "Coordinate everything"], 0, "A checkable output plus a time makes ownership observable."],
        check: ["Assigning a task also requires checking that the owner has the resources to complete it.", true, "Missing access or capacity can make an otherwise clear assignment impossible."],
      },
      {
        key: "feedback",
        title: "Giving and receiving feedback",
        method: "Situation → behaviour → impact → request",
        situation: "A teammate has interrupted several customer calls. You need to protect the discussion without labelling their personality or embarrassing them in front of the group.",
        approach: "Speak privately. Describe a moment you observed, what happened next and the change you would like. Invite their perspective and agree on one behaviour to try next time.",
        example: "“On today’s call we started answering before the client finished describing the delay. We missed the revised date. Could we pause and confirm the question first next time? Was there something you were trying to clarify?”",
        rehearsal: "Practise giving feedback without using “always” or “never”. The receiver should paraphrase the request and ask for one example. Swap roles and check whether each request is actionable.",
        choice: ["Which opening focuses on observable behaviour?", ["You are careless", "You never listen", "During the review you spoke over two questions", "You lack commitment"], 2, "A specific event can be discussed without assigning motives."],
        check: ["Accepting feedback means agreeing with every interpretation immediately.", false, "You can acknowledge an observation, ask for evidence and discuss a different interpretation respectfully."],
      },
      {
        key: "conflict",
        title: "Resolving disagreement",
        method: "Interests → shared criteria → test",
        situation: "One teammate wants a polished demo. Another wants more testing before submission. Both have valid concerns and there is only one afternoon left.",
        approach: "Separate the proposed solutions from the interests behind them. Establish a shared minimum requirement, compare the remaining options against it and agree when to reconsider.",
        example: "“We both need a demo that works at three. Let’s run the payment and login checks first. If both pass by two, we can use the last hour for visuals. If either fails, we’ll fix it and show the simpler version.”",
        rehearsal: "Choose two competing plans for an event. Give each partner a different priority. Agree on one measurable criterion and a fallback before choosing a plan. Explain what each person conceded.",
        choice: ["What is a constructive first step when two proposals clash?", ["Identify the outcomes each person needs", "Vote before hearing concerns", "Choose the louder speaker", "Avoid making a decision"], 0, "Interests reveal possible compromises that fixed positions obscure."],
        check: ["A trial with an agreed review point can resolve uncertainty.", true, "A reversible test lets the group compare evidence instead of debating predictions indefinitely."],
      },
      {
        key: "inclusion",
        title: "Inclusive meetings and group discussions",
        method: "Invite → connect → summarise",
        situation: "A rapid group discussion is dominated by two speakers. A quieter member has posted a useful cost estimate in chat but the group has not considered it.",
        approach: "Refer to the contribution by name, offer the author a chance to expand without pressure and connect the point to the pending decision. Provide a written route for later corrections.",
        example: "“Asha’s note puts transport at ₹4,000, which changes our budget. Asha, would you like to explain the estimate, or shall I read your note? Let’s compare both venues using the same cost categories.”",
        rehearsal: "Run a four-person discussion for five minutes. Rotate the facilitator. Track whose ideas were credited and whether the summary includes a dissenting view as well as the decision.",
        choice: ["How can a facilitator include a written contribution?", ["Ignore chat until after voting", "Require an immediate speech", "Credit it and offer the author a choice to elaborate", "Repeat it as your own"], 2, "Credit and choice let the idea enter discussion without putting its author on the spot."],
        check: ["Silence in a meeting always means agreement.", false, "People may need time, context or another channel to respond. Invite confirmation before closing."],
      },
    ]],
    ['Professional judgement', [
      {
        key: "priority",
        title: "Prioritising competing deadlines",
        method: "Deadline → dependency → trade-off",
        situation: "A client correction is due at noon, a colleague is blocked on your data and a report is due tomorrow. Only two hours remain before lunch.",
        approach: "List consequences and dependencies, estimate effort and reserve time for checking. If the workload cannot fit, propose what will move instead of silently missing a deadline.",
        example: "“I’ll send the verified figures in ten minutes so the team can start. I’ll then correct the client file and check it before noon. I’ve moved the report draft to this afternoon. Does that conflict with another dependency?”",
        rehearsal: "Make a two-hour plan with three tasks and one interruption. Ask a partner to move a deadline forward. Revise the plan aloud and name the person who needs an update first.",
        choice: ["Two urgent commitments cannot both be met. What should happen next?", ["Promise both anyway", "Wait until one is late", "Raise the conflict early and propose a revised order", "Start the easiest without informing anyone"], 2, "An early trade-off gives stakeholders time to change scope or add support."],
        check: ["A short task that unblocks several colleagues can deserve early attention.", true, "A dependency can create more total delay than the time needed to remove it."],
      },
      {
        key: "adapt",
        title: "Adapting to a change of scope",
        method: "Confirm change → assess impact → reset plan",
        situation: "Your presentation is shortened from fifteen minutes to five on the morning of a review. Trying to deliver every slide faster would make the decision harder to follow.",
        approach: "Confirm the decision the audience still needs to make. Keep the recommendation, strongest supporting evidence and main risk. Move secondary analysis into a reference document.",
        example: "“With five minutes, I’ll cover the recommendation, one comparison and the main delivery risk. The cost breakdown is in the appendix. Is approval still the goal, or should I use the time to collect feedback?”",
        rehearsal: "Cut a two-minute explanation to forty seconds. Ask a listener what changed between versions and whether the shorter one still gives enough information for the intended decision.",
        choice: ["What should guide cuts when speaking time shrinks?", ["Slide creation order", "Which slide has the most colours", "Keeping every sentence", "The decision the audience needs to make"], 3, "Purpose determines which evidence is essential."],
        check: ["Moving detail to an appendix can preserve access without crowding the talk.", true, "A reference section supports questions while protecting time for the main recommendation."],
      },
      {
        key: "empathy",
        title: "Handling a dissatisfied customer",
        method: "Acknowledge → verify → follow up",
        situation: "A customer has been charged twice according to a bank notification. You can check the transaction record but cannot personally authorise a refund.",
        approach: "Acknowledge the inconvenience without guessing the cause. Use the approved private channel for the minimum reference information. Explain the next check and when you will report back.",
        example: "“I understand why the second notification is worrying. I’ll check both references through our support portal. I can’t confirm a refund yet, but I will update you by 4 pm even if the bank’s review is still open.”",
        rehearsal: "Role-play a customer who asks for an immediate guarantee. Practise setting a boundary while still offering a concrete next step. Ask the customer to repeat what you actually promised.",
        choice: ["Which commitment is within the support agent’s stated control?", ["Guarantee bank approval", "Provide an update by four", "Promise an instant refund", "Guarantee no future errors"], 1, "The agent controls the update, not the bank’s decision."],
        check: ["An agent should request a customer’s one-time password to investigate a duplicate charge.", false, "Never ask for an authentication code. Use authorised transaction references and secure support procedures."],
      },
      {
        key: "ownership",
        title: "Accountability after a mistake",
        method: "Disclose → correct → prevent",
        situation: "You sent a totals sheet with a duplicated row to the project group. A colleague may already be using the figure to prepare a client quotation.",
        approach: "Tell affected people which version is wrong and what decisions to pause. Correct the source, verify downstream changes and introduce a check that catches the same failure next time.",
        example: "“Please pause quotes based on sheet v2. I duplicated one entry and overstated the total by ₹2,400. I have corrected v3 and asked Neha to check it. I’ll confirm the revised total by two and add a duplicate-ID check.”",
        rehearsal: "Draft a correction message in four sentences. Ask a partner which file they would stop using, what they should do now and how they will know the replacement is reliable.",
        choice: ["What is the immediate priority when an incorrect figure may still be used?", ["Quietly rename the file", "Wait for a complaint", "Warn affected users and identify the wrong version", "Delete all project notes"], 2, "A targeted warning prevents further decisions based on the error."],
        check: ["A prevention step should address the cause of the mistake.", true, "A duplicate check targets the observed failure more directly than a general promise to be careful."],
      },
    ]],
  ])

pack('apt-interview-prep', 'Interview Prep', 105,
  'Prepare for campus interviews with sample responses, behavioural questions, case practice and a timed mock. Adapt examples to your own experience.', [
    ['Preparing for the role', [
      {
        key: "role",
        title: "Researching a role and employer",
        method: "Requirement → evidence → question",
        situation: "Before an analyst interview you see three requirements: checking data quality, explaining findings and working with clients. You have course projects but no paid experience.",
        approach: "Mark each requirement as demonstrated, transferable or not yet practised. Attach a real example to each demonstrated skill. Verify employer information from public material and prepare one question about a gap.",
        example: "“The role mentions checking weekly reports. In my survey project I checked missing responses and reconciled totals before presenting them. I have not owned a client report yet. How does the team review a new analyst’s first report?”",
        rehearsal: "Choose a real job description. Underline three action verbs, add one verifiable example beside each and write one question that cannot be answered by rereading the listing.",
        choice: ["Which preparation most directly connects experience to a role?", ["Memorise the company slogan", "List every course taken", "Guess the interviewer’s preferences", "Map each core duty to evidence"], 3, "The mapping identifies both relevant experience and gaps to address."],
        check: ["An academic project can demonstrate a job skill if its context is stated honestly.", true, "A clear example of real work is useful without misrepresenting coursework as employment."],
      },
      {
        key: "intro",
        title: "Tell me about yourself",
        method: "Present focus → proof → role fit",
        situation: "The interviewer opens with a broad introduction request. You have about a minute to make your background relevant without reading the entire résumé aloud.",
        approach: "Name your current focus, give one concrete example and explain how it connects to the work being discussed. End at a natural point so the interviewer can ask for more detail.",
        example: "“I’m finishing a commerce degree and I enjoy tracing discrepancies in financial records. For our campus event I reconciled ticket receipts with deposits and helped resolve three missing entries. That experience drew me to the reconciliation work in this accounts role.”",
        rehearsal: "Record a sixty-second introduction using your own evidence. Remove any claim you cannot explain in a follow-up. Ask a peer which skill and which role they remember afterward.",
        choice: ["What most strengthens a claim of attention to detail?", ["A specific discrepancy you found and corrected", "Repeating the adjective", "A longer greeting", "A list of unrelated hobbies"], 0, "An example demonstrates the behaviour behind the claim."],
        check: ["A strong introduction must include every line of the résumé.", false, "Select relevant evidence and save extra detail for follow-up questions."],
      },
      {
        key: "resume",
        title: "Defending a résumé and portfolio",
        method: "Claim → contribution → verification",
        situation: "An interviewer points to a résumé bullet saying your group “improved processing time by 30%”. They ask how you measured it and what you personally did.",
        approach: "Define the baseline, comparison method and your exact contribution. Separate team results from individual actions. If the number is not documented, replace it with an accurate qualitative statement.",
        example: "“We timed the same sample of forms before and after adding validation. Mean handling time fell from ten minutes to seven. I wrote the validation rules and a teammate ran the timing study. The 30% figure applies to that sample.”",
        rehearsal: "Pick three résumé bullets. For each, answer “How do you know?”, “What did you do?” and “What was the limitation?” Remove confidential details before showing any work sample.",
        choice: ["Which calculation supports a reduction from ten minutes to seven?", ["Three divided by seven", "Ten divided by three", "Three divided by ten", "Seven divided by ten"], 2, "The reduction is measured against the original ten-minute baseline."],
        check: ["A team result should always be described as an individual achievement.", false, "Credit the team outcome and distinguish the work you personally performed."],
      },
      {
        key: "motivation",
        title: "Why this organisation and role?",
        method: "Specific work → personal link → contribution",
        situation: "You are applying to several employers. The interviewer asks why this particular position interests you rather than why you need a job in general.",
        approach: "Use one verified detail from the job description or public work. Connect it to an experience that shaped your interest and name a contribution you could make at entry level.",
        example: "“The vacancy combines customer calls with weekly issue analysis. During our college help-desk rotation I grouped recurring queries and drafted a short FAQ. I would like to apply that habit here and learn how the team prioritises recurring issues.”",
        rehearsal: "Prepare two answers for different roles. Exchange the employer names. If the content still fits both without any change, add a more specific responsibility and personal connection.",
        choice: ["What makes a motivation answer credible?", ["An invented company award", "Unqualified praise", "A verified role detail linked to real experience", "A memorised generic paragraph"], 2, "A concrete link explains why this work is a plausible next step."],
        check: ["It is better to admit uncertainty than invent a fact about the employer.", true, "A thoughtful question can show preparation without making an unsupported claim."],
      },
    ]],
    ['Behavioural interviews', [
      {
        key: "star",
        title: "Behavioural answers using STAR",
        method: "Situation → task → action → result",
        situation: "A recruiter asks for a time you solved a problem with a tight deadline. You remember a registration issue at an event but tend to spend the whole answer explaining the background.",
        approach: "Give the setting and your responsibility briefly. Spend most of the answer describing choices you made. End with a verifiable outcome and a lesson you would apply next time.",
        example: "“An hour before our event, two guest lists disagreed. I was responsible for check-in. I matched registration IDs, separated unmatched records and asked the organiser to confirm them. We opened on time with one approved list. Next time I would schedule the comparison a day earlier.”",
        rehearsal: "Answer a behavioural prompt in ninety seconds. A partner should write down your responsibility, two actions and the outcome. Repeat the answer if they can identify only the team’s actions.",
        choice: ["Which sentence best illustrates the action in STAR?", ["The event was on Friday", "We had a deadline", "I compared both lists using registration IDs", "The doors opened on time"], 2, "The action is the concrete intervention, not the setting or the result."],
        check: ["A result can be observable even when no percentage is available.", true, "Opening on time or securing approval can be verified without inventing a metric."],
      },
      {
        key: "setback",
        title: "Discussing mistakes and learning",
        method: "Mistake → repair → changed practice",
        situation: "The interviewer asks about a failure. Choose a real example you can discuss without disclosing confidential information or shifting responsibility to someone else.",
        approach: "State the decision you got wrong and its consequence. Explain how you repaired the immediate problem and show how a later task benefited from a changed habit.",
        example: "“I underestimated how long survey approvals would take and we lost a day of collection. I explained the delay and reorganised the remaining sessions. On the next project I built in an approval checkpoint before scheduling participants, and we started as planned.”",
        rehearsal: "Tell the story once without using the word “we” for your own decisions. Then restore team credit where appropriate. Ask a peer to identify what changed after the mistake.",
        choice: ["Which ending provides evidence of learning?", ["Say it was entirely another person’s fault", "Claim you never make mistakes", "Describe how the revised process worked later", "Skip the consequence"], 2, "A later application demonstrates a change in behaviour."],
        check: ["A disguised strength is always more convincing than an honest setback.", false, "A specific, proportionate mistake with corrective action gives the interviewer evidence of accountability."],
      },
      {
        key: "team",
        title: "Leadership without formal authority",
        method: "Shared goal → influence → outcome",
        situation: "A fresher interview asks for leadership experience, but you have never held an official title. Consider a project where you helped others coordinate work or reach agreement.",
        approach: "Explain the problem, how you invited input and the action others agreed to take. Show what changed for the group rather than relying on a title or claiming sole credit.",
        example: "“Our project files had conflicting names and two people edited different drafts. I asked the team what was causing confusion and proposed a shared tracker. We agreed on one owner per section. The next review used one current draft and no one had to merge duplicate files.”",
        rehearsal: "Prepare a follow-up answer to “What if someone disagreed?” Include one idea from a teammate that improved the plan and explain how you incorporated it into the final approach.",
        choice: ["Which detail best shows influence without authority?", ["You had the longest title", "You attended every class", "The team adopted a process after discussing concerns", "You worked alone"], 2, "Agreement and changed behaviour show influence without relying on formal power."],
        check: ["A leadership example requires an official managerial title.", false, "Taking initiative and helping a group coordinate can demonstrate leadership in a student project."],
      },
      {
        key: "strength",
        title: "Strengths and development areas",
        method: "Skill → example → improvement routine",
        situation: "A panel asks for one strength and one area you are improving. Avoid a list of adjectives or a rehearsed weakness that gives no evidence of self-awareness.",
        approach: "Choose a strength related to the job and demonstrate it briefly. For development, identify a specific behaviour, what you are doing differently and a way to assess progress.",
        example: "“I’m good at finding inconsistencies in spreadsheets. I caught a duplicate invoice in our project ledger. I’m working on explaining results more briefly. I now practise a one-minute summary and ask a classmate to repeat the main recommendation.”",
        rehearsal: "Choose one skill to improve over the next two weeks. Record a baseline attempt, schedule three practice sessions and define what a better attempt would look like to an observer.",
        choice: ["What makes a development plan measurable?", ["A promise to improve someday", "A defined behaviour and a repeatable check", "A longer list of adjectives", "A claim of perfection"], 1, "A repeatable check lets the candidate show progress over time."],
        check: ["It is useful to distinguish a skill you are building from one you already perform independently.", true, "Accurate self-assessment helps the interviewer understand training needs and current capability."],
      },
    ]],
    ['Panel practice and follow-up', [
      {
        key: "project",
        title: "Project walkthrough and technical follow-ups",
        method: "Problem → design choice → test → limitation",
        situation: "A panel asks you to explain a final-year project to both a technical reviewer and a manager. They want to understand what you built and how you checked it.",
        approach: "Begin with the user’s problem. Explain one design choice and an alternative you rejected. Describe a test, the observed result and a limitation that would matter outside the classroom.",
        example: "“Our attendance tool flagged duplicate entries using student ID and date. We chose that pair because names were not unique. I tested two students with the same name and a repeated entry for one ID. It handled both, but we still need session IDs for multiple classes on one day.”",
        rehearsal: "Draw the input, processing step and output on paper. Ask a partner to change one assumption. Explain which part of the design would break and how you would test a revision.",
        choice: ["Which test checks whether names are safe identifiers?", ["Two different students with the same name", "A longer report title", "A faster keyboard", "A different font"], 0, "The test challenges the assumption that each name identifies only one student."],
        check: ["Describing a known limitation can demonstrate engineering judgement.", true, "A clear limitation shows that you understand the boundary of the tested design."],
      },
      {
        key: "case",
        title: "Estimation and case interviews",
        method: "Clarify → estimate → check → recommend",
        situation: "An interviewer asks how many lunches a campus café should prepare tomorrow. No historical data is supplied. The interviewer wants to see your reasoning, not a lucky guess.",
        approach: "Clarify the population and time period. State assumptions and units before multiplying. Check capacity, vary one assumption and identify the real data you would request before acting.",
        example: "“Assume 2,000 students on campus, half buy lunch and one in five of those choose this café. That gives 200 lunches. If the share falls to 15%, it becomes 150. I’d check weekday sales and prepare in batches if the kitchen can respond quickly.”",
        rehearsal: "Estimate demand for another service in two minutes. Ask a partner to change your largest assumption by a quarter. Recalculate and explain whether the recommendation would change.",
        choice: ["At 2,000 students, 50% buying lunch and a 15% café share, what is the estimate?", ["300 lunches", "1,000 lunches", "150 lunches", "15 lunches"], 2, "Multiply 2,000 by 0.50 and then by 0.15."],
        check: ["An estimate should be presented as a verified sales figure even when assumptions were invented for practice.", false, "Assumptions must be labelled and checked against actual data before making operational decisions."],
      },
      {
        key: "terms",
        title: "Discussing compensation and availability",
        method: "Clarify components → state constraints → confirm",
        situation: "A recruiter quotes an annual package and asks whether you can join next week. You have final exams and do not yet know how much of the package is fixed or variable.",
        approach: "Ask for the written breakdown of fixed pay, variable conditions, benefits and location. Give an accurate earliest start date and request time to review terms rather than agreeing under pressure.",
        example: "“Thank you for explaining the offer. Could you share the fixed and variable components and the conditions for the incentive? My final exam is on 18 June, so I can start on 21 June. Would that fit the team’s schedule?”",
        rehearsal: "Compare two fictional offers with different fixed and performance-linked amounts. Write down guaranteed pay, uncertain pay and start-date constraints. Practise asking about one unclear condition.",
        choice: ["Which detail helps compare guaranteed compensation?", ["Maximum bonus alone", "Fixed annual pay on the same basis", "The job title alone", "The office floor"], 1, "A like-for-like comparison separates fixed compensation from conditional payments."],
        check: ["A maximum performance incentive is guaranteed take-home income.", false, "Eligibility and payout depend on the terms. Deductions and benefits can also affect take-home pay."],
      },
      {
        key: "close",
        title: "Mock interview, closing questions and follow-up",
        method: "Rehearse → ask → reflect → follow up",
        situation: "A ten-minute practice interview is ending. The panel invites questions and has already explained the hiring timeline. Use the remaining time to understand how success is measured.",
        approach: "Ask one question that builds on the conversation. Thank the panel, note the agreed next step and send a brief follow-up through the stated channel if appropriate. Record feedback privately for your next attempt.",
        example: "“You mentioned that new analysts review weekly exceptions. What would good performance look like in the first three months?” Afterward: “Thank you for explaining the review process. The discussion about exception reports reinforced my interest. I look forward to the next step you outlined.”",
        rehearsal: "Run a timed mock: one minute for introduction, three for behaviour, three for a project, two for follow-ups and one to close. Have the interviewer score relevance, evidence and clarity from one to five and suggest one revision.",
        choice: ["Which closing question helps clarify performance expectations?", ["What is the company name?", "Can we repeat everything?", "What would success look like in the first three months?", "Can I skip the review process?"], 2, "A question about outcomes reveals expectations and builds on the role discussion."],
        check: ["When the recruiter gives a timeline, repeated daily reminders are the best default.", false, "Respect the stated timeline and contact channel. A concise check-in after the expected date is more appropriate."],
      },
    ]],
  ])
