// Original practice MCQs for Quant Phase 1D. Six each for the three new
// topics, plus three refresh questions for Geometry and Mensuration 2D.
import type { UniversalQuestion } from '../prepShared'
import { mcq, QA_SUBJECT_ID as S } from './aptitudeShared'

export const QUANT_PHASE1D_QUESTIONS: UniversalQuestion[] = [
  // Geometry (retained topic ID; two established questions remain featured).
  mcq({id:'q-qa-geo-1d-01',subjectId:S,topicId:'qa-geometry-trigonometry',q:'Each interior angle of a regular polygon is 156°. How many sides does it have?',options:['12','15','18','24'],answer:1,why:'The exterior angle is 180°−156°=24°. Since exterior angles total 360°, n=360/24=15.'}),
  mcq({id:'q-qa-geo-1d-02',subjectId:S,topicId:'qa-geometry-trigonometry',q:'Two similar triangles have corresponding sides in the ratio 3:5. If the smaller area is 27 cm², the larger area is:',options:['45 cm²','60 cm²','75 cm²','135 cm²'],answer:2,why:'Areas scale by the square of the side ratio: larger area=27×(5/3)²=75 cm².'}),
  mcq({id:'q-qa-geo-1d-03',subjectId:S,topicId:'qa-geometry-trigonometry',q:'A radius meets a tangent to a circle at the point of contact. The angle is:',options:['45°','60°','90°','180°'],answer:2,why:'A tangent is perpendicular to the radius at the point of contact, so the angle is 90°.'}),
  // Mensuration 2D.
  mcq({id:'q-qa-men2d-1d-01',subjectId:S,topicId:'qa-mensuration',q:'A rectangle measures 18 cm by 7 cm. What is its perimeter?',options:['25 cm','50 cm','126 cm','252 cm'],answer:1,why:'Perimeter=2(l+b)=2(18+7)=50 cm.'}),
  mcq({id:'q-qa-men2d-1d-02',subjectId:S,topicId:'qa-mensuration',q:'A trapezium has parallel sides 8 cm and 14 cm and height 5 cm. Find its area.',options:['45 cm²','50 cm²','55 cm²','110 cm²'],answer:2,why:'Area=½(8+14)×5=55 cm².'}),
  mcq({id:'q-qa-men2d-1d-03',subjectId:S,topicId:'qa-mensuration',q:'A ring has outer radius 7 cm and inner radius 5 cm. Its area is:',options:['12π cm²','24π cm²','49π cm²','74π cm²'],answer:1,why:'Ring area=π(7²−5²)=π(49−25)=24π cm².'}),
  // Mensuration 3D — new.
  mcq({id:'q-qa-men3d-01',subjectId:S,topicId:'qa-mensuration-3d',q:'A cylinder has radius 3 cm and height 8 cm. Find its volume.',options:['24π cm³','48π cm³','72π cm³','144π cm³'],answer:2,why:'V=πr²h=π×9×8=72π cm³.'}),
  mcq({id:'q-qa-men3d-02',subjectId:S,topicId:'qa-mensuration-3d',q:'A cone has radius 3 cm and vertical height 4 cm. Its volume is:',options:['9π cm³','12π cm³','18π cm³','36π cm³'],answer:1,why:'V=⅓πr²h=⅓×π×9×4=12π cm³.'}),
  mcq({id:'q-qa-men3d-03',subjectId:S,topicId:'qa-mensuration-3d',q:'Find the surface area of a sphere of radius 5 cm.',options:['25π cm²','50π cm²','100π cm²','125π cm²'],answer:2,why:'Sphere area=4πr²=4π×25=100π cm².'}),
  mcq({id:'q-qa-men3d-04',subjectId:S,topicId:'qa-mensuration-3d',q:'A cube has edge 4 cm. Its volume is:',options:['16 cm³','48 cm³','64 cm³','96 cm³'],answer:2,why:'Cube volume is edge cubed: V=a³=4³=64 cm³.'}),
  mcq({id:'q-qa-men3d-05',subjectId:S,topicId:'qa-mensuration-3d',q:'If every edge of a cube is doubled, its volume becomes how many times as large?',options:['2','4','6','8'],answer:3,why:'Volume scales as the cube of the linear factor: 2³=8.'}),
  mcq({id:'q-qa-men3d-06',subjectId:S,topicId:'qa-mensuration-3d',q:'Find the total surface area of a hemisphere of radius 3 cm, including its base.',options:['9π cm²','18π cm²','27π cm²','36π cm²'],answer:2,why:'Total area=curved 2πr² plus base πr²=3πr²=27π cm².'}),
  // Coordinate Geometry — new.
  mcq({id:'q-qa-coord-01',subjectId:S,topicId:'qa-coordinate-geometry',q:'Find the distance between (−1,2) and (2,6).',options:['4','5','6','7'],answer:1,why:'Differences are 3 and 4, so distance=√(3²+4²)=5.'}),
  mcq({id:'q-qa-coord-02',subjectId:S,topicId:'qa-coordinate-geometry',q:'Find the midpoint of (−4,3) and (2,9).',options:['(−1,6)','(1,6)','(−2,3)','(−1,3)'],answer:0,why:'Average coordinates separately: ((−4+2)/2,(3+9)/2)=(−1,6).'}),
  mcq({id:'q-qa-coord-03',subjectId:S,topicId:'qa-coordinate-geometry',q:'Find the slope of the line through (1,2) and (5,10).',options:['1/2','2','4','8'],answer:1,why:'m=(10−2)/(5−1)=8/4=2.'}),
  mcq({id:'q-qa-coord-04',subjectId:S,topicId:'qa-coordinate-geometry',q:'For the line y=3x−2, the slope and y-intercept are:',options:['3 and −2','−2 and 3','3 and 2','−3 and −2'],answer:0,why:'Compare with y=mx+c: m=3 and c=−2.'}),
  mcq({id:'q-qa-coord-05',subjectId:S,topicId:'qa-coordinate-geometry',q:'A horizontal line passes through (2,5). Its equation is:',options:['x=2','y=2','x=5','y=5'],answer:3,why:'Every point on the horizontal line has the same y-coordinate, so y=5.'}),
  mcq({id:'q-qa-coord-06',subjectId:S,topicId:'qa-coordinate-geometry',q:'Find the area of the triangle with vertices (0,0), (4,0) and (0,3).',options:['6','7','12','24'],answer:0,why:'The axes form a right triangle with legs 4 and 3: area=½×4×3=6 square units.'}),
  // Trigonometry — new topic; one existing heights-and-distances question moves here.
  mcq({id:'q-qa-trig-01',subjectId:S,topicId:'qa-trigonometry',q:'What is sin 30°?',options:['0','1/2','√2/2','√3/2'],answer:1,why:'The standard value is sin30°=1/2.'}),
  mcq({id:'q-qa-trig-02',subjectId:S,topicId:'qa-trigonometry',q:'What is cos 60°?',options:['0','1/2','√2/2','√3/2'],answer:1,why:'The standard value is cos60°=1/2.'}),
  mcq({id:'q-qa-trig-03',subjectId:S,topicId:'qa-trigonometry',q:'What is tan 45°?',options:['0','1/√3','1','√3'],answer:2,why:'At 45°, opposite and adjacent legs are equal, so tan45°=1.'}),
  mcq({id:'q-qa-trig-04',subjectId:S,topicId:'qa-trigonometry',q:'In a right triangle, the side opposite θ is 12 and the hypotenuse is 13. Find sin θ.',options:['5/13','12/13','5/12','13/12'],answer:1,why:'sinθ=opposite/hypotenuse=12/13.'}),
  mcq({id:'q-qa-trig-05',subjectId:S,topicId:'qa-trigonometry',q:'A 10 m ladder makes a 60° angle with level ground. How high up the wall does it reach?',options:['5 m','5√3 m','10√3 m','10 m'],answer:1,why:'The height is opposite 60° and the ladder is the hypotenuse: h=10sin60°=5√3 m.'}),
  mcq({id:'q-qa-trig-06',subjectId:S,topicId:'qa-trigonometry',q:'A 20 m tower is observed from a point 20 m away on level ground. The angle of elevation is:',options:['30°','45°','60°','90°'],answer:1,why:'tanθ=opposite/adjacent=20/20=1, so θ=45°.'}),
]
