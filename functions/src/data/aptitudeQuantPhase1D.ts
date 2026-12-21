// Phase 1D: Quantitative Aptitude master topics 37–41.
// Geometry and Mensuration 2D retain their established IDs; the former
// bundled records are split without dropping their old question IDs.
import type { PrepTopic } from '../prepShared'
import { subs, topic, QA_SUBJECT_ID } from './aptitudeShared'

const S = QA_SUBJECT_ID

type Spec = {
  id: string; title: string; order: number; featured: string[]
  labels: [string,string,string]; formulas: [string,string,string]
  boardTrap: string; why: string; core: string[]; worked: [string,string][]
  shortcuts: string[]; answers: [string,string][]; subtopics: [string,string][]
  audience?: PrepTopic['audience']
}
function makeTopic(s: Spec): PrepTopic {
  const [c1,c2,c3] = s.labels
  const explanationMd = `# ${s.title}\n\n![${s.title} Diagram](${s.id}.webp)\n\nThis topic is easiest when the sketch and the question are treated as one model. Mark the givens, show the relationship, choose a suitable formula, and only then substitute values. The board below is a compact reference; the worked solutions and briefs extend each card to the common exam situations.\n\n### Reading the board\n- **Card 1 — ${c1}**: identify the relevant quantities and write their relationship before calculation.\n- **Card 2 — ${c2}**: use the matching formula or construction; preserve units and the correct geometric meaning.\n- **Card 3 — ${c3}**: check the result against the figure, scale or boundary condition.\n- **Exam trap (bottom strip)**: ${s.boardTrap}\n\n### Why it matters\n${s.why}\n\n### Core method\n${s.core.map((x,i)=>`${i+1}. ${x}`).join('\n')}\n\n### Make the setup reliable\nDraw a clean, labelled sketch, but do not assume it is to scale. Distinguish the quantities that look similar: radius from diameter, height from slant height, an angle from its complement, or a coordinate difference from a coordinate itself. Keep exact values such as square roots and π through the working; round only if the question asks for an approximation. If the result is an area or volume, write its squared or cubed unit. A brief check against the shape and the stated dimensions often exposes a wrong formula faster than redoing the arithmetic. The subtopic briefs give a sequence from definition to application, while the board’s three cards summarise the setup, calculation and verification.\n\n### Worked solutions\n1. **${s.worked[0][0]}** ${s.worked[0][1]}\n2. **${s.worked[1][0]}** ${s.worked[1][1]}\n\n### Shortcuts and error traps\n- ${s.shortcuts[0]}\n- ${s.shortcuts[1]}\n- ${s.boardTrap}\n\n### Exam-style descriptive questions (with model answers)\n**Q1 (4 marks): ${s.answers[0][0]}**\n*Model answer:* ${s.answers[0][1]}\n\n**Q2 (2 marks): ${s.answers[1][0]}**\n*Model answer:* ${s.answers[1][1]}\n\n### Past-paper note\nThese are original practice-standard questions based on general aptitude patterns. No past-paper, university or company-specific question claim is made.\n`
  return topic({
    id:s.id, subjectId:S, title:s.title, moduleNumber:6,
    moduleName:'Module 6: Geometry & Mensuration', order:s.order,
    difficulty:'core', examFrequency:'high', featuredQuestionIds:s.featured,
    ...(s.audience ? { audience:s.audience } : {}),
    subtopicDetails:subs(s.id,s.subtopics), explanationMd,
    formulas:s.labels.map((label,i)=>({
      id:`f-${s.id}-${i+1}`, label, formula:s.formulas[i],
      exampleQ:s.worked[i%2][0], exampleA:s.worked[i%2][1],
    })),
    tricks:[
      {id:`t-${s.id}-1`,title:'Sketch before substituting',trick:s.shortcuts[0],whenToUse:`Before solving a ${s.title} problem.`},
      {id:`t-${s.id}-2`,title:'Check the boundary or unit',trick:s.shortcuts[1],whenToUse:'When the result depends on dimensions, angle or scale.'},
    ],
    howToSolve:[
      {id:`h-${s.id}-1`,step:'Step 1: Draw and label',detail:'Translate the wording into a labelled diagram or coordinate model; mark known values and the requested quantity.',questionType:'All question types'},
      {id:`h-${s.id}-2`,step:'Step 2: Select a relation',detail:`Use ${s.labels[0]} to identify the setup and ${s.labels[1]} to carry out the main calculation.`,questionType:'Routine and word problems'},
      {id:`h-${s.id}-3`,step:'Step 3: Verify interpretation',detail:'Check the diagram, units, signs and domain; make sure the final value answers exactly what was asked.',questionType:'All question types'},
    ],
  })
}

export const QUANT_PHASE1D_TOPICS: PrepTopic[] = [
  makeTopic({
    id:'qa-geometry-trigonometry',title:'Geometry',order:37,
    featured:['q-qa-geo-02','q-qa-geometry-trigonometry-apply','q-qa-geo-1d-01'],
    labels:['Angle rules','Triangle relations','Circle theorems'],
    formulas:['Polygon sum=(n−2)180°','a²+b²=c²','Centre angle=2×inscribed'],
    boardTrap:'Match corresponding vertices before writing ratios.',
    why:'Geometry questions reward a correct diagram and a short chain of deductions. The useful placement toolkit is compact: angle relationships, triangle similarity and congruence, Pythagoras, and a few circle theorems. Each rule applies only when its conditions are met, so identify parallel lines, a right angle, equal sides, or a common chord explicitly before using it.',
    core:['Mark parallel, perpendicular and equal-length information on the sketch.','Choose the theorem that links the known angle or side to the requested value.','Substitute carefully and verify the result satisfies the triangle or polygon constraints.'],
    worked:[['Each interior angle of a regular polygon is 150°. Find its number of sides.','The exterior angle is 180°−150°=30°. Since exterior angles total 360°, n=360°/30°=12.'],['A right triangle has legs 5 cm and 12 cm. Find the hypotenuse.','By Pythagoras, c²=5²+12²=169, so c=13 cm.']],
    shortcuts:['For a regular polygon, exterior angle=360°/n; it is often faster than solving the interior-angle sum.','Similar-triangle side ratios are linear, but their area ratio is the square of that ratio.'],
    answers:[['State the interior-angle sum for an n-sided polygon and find the sum for a decagon.','Triangulating an n-gon from one vertex creates n−2 triangles, so the interior-angle sum is (n−2)×180°. For n=10, the sum is 8×180°=1440°.'],['Two angles of a triangle are 48° and 67°. Find the third angle.','The angles sum to 180°, so the third angle is 180°−48°−67°=65°.']],
    audience:['pg','tech'],
    subtopics:[
      ['Lines, angles and polygons','Angles on a straight line total 180° and around a point 360°. With parallel lines, alternate and corresponding angles are equal; co-interior angles sum to 180°. An n-gon has interior-angle sum (n−2)180°.'],
      ['Triangle properties','Triangle angles total 180°; an exterior angle equals the sum of the two remote interior angles. Classify the triangle and identify right angles or equal sides before selecting a theorem.'],
      ['Similarity and congruence','Similar triangles have equal corresponding angles and proportional sides; their area ratio is the square of the side ratio. Congruence establishes equal corresponding sides and angles.'],
      ['Pythagoras and special triangles','In a right triangle a²+b²=c². Memorised triples such as 3-4-5 and 5-12-13 avoid unnecessary roots; 30-60-90 and 45-45-90 triangles have fixed side ratios.'],
      ['Circle theorems','The angle at the centre is twice the angle at the circumference on the same arc; the angle in a semicircle is 90°. A radius is perpendicular to a tangent at its point of contact.'],
    ],
  }),
  makeTopic({
    id:'qa-mensuration',title:'Mensuration 2D',order:38,
    featured:['q-qa-men-01','q-qa-men2d-1d-01','q-qa-men2d-1d-02'],
    labels:['Perimeter','Area','Circle sector'],
    formulas:['Rectangle P=2(l+b)','Triangle A=½bh','Sector A=(θ/360)πr²'],
    boardTrap:'Perimeter uses linear; area uses square units.',
    why:'Plane mensuration converts a labelled 2D sketch into length around a boundary or area inside it. The exam trap is mixing a perimeter with an area formula, or adding overlapping regions twice. Split composite shapes into familiar pieces, or subtract a cut-out from a containing shape, and carry the unit through every step.',
    core:['Sketch the outline and label lengths, radii, perpendicular heights and angles.','Choose perimeter for boundary length and area for a flat region; split or subtract composite shapes.','Substitute the same unit throughout and state the final unit as linear or squared.'],
    worked:[['A rectangle is 12 cm by 7 cm. Find its perimeter and area.','P=2(12+7)=38 cm; A=12×7=84 cm². These quantities use different formulas and units.'],['A 90° sector has radius 8 cm. Find its area in terms of π.','A=(90/360)π(8²)=16π cm².']],
    shortcuts:['For a path around a rectangle, subtract the inner rectangle area from the outer area rather than adding four strips.','For a sector, use θ/360 of the full-circle area and circumference; retain π until the end.'],
    answers:[['Give the area formulas for a rectangle and a triangle and identify the units.','For a rectangle A=length×breadth; for a triangle A=½×base×perpendicular height. If lengths are in centimetres, both areas are in cm².'],['Find the circumference of a circle with radius 7 cm.','C=2πr=14π cm, or 44 cm when π=22/7.']],
    subtopics:[
      ['Perimeter and composite boundaries','Perimeter is the total boundary length. Add only exposed edges in a composite figure; internal shared edges do not belong to the outside perimeter.'],
      ['Areas of polygons','Rectangle lb, square s², triangle ½bh, parallelogram bh and trapezium ½(a+b)h. Height must be perpendicular to the chosen base.'],
      ['Circles and rings','Circumference is 2πr and area is πr². A ring between radii R and r has area π(R²−r²); distinguish radius from diameter.'],
      ['Sectors and arcs','A sector with central angle θ has area θ/360×πr² and arc length θ/360×2πr. Use the same angle units and preserve π until simplification.'],
      ['Paths and shaded regions','Find a composite or shaded area by adding non-overlapping pieces or subtracting a cut-out. For uniform-width paths, compare the outer and inner dimensions explicitly.'],
    ],
  }),
  makeTopic({
    id:'qa-mensuration-3d',title:'Mensuration 3D',order:39,
    featured:['q-qa-men-02','q-qa-mensuration-apply','q-qa-men3d-01'],
    labels:['Volume','Surface area','Scale factor'],
    formulas:['Cylinder V=πr²h','Sphere SA=4πr²','Length×k ⇒ volume×k³'],
    boardTrap:'Distinguish curved from total area; volume uses cubic units.',
    why:'Three-dimensional mensuration asks what a solid can hold, how much material covers it, or how a shape changes when its dimensions scale. Identify the solid and the requested quantity first: curved surface, total surface, or volume. Recasting conserves volume, not surface area, and similar solids scale by the cube of their linear ratio.',
    core:['Draw the solid and distinguish radius, vertical height and slant height.','Select volume, curved area or total area according to the wording.','Check cubic versus squared units; use equal volumes for melting and recasting.'],
    worked:[['A cylinder has radius 3 cm and height 8 cm. Find its volume.','V=πr²h=π×9×8=72π cm³.'],['A sphere of radius 6 cm is recast into spheres of radius 2 cm. How many are formed?','The volume ratio is (6/2)³=27, so 27 smaller spheres are formed.']],
    shortcuts:['For similar solids, volume ratio is the cube of the linear ratio; common factors π often cancel in recasting questions.','For a cylinder, a label around the curved wall needs 2πrh; a closed can needs 2πr(r+h).'],
    answers:[['State the volume and total surface area of a cylinder of radius r and height h.','The volume is πr²h. The total surface area includes two circular ends and the curved wall: 2πr²+2πrh=2πr(r+h).'],['A cube has edge 4 cm. Find its volume.','V=a³=4³=64 cm³.']],
    subtopics:[
      ['Prisms, cuboids and cubes','A prism volume equals base area×height. A cuboid has volume lbh and total area 2(lb+bh+hl); a cube of edge a has volume a³ and total area 6a².'],
      ['Cylinders','Volume is πr²h, curved area 2πrh and total area 2πr(r+h). Read “label around” as curved area and “closed surface” as total area.'],
      ['Cones and pyramids','A cone volume is ⅓πr²h and curved area πrl, where slant length l=√(r²+h²). A pyramid has one-third the volume of a prism with the same base and height.'],
      ['Spheres and hemispheres','A sphere has volume 4/3πr³ and area 4πr². A hemisphere has volume 2/3πr³, curved area 2πr² and total area 3πr² including its base.'],
      ['Scaling, capacity and recasting','If all lengths scale by k, area scales by k² and volume by k³. For melting/recasting, equate the original and final volumes; convert cm³ to litres by dividing by 1000.'],
    ],
  }),
  makeTopic({
    id:'qa-coordinate-geometry',title:'Coordinate Geometry',order:40,
    featured:['q-qa-coord-01','q-qa-coord-02','q-qa-coord-03'],
    labels:['Distance','Midpoint','Slope'],
    formulas:['d=√((Δx)²+(Δy)²)','M=((x₁+x₂)/2,(y₁+y₂)/2)','m=(y₂−y₁)/(x₂−x₁)'],
    boardTrap:'Subtract in the same order; vertical-line slope is undefined.',
    why:'Coordinate geometry translates a picture into ordered pairs and algebra. Most placement problems use the distance formula, midpoint, slope, collinearity or a line equation. Plotting the points roughly helps identify horizontal and vertical changes, but compute from the coordinates rather than relying on a sketch drawn out of scale.',
    core:['Write each point as (x,y) and calculate horizontal and vertical differences consistently.','Choose distance, midpoint or slope based on what the question requests.','Check signs and special cases: equal x gives a vertical line; equal y gives a horizontal line.'],
    worked:[['Find the distance between (1,2) and (4,6).','Δx=3 and Δy=4, so d=√(3²+4²)=5 units.'],['Find the midpoint of (−2,5) and (6,1).','Average coordinates separately: ((−2+6)/2,(5+1)/2)=(2,3).']],
    shortcuts:['Recognise 3-4-5 and other Pythagorean triples before simplifying a distance root.','Parallel non-vertical lines have equal slopes; perpendicular non-vertical slopes multiply to −1. Handle horizontal/vertical lines separately.'],
    answers:[['State the distance and midpoint formulas for two points and identify their geometric meanings.','For A(x₁,y₁), B(x₂,y₂), distance is √((x₂−x₁)²+(y₂−y₁)²), by Pythagoras. The midpoint is ((x₁+x₂)/2,(y₁+y₂)/2), the coordinate-wise average.'],['Find the slope between (2,3) and (6,11).','m=(11−3)/(6−2)=8/4=2.']],
    subtopics:[
      ['Cartesian plane and quadrants','A point is (x,y): x is the horizontal coordinate and y vertical. Signs identify the quadrant; points on the axes have one coordinate equal to zero.'],
      ['Distance and midpoint','Distance follows Pythagoras: √((x₂−x₁)²+(y₂−y₁)²). The midpoint averages x-coordinates and y-coordinates separately.'],
      ['Slope and line relationships','Slope m=(y₂−y₁)/(x₂−x₁), the vertical change per horizontal change. Equal slopes mean parallel lines; negative reciprocal slopes mean perpendicular non-vertical lines.'],
      ['Equation of a straight line','Point-slope form is y−y₁=m(x−x₁); slope-intercept form is y=mx+c. A vertical line is x=a and cannot be written with a finite slope.'],
      ['Collinearity and coordinate area','Three points are collinear when their triangle area is zero or their slopes agree. The determinant/shoelace formula gives triangle area and handles signed coordinates.'],
    ],
  }),
  makeTopic({
    id:'qa-trigonometry',title:'Trigonometry',order:41,
    featured:['q-qa-geo-01','q-qa-trig-01','q-qa-trig-02'],
    labels:['Right-triangle ratios','Identity','Elevation'],
    formulas:['sin=opp/hyp; cos=adj/hyp','sin²θ+cos²θ=1','tanθ=height/distance'],
    boardTrap:'Name sides from the angle; elevation uses the horizontal.',
    why:'Trigonometry links angles to side ratios, so it is a natural tool for right triangles and heights-and-distances questions. Identify the reference angle before naming the sides. In an elevation problem, draw the horizontal line at the observer and place the vertical height opposite the angle; the tangent ratio often connects the height and horizontal distance directly.',
    core:['Mark the reference angle and label opposite, adjacent and hypotenuse.','Choose sine, cosine or tangent from the known and required sides; use identities to simplify.','For heights and distances, draw the horizontal baseline and keep units consistent.'],
    worked:[['A right triangle has opposite side 6 and hypotenuse 10. Find sin θ.','sin θ=opposite/hypotenuse=6/10=3/5.'],['From 20 m away, the angle of elevation to a tower top is 45°. Find its height above the observer.','tan 45°=h/20=1, so h=20 m.']],
    shortcuts:['Memorise the 30°, 45° and 60° sine/cosine values; tan is sin divided by cos.','For a 45° elevation, height equals horizontal distance; for 30° or 60°, use 1/√3 or √3.'],
    answers:[['Define sine, cosine and tangent for an acute angle in a right triangle.','Relative to θ, sin θ=opposite/hypotenuse, cos θ=adjacent/hypotenuse and tan θ=opposite/adjacent. The labels depend on the chosen reference angle.'],['A 10 m ladder makes a 60° angle with level ground. Find the vertical height it reaches.','The ladder is the hypotenuse, so height=10 sin60°=10×√3/2=5√3 m.']],
    subtopics:[
      ['Angles and trigonometric ratios','For an acute angle in a right triangle, sin=opposite/hypotenuse, cos=adjacent/hypotenuse and tan=opposite/adjacent. Name sides relative to the reference angle.'],
      ['Standard values','Know sine and cosine at 0°, 30°, 45°, 60° and 90°. Tan θ=sin θ/cos θ; tan 90° is undefined because cos 90°=0.'],
      ['Identities and complementary angles','The core identity is sin²θ+cos²θ=1; also 1+tan²θ=sec²θ where defined. For acute angles, sin(90°−θ)=cosθ and tan(90°−θ)=cotθ.'],
      ['Solving right triangles','Use SOH-CAH-TOA to select a ratio, isolate the unknown and verify the answer is consistent with the angle (for example, the side opposite an acute angle is shorter than the hypotenuse).'],
      ['Heights and distances','Angle of elevation is measured upward from a horizontal; depression is downward from a horizontal and equals the corresponding alternate interior angle. Draw the right triangle before using tan, sine or cosine.'],
    ],
  }),
]
