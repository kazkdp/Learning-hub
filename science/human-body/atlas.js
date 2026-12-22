/* My Body – the atlas (atlas.js): every part the app teaches, once.
   The pictures (body-art.js), the puzzles, the voice and the Body Explorer all read from here, so a better
   drawing can replace a worse one later as long as the ids stay the same.

   Each part: id, name (the one word used for it, always the same: RULES.md and the plan's "One name per part"),
   art ('the' or 'a': "Tap the nose." / "Tap a hand." for parts we have two of), views it can be seen in,
   where (the tip after a miss: where to look, never the answer), and the year it first comes in.
   Words with two meanings (back, palm, calf, chest, pupil) come later and always with the picture. */
(function () {
  'use strict';

  const P = (id, name, art, views, where, band, extra) => Object.assign({ id, name, art, views, where, band }, extra || {});

  const PARTS = [
    // the big parts (Reception)
    P('head', 'head', 'the', ['front', 'back'], 'Look at the very top of the body.', 'eyfs'),
    P('arm', 'arm', 'an', ['front', 'back'], 'Look at the sides of the body, between the shoulder and the hand.', 'eyfs'),
    P('hand', 'hand', 'a', ['front', 'back'], 'Look at the end of an arm.', 'eyfs'),
    P('leg', 'leg', 'a', ['front', 'back'], 'Look at the bottom half of the body.', 'eyfs'),
    P('foot', 'foot', 'a', ['front', 'back'], 'Look at the very bottom of the body.', 'eyfs'),
    P('tummy', 'tummy', 'the', ['front'], 'Look at the middle of the body, at the front.', 'eyfs'),
    // the face (Reception)
    P('eye', 'eye', 'an', ['face', 'seeing'], 'Look at the top half of the face.', 'eyfs', { whereBy: { seeing: 'Look at the face on the right.', seeingDark: 'Look at the face on the right.' } }),
    P('nose', 'nose', 'the', ['face', 'chest', 'chestIn', 'openChest'], 'Look at the middle of the face.', 'eyfs'),
    P('ear', 'ear', 'an', ['face', 'front', 'back'], 'Look at the sides of the head.', 'eyfs'),
    // Year 1 (the National Curriculum's own list: neck, elbows, knees, teeth…)
    P('neck', 'neck', 'the', ['front', 'back', 'face', 'bloodFig'], 'Look between the head and the shoulders.', 'y1'),
    P('shoulder', 'shoulder', 'a', ['front', 'back', 'skeleton'], 'Look at the top of an arm.', 'y1'),
    P('elbow', 'elbow', 'an', ['front', 'back', 'skeleton', 'arm', 'armBent'], 'Look half-way down an arm, where it bends.', 'y1'),
    P('knee', 'knee', 'a', ['front', 'back', 'skeleton'], 'Look half-way down a leg, where it bends.', 'y1'),
    P('chest', 'chest', 'the', ['front'], 'Look at the top of the body, below the neck.', 'y1'),
    P('teeth', 'teeth', 'the', ['face', 'mouth'], 'Look inside the mouth.', 'y1', { job: 'bite and chew food' }),
    P('back', 'back', 'the', ['back'], 'This is the body from behind. Look at the middle.', 'y1'),
    // hands and feet (Year 1)
    P('finger', 'finger', 'a', ['hand', 'palm'], 'Look at the long thin parts at the top of the hand.', 'y1'),
    P('thumb', 'thumb', 'the', ['hand', 'palm'], 'Look at the short, thick finger at the side.', 'y1'),
    P('nail', 'nail', 'a', ['hand'], 'Look at the very ends of the fingers.', 'y1'),
    P('knuckle', 'knuckle', 'a', ['hand'], 'Look where the fingers join the hand.', 'y1'),
    P('palm', 'palm', 'the', ['palm'], 'Look at the middle of the inside of the hand.', 'y1'),
    P('wrist', 'wrist', 'the', ['hand', 'palm', 'front', 'bloodFig'], 'Look where the hand joins the arm.', 'y1'),
    P('toe', 'toe', 'a', ['foot'], 'Look at the front end of the foot.', 'y1'),
    P('toenail', 'toenail', 'a', ['foot'], 'Look at the very end of the big toe.', 'y1'),
    P('heel', 'heel', 'the', ['foot', 'back'], 'Look at the back of the foot.', 'y1'),
    P('ankle', 'ankle', 'the', ['foot', 'front'], 'Look where the foot joins the leg.', 'y1'),
    P('sole', 'sole', 'the', ['foot'], 'Look at the bottom of the foot, the part you stand on.', 'y1'),
    // the whole face (Year 2)
    P('chin', 'chin', 'the', ['face'], 'Look at the very bottom of the face.', 'y2'),
    P('cheek', 'cheek', 'a', ['face'], 'Look at the sides of the face, below the eyes.', 'y2'),
    P('forehead', 'forehead', 'the', ['face'], 'Look above the eyes.', 'y2'),
    P('eyebrow', 'eyebrow', 'an', ['face', 'eye', 'eyeBright', 'eyeDim'], 'Look just above the eyes.', 'y2', { whereBy: { eye: 'Look at the very top of the picture.', eyeBright: 'Look at the very top of the picture.', eyeDim: 'Look at the very top of the picture.' } }),
    P('eyelash', 'eyelashes', 'the', ['face'], 'Look at the edge of the eye.', 'y2'),
    P('lips', 'lips', 'the', ['face', 'mouth'], 'Look round the edge of the mouth.', 'y2'),
    // more of the body (Year 2)
    P('bottom', 'bottom', 'the', ['back'], 'This is the body from behind. Look just above the legs.', 'y2'),
    P('calf', 'calf', 'a', ['back'], 'This is the body from behind. Look at the back of a leg, below the knee.', 'y2'),
    P('hip', 'hip', 'a', ['front', 'skeleton'], 'Look at the sides of the body, at the top of the legs.', 'y2'),
    P('thigh', 'thigh', 'a', ['front'], 'Look at the top part of a leg.', 'y2'),
    P('shin', 'shin', 'a', ['front'], 'Look at the front of a leg, below the knee.', 'y2'),
    // inside the mouth (Year 1) and the kinds of teeth (Year 4). Teeth jobs are said as "these teeth …".
    P('tongue', 'tongue', 'the', ['mouth'], 'Look inside the mouth, behind the teeth.', 'y1', { job: 'moves the food round and helps you swallow' }),
    P('gums', 'gums', 'the', ['mouth'], 'Look where the teeth grow out of.', 'y1'),
    P('incisor', 'incisor', 'an', ['teeth', 'toothkinds'], 'Look at the very front of the mouth.', 'y4', { plural: 'incisors', job: 'cut and bite food', teeth: true }),
    P('canine', 'canine', 'a', ['teeth', 'toothkinds'], 'Look at the pointed teeth, next to the front teeth.', 'y4', { plural: 'canines', job: 'tear food', teeth: true }),
    P('premolar', 'premolar', 'a', ['teeth', 'toothkinds'], 'Look between the pointed teeth and the big back teeth.', 'y4', { plural: 'premolars', job: 'crush and grind food', teeth: true }),
    P('molar', 'molar', 'a', ['teeth', 'toothkinds'], 'Look at the big teeth at the very back.', 'y4', { plural: 'molars', job: 'crush and grind food', teeth: true }),
    // the food's journey (Year 4); one name for each part, always the same (oesophagus is the food pipe)
    P('mouth', 'mouth', 'the', ['face', 'inside', 'chest', 'chestIn', 'openChest'], 'Look at the bottom half of the face.', 'eyfs', { job: 'chews the food and makes it wet with spit' }),
    P('oesophagus', 'oesophagus', 'the', ['inside'], 'Look at the thin tube that goes down from the mouth. It is the food pipe.', 'y4', { job: 'squeezes the food down to the stomach' }),
    P('stomach', 'stomach', 'the', ['inside'], 'Look at the bag on the right of the picture, under the ribs.', 'y4', { job: 'churns the food and mixes it with juices' }),
    P('liver', 'liver', 'the', ['inside'], 'Look at the big dark part on the left of the picture, under the ribs.', 'y4', { job: 'makes bile, which helps to break down fat' }),
    P('smallIntestine', 'small intestine', 'the', ['inside', 'bloodFig'], 'Look at the long, coiled tube in the middle of the tummy.', 'y4', { job: 'takes the goodness from the food into the blood' }),
    P('largeIntestine', 'large intestine', 'the', ['inside'], 'Look at the wide tube that goes round the edge, like a frame.', 'y4', { job: 'takes water back out of what is left' }),
    P('rectum', 'rectum', 'the', ['inside'], 'Look near the end of the tube, at the bottom.', 'y7', { job: 'holds the waste until you go to the toilet' }),
    P('anus', 'anus', 'the', ['inside'], 'Look at the very end of the tube.', 'y7', { job: 'lets the waste out of the body when you go to the toilet' }),
    // the lining of the small intestine (KS3)
    P('villus', 'villus', 'a', ['villi'], 'Look at one of the finger shapes.', 'y8', { plural: 'villi' }),
    P('bloodVessel', 'blood vessel', 'the', ['villi'], 'Look at the red tube along the bottom.', 'y8'),
    // the skeleton (Year 3): plain names first. noun 'bone' makes the questions "Which bone…?"
    P('skull', 'skull', 'the', ['skeleton'], 'Look at the very top of the skeleton.', 'y3', { noun: 'bone', job: 'protects the brain', jobCard: 'protecting the brain' }),
    P('jaw', 'jaw', 'the', ['skeleton'], 'Look at the bottom of the skull, where the bottom teeth are.', 'y3', { noun: 'bone', job: 'holds the bottom teeth and moves when you chew', jobCard: 'holding the bottom teeth' }),
    P('backbone', 'backbone', 'the', ['skeleton'], 'Look down the middle, below the ribs.', 'y3', { noun: 'bone', job: 'holds the body up', jobCard: 'holding the body up' }),
    P('ribs', 'ribs', 'the', ['skeleton', 'chest', 'chestIn'], 'Look at the curved bones round the chest.', 'y3', { noun: 'bone', many: true, job: 'protect the heart and lungs', jobCard: 'protecting the heart and lungs' }),
    P('collarbone', 'collarbone', 'a', ['skeleton'], 'Look at the top of the chest, going out to the shoulder.', 'y3', { noun: 'bone' }),
    P('pelvis', 'pelvis', 'the', ['skeleton'], 'Look at the wide bones at the hips.', 'y3', { noun: 'bone', job: 'holds up the top of the body and joins the legs to it', jobCard: 'joining the legs to the body' }),
    P('upperArmBone', 'upper arm bone', 'an', ['skeleton', 'arm', 'armBent'], 'Look between the shoulder and the elbow.', 'y3', { noun: 'bone' }),
    P('forearmBones', 'forearm bones', 'the', ['skeleton', 'arm', 'armBent'], 'Look between the elbow and the wrist.', 'y3', { noun: 'bone', many: true }),
    P('handBones', 'hand bones', 'the', ['skeleton'], 'Look at the end of an arm.', 'y3', { noun: 'bone', many: true }),
    P('thighBone', 'thigh bone', 'a', ['skeleton'], 'Look between the hip and the knee. It is the longest bone.', 'y3', { noun: 'bone', job: 'holds up the weight of the body', jobCard: 'holding up the weight of the body' }),
    P('kneecap', 'kneecap', 'a', ['skeleton'], 'Look at the small round bone at the front of the knee.', 'y3', { noun: 'bone', job: 'protects the front of the knee', jobCard: 'protecting the front of the knee' }),
    P('shinBones', 'shin bones', 'the', ['skeleton'], 'Look between the knee and the ankle.', 'y3', { noun: 'bone', many: true }),
    P('footBones', 'foot bones', 'the', ['skeleton'], 'Look at the very bottom of the skeleton.', 'y3', { noun: 'bone', many: true }),
    // the science names of the bones (KS3)
    P('humerus', 'humerus', 'a', ['armNames', 'skeleton', 'arm', 'armBent', 'skeletonChest'], 'Look between the shoulder and the elbow.', 'y7', { noun: 'bone' }),
    P('radius', 'radius', 'the', ['armNames', 'arm', 'armBent'], 'Look at the forearm bone on the thumb side, where the biceps joins it.', 'y7', { noun: 'bone' }),
    P('ulna', 'ulna', 'the', ['armNames', 'arm', 'armBent'], 'Look at the forearm bone that makes the point of the elbow.', 'y7', { noun: 'bone' }),
    P('femur', 'femur', 'a', ['skeleton', 'skeletonLegs'], 'Look between the hip and the knee.', 'y7', { noun: 'bone' }),
    P('tibia', 'tibia', 'a', ['skeleton', 'skeletonLegs'], 'Look at the thick bone between the knee and the ankle, on the inside.', 'y7', { noun: 'bone' }),
    P('fibula', 'fibula', 'a', ['skeleton', 'skeletonLegs'], 'Look at the thin bone between the knee and the ankle, on the outside.', 'y7', { noun: 'bone' }),
    P('sternum', 'sternum', 'the', ['skeleton', 'skeletonChest'], 'Look down the middle of the chest, where the ribs join.', 'y7', { noun: 'bone' }),
    P('clavicle', 'clavicle', 'a', ['skeleton', 'skeletonChest'], 'Look at the top of the chest, going out to the shoulder.', 'y7', { noun: 'bone' }),
    P('scapula', 'scapula', 'a', ['skeleton', 'skeletonChest', 'arm', 'armBent'], 'Look at the flat bone behind the top of the ribs, by the shoulder.', 'y7', { noun: 'bone' }),
    P('vertebrae', 'vertebrae', 'the', ['skeleton', 'skeletonChest'], 'Look at the small bones down the middle.', 'y7', { noun: 'bone', many: true }),
    // the muscles (Year 3; the pairs and the science names at KS3)
    P('shoulderMuscle', 'shoulder muscle', 'a', ['muscles'], 'Look at the top of an arm.', 'y3', { noun: 'muscle' }),
    P('chestMuscle', 'chest muscle', 'a', ['muscles'], 'Look at the top of the body, below the neck.', 'y3', { noun: 'muscle' }),
    P('biceps', 'biceps', 'the', ['muscles', 'arm', 'armBent'], 'Look at the front of the upper arm, on top of the bone.', 'y3', { noun: 'muscle', job: 'bends the arm', jobCard: 'bending the arm' }),
    P('triceps', 'triceps', 'the', ['musclesBack', 'arm', 'armBent'], 'Look at the back of the upper arm, under the bone.', 'y3', { noun: 'muscle', job: 'straightens the arm', jobCard: 'straightening the arm' }),
    P('tummyMuscles', 'tummy muscles', 'the', ['muscles'], 'Look at the middle of the body, at the front.', 'y3', { noun: 'muscle', many: true }),
    P('thighMuscle', 'thigh muscle', 'a', ['muscles'], 'Look at the top half of a leg, at the front.', 'y3', { noun: 'muscle' }),
    P('shinMuscle', 'shin muscle', 'a', ['muscles'], 'Look at the front of a leg, below the knee.', 'y3', { noun: 'muscle' }),
    P('backMuscles', 'back muscles', 'the', ['musclesBack'], 'This is the body from behind. Look at the middle of the back.', 'y3', { noun: 'muscle', many: true }),
    P('bottomMuscle', 'bottom muscle', 'a', ['musclesBack'], 'This is the body from behind. Look just above the legs.', 'y3', { noun: 'muscle' }),
    P('calfMuscle', 'calf muscle', 'a', ['musclesBack'], 'This is the body from behind. Look at the back of a leg, below the knee.', 'y3', { noun: 'muscle' }),
    P('forearmMuscles', 'forearm muscles', 'the', ['muscles'], 'Look between the elbow and the wrist.', 'y3', { noun: 'muscle', many: true }),
    P('tendon', 'tendon', 'a', ['arm', 'armBent'], 'Look at the white strip at the end of the biceps, by the elbow.', 'y3', { job: 'joins a muscle to a bone', jobCard: 'joining a muscle to a bone' }),
    P('quadriceps', 'quadriceps', 'the', ['muscles', 'leg', 'legBent'], 'Look at the front of a thigh.', 'y7', { noun: 'muscle', whereBy: { leg: 'Look on top of the thigh bone.', legBent: 'Look on top of the thigh bone.' }, job: 'straightens the leg at the knee', jobCard: 'straightening the leg' }),
    P('hamstrings', 'hamstrings', 'the', ['musclesBack', 'leg', 'legBent'], 'This is the body from behind. Look at the back of a thigh.', 'y7', { noun: 'muscle', whereBy: { leg: 'Look under the thigh bone.', legBent: 'Look under the thigh bone.' }, many: true, job: 'bend the leg at the knee', jobCard: 'bending the leg' }),
    // the heart and blood (Year 6: "the main parts of the human circulatory system, and the functions of the heart,
    // blood vessels and blood"). The heart and the lungs are named early: children meet them long before Year 6.
    // Every job here has an -ing card, so one part and many parts read the same way on the cards.
    P('heart', 'heart', 'the', ['chest', 'chestIn', 'circulation', 'loops', 'openChest', 'bloodLoop', 'bloodFig'], 'Look between the two lungs.', 'y2',
      { noun: 'organ', job: 'pumps blood round the body', jobCard: 'pumping blood round the body', whereBy: { loops: 'Look at the box in the middle, between the lungs and the body.', bloodLoop: 'It pumps. Look on the left.' } }),
    P('lungs', 'lungs', 'the', ['chest', 'chestIn', 'circulation', 'loops', 'openChest', 'bloodFig'], 'Look at the two big pink parts in the chest, one on each side.', 'y2',
      { noun: 'organ', many: true, job: 'take oxygen from the air into the blood', jobCard: 'taking oxygen from the air into the blood', whereBy: { loops: 'Look at the box at the top.' } }),
    P('arteries', 'arteries', 'the', ['loops', 'bloodLoop', 'bloodFig'], 'Look at the red tube that goes from the heart down to the body.', 'y6',
      { noun: 'blood vessel', many: true, job: 'carry blood away from the heart', jobCard: 'carrying blood away from the heart', whereBy: { bloodLoop: 'Look at the red tube. Its arrows point away from the heart.', bloodFig: 'Look at the red tubes.' } }),
    P('veins', 'veins', 'the', ['loops', 'bloodLoop', 'bloodFig'], 'Look at the blue tube that comes up from the body to the heart.', 'y6',
      { noun: 'blood vessel', many: true, job: 'carry blood back to the heart', jobCard: 'carrying blood back to the heart', whereBy: { bloodLoop: 'Look at the blue tube. Its arrows point back to the heart.', bloodFig: 'Look at the blue tubes.' } }),
    P('bodyBox', 'body', 'the', ['loops', 'bloodLoop'], 'Look at the box at the bottom.', 'y6', { job: 'uses the oxygen and food that the blood brings', jobCard: 'using the oxygen and food', whereBy: { bloodLoop: 'Look on the right.' } }),
    P('rightSide', 'right side of the heart', 'the', ['loops'], 'Look at the blue half of the heart. The heart faces you, so its right side is on your left.', 'y8',
      { job: 'pumps blood to the lungs', jobCard: 'pumping blood to the lungs' }),
    P('leftSide', 'left side of the heart', 'the', ['loops'], 'Look at the red half of the heart. The heart faces you, so its left side is on your right.', 'y8',
      { job: 'pumps blood to the body', jobCard: 'pumping blood to the body' }),
    // inside the heart (KS3). The heart faces you, so its right side is on your left.
    P('rightAtrium', 'right atrium', 'the', ['heart'], 'Look at the top chamber on your left.', 'y8', { job: 'collects blood coming back from the body', jobCard: 'collecting blood from the body' }),
    P('rightVentricle', 'right ventricle', 'the', ['heart'], 'Look at the bottom chamber on your left.', 'y8', { job: 'pumps blood to the lungs', jobCard: 'pumping blood to the lungs' }),
    P('leftAtrium', 'left atrium', 'the', ['heart'], 'Look at the top chamber on your right.', 'y8', { job: 'collects blood coming back from the lungs', jobCard: 'collecting blood from the lungs' }),
    P('leftVentricle', 'left ventricle', 'the', ['heart'], 'Look at the big bottom chamber on your right.', 'y8', { job: 'pumps blood to the whole body', jobCard: 'pumping blood to the whole body' }),
    P('aorta', 'aorta', 'the', ['heart'], 'Look at the big red tube that curves over the top.', 'y8', { noun: 'blood vessel', job: 'carries blood from the heart to the body', jobCard: 'carrying blood to the body' }),
    P('venaCava', 'vena cava', 'the', ['heart'], 'Look at the big blue tube at the top, on your left.', 'y8', { noun: 'blood vessel', job: 'brings blood from the body back to the heart', jobCard: 'bringing blood back from the body' }),
    P('pulmonaryArtery', 'pulmonary artery', 'the', ['heart'], 'Look at the purple tube that comes up out of the bottom chamber on your left.', 'y8', { noun: 'blood vessel', job: 'carries blood from the heart to the lungs', jobCard: 'carrying blood to the lungs' }),
    P('pulmonaryVein', 'pulmonary vein', 'the', ['heart'], 'Look at the red tube that comes in from the side, on your right.', 'y8', { noun: 'blood vessel', job: 'brings blood from the lungs to the heart', jobCard: 'bringing blood back from the lungs' }),
    P('valves', 'valves', 'the', ['heart'], 'Look at the little white flaps between the top and bottom chambers.', 'y8', { many: true, job: 'stop the blood flowing backwards', jobCard: 'stopping the blood flowing backwards' }),
    // what blood is made of (KS3)
    P('redBloodCell', 'red blood cell', 'a', ['blood', 'special'], 'Look at the round red cells. There are lots of them.', 'y7', { whereBy: { special: 'Look at the red disc on the left.' }, noun: 'cell', job: 'carries oxygen round the body', jobCard: 'carrying oxygen' }),
    P('whiteBloodCell', 'white blood cell', 'a', ['blood'], 'Look at the big pale cells.', 'y7', { noun: 'cell', job: 'fights germs', jobCard: 'fighting germs' }),
    P('platelet', 'platelet', 'a', ['blood'], 'Look at the tiny purple bits.', 'y7', { job: 'helps a cut to stop bleeding', jobCard: 'helping a cut to stop bleeding' }),
    P('plasma', 'plasma', 'the', ['blood'], 'Look at the yellow liquid all round the cells.', 'y7', { job: 'carries the cells, food and water round the body', jobCard: 'carrying the cells, food and water' }),
    // breathing (Year 6 names the lungs and windpipe; KS3 "the structure and functions of the gas exchange system")
    P('windpipe', 'windpipe', 'the', ['chest', 'chestIn', 'openChest'], 'Look at the tube with rings on it, going down the middle of the neck.', 'y6', { job: 'carries air down to the lungs', jobCard: 'carrying air down to the lungs' }),
    P('bronchi', 'bronchi', 'the', ['chest', 'chestIn'], 'Look where the windpipe splits into two tubes, one for each lung.', 'y7', { many: true, job: 'carry air into each lung', jobCard: 'carrying air into each lung' }),
    P('diaphragm', 'diaphragm', 'the', ['chest', 'chestIn'], 'Look at the curved sheet of muscle under the lungs.', 'y7', { noun: 'muscle', job: 'pulls down to help you breathe in', jobCard: 'pulling down to help you breathe in' }),
    P('bronchiole', 'bronchiole', 'a', ['alveoli'], 'Look at the thin air tube coming in from the top left.', 'y7', { job: 'carries air to the air sacs', jobCard: 'carrying air to the air sacs' }),
    P('airSacs', 'air sacs', 'the', ['alveoli'], 'Look at the bunch of little round bags at the end of the air tube.', 'y7', { many: true, job: 'let oxygen pass into the blood', jobCard: 'letting oxygen pass into the blood' }),
    P('alveoli', 'alveoli', 'the', ['alveoli'], 'Look at the bunch of little round bags at the end of the air tube. They are the air sacs.', 'y7', { many: true, job: 'let oxygen pass into the blood', jobCard: 'letting oxygen pass into the blood' }),
    P('capillaries', 'capillaries', 'the', ['alveoli'], 'Look at the tiny red and blue tube wrapped round the air sacs.', 'y7', { noun: 'blood vessel', many: true, job: 'carry blood past the air sacs', jobCard: 'carrying blood past the air sacs' }),
    // the bell-jar model of breathing (KS3: "using a pressure model")
    P('jar', 'bell jar', 'the', ['belljar', 'belljarIn'], 'Look at the big glass jar round everything.', 'y8'),
    P('tube', 'glass tube', 'the', ['belljar', 'belljarIn'], 'Look at the straight tube that comes in through the top.', 'y8'),
    P('yTube', 'Y-shaped tube', 'the', ['belljar', 'belljarIn'], 'Look where the tube splits into two.', 'y8'),
    P('balloons', 'balloons', 'the', ['belljar', 'belljarIn'], 'Look at the two pink balloons inside the jar.', 'y8', { many: true }),
    P('sheet', 'rubber sheet', 'the', ['belljar', 'belljarIn'], 'Look at the stretchy sheet across the bottom of the jar.', 'y8'),
    // the eye and the ear. Year 3 and Year 6 (light: "objects are seen because they give out or reflect light into the
    // eye"), Year 4 (sound: "vibrations from sounds travel through a medium to the ear"), KS3 (the eye and the ear).
    P('eyelid', 'eyelid', 'the', ['eye', 'eyeBright', 'eyeDim'], 'Look at the skin just above the eye.', 'y3', { job: 'closes to keep the eye safe', jobCard: 'closing to keep the eye safe' }),
    P('eyeWhite', 'white of the eye', 'the', ['eye', 'eyeBright', 'eyeDim'], 'Look at the white parts, on each side of the coloured ring.', 'y3'),
    P('iris', 'iris', 'the', ['eye', 'eyeBright', 'eyeDim', 'eyeSection'], 'Look at the coloured ring round the pupil.', 'y3',
      { job: 'makes the pupil bigger or smaller', jobCard: 'making the pupil bigger or smaller', whereBy: { eyeSection: 'Look at the two brown flaps at the front, one each side of the gap.' } }),
    P('pupil', 'pupil', 'the', ['eye', 'eyeBright', 'eyeDim', 'eyeSection'], 'Look at the black circle in the middle of the eye.', 'y3',
      { job: 'lets light into the eye', jobCard: 'letting light into the eye', whereBy: { eyeSection: 'Look at the gap between the two brown flaps.' } }),
    P('lamp', 'lamp', 'the', ['seeing', 'seeingDark'], 'Look for the thing that makes light, on the shelf.', 'y6'),
    P('ball', 'ball', 'the', ['seeing', 'seeingDark'], 'Look on the floor.', 'y6'),
    P('cornea', 'cornea', 'the', ['eyeSection'], 'Look at the clear curved front of the eye, on the left.', 'y8', { job: 'lets the light in and starts to bend it', jobCard: 'letting the light in' }),
    P('lens', 'lens', 'the', ['eyeSection'], 'Look at the clear oval just behind the gap.', 'y8', { job: 'bends the light to make a sharp picture on the retina', jobCard: 'focusing the light onto the retina' }),
    P('retina', 'retina', 'the', ['eyeSection'], 'Look at the pink layer round the back of the eye.', 'y8', { job: 'senses the light and sends messages to the brain', jobCard: 'sensing the light' }),
    P('opticNerve', 'optic nerve', 'the', ['eyeSection'], 'Look at the yellow tube coming out of the back of the eye.', 'y8', { job: 'carries messages from the eye to the brain', jobCard: 'carrying messages to the brain' }),
    // the brain (Year 3, Kas's lesson plan: two short stages, no chapter of its own)
    P('brain', 'brain', 'the', ['signals', 'eyeBrain'], 'Look inside the head, at the top.', 'y3', { job: 'sends messages round the body', jobCard: 'sending messages' }),
    P('apple', 'apple', 'the', ['eyeBrain'], 'Look on the left of the picture.', 'y3'),
    P('drum', 'drum', 'the', ['earSound'], 'Look at the very left of the picture.', 'y4'),
    P('outerEar', 'outer ear', 'the', ['earSection'], 'Look at the curved part on the left. It is the part of the ear you can see.', 'y4', { job: 'collects sound and sends it into the ear', jobCard: 'collecting sound' }),
    P('earCanal', 'ear canal', 'the', ['earSection'], 'Look at the tube that goes into the head from the outer ear.', 'y4', { job: 'carries the sound to the eardrum', jobCard: 'carrying the sound to the eardrum' }),
    P('eardrum', 'eardrum', 'the', ['earSection'], 'Look at the thin skin at the end of the ear canal.', 'y4', { job: 'vibrates when the sound reaches it', jobCard: 'vibrating when the sound reaches it' }),
    P('earBones', 'ear bones', 'the', ['earSection'], 'Look at the three tiny bones just after the eardrum.', 'y8', { noun: 'bone', many: true, job: 'pass the vibrations on to the cochlea', jobCard: 'passing the vibrations on to the cochlea' }),
    P('cochlea', 'cochlea', 'the', ['earSection'], 'Look at the snail shape.', 'y8', { job: 'turns the vibrations into messages for the brain', jobCard: 'turning the vibrations into messages' }),
    P('hearingNerve', 'hearing nerve', 'the', ['earSection'], 'Look at the yellow tube going from the snail shape to the top on the right.', 'y8', { job: 'carries messages from the ear to the brain', jobCard: 'carrying messages to the brain' }),
    // cells (KS3: "cells as the fundamental unit of living organisms", "the functions of the cell membrane, cytoplasm,
    // nucleus and mitochondria", "the hierarchical organisation of multicellular organisms"). Human cells only.
    P('cellMembrane', 'cell membrane', 'the', ['cell'], 'Look at the thin edge all round the cell.', 'y7', { job: 'lets things in and out of the cell', jobCard: 'letting things in and out' }),
    P('cytoplasm', 'cytoplasm', 'the', ['cell'], 'Look at the jelly that fills the cell, round the other parts.', 'y7', { job: 'is where chemical reactions happen', jobCard: 'where chemical reactions happen' }),
    P('nucleus', 'nucleus', 'the', ['cell'], 'Look at the big purple circle in the middle.', 'y7', { job: 'controls the cell', jobCard: 'controlling the cell' }),
    P('mitochondria', 'mitochondria', 'the', ['cell'], 'Look at the small orange shapes with wiggly lines inside.', 'y7', { many: true, job: 'release energy', jobCard: 'releasing energy' }),
    P('nerveCell', 'nerve cell', 'a', ['special'], 'Look at the cell with branches and one long thin part.', 'y7', { noun: 'cell', job: 'carries messages round the body', jobCard: 'carrying messages round the body' }),
    P('muscleCell', 'muscle cell', 'a', ['special'], 'Look at the long cell with stripes.', 'y7', { noun: 'cell', job: 'gets shorter to move the body', jobCard: 'getting shorter to move the body' }),
    P('ciliatedCell', 'ciliated cell', 'a', ['special'], 'Look at the cell on the right, with tiny hairs on top. The hairs are called cilia.', 'y7', { noun: 'cell', job: 'sweeps dirt and germs up out of the windpipe', jobCard: 'sweeping dirt out of the windpipe' }),
    P('cellL', 'cell', 'a', ['levels'], 'Look at the first box.', 'y7'),
    P('tissue', 'tissue', 'a', ['levels'], 'Look at the box with lots of the same cells together.', 'y7'),
    P('organL', 'organ', 'an', ['levels'], 'Look at the box with the heart in it.', 'y7'),
    P('system', 'organ system', 'an', ['levels'], 'Look at the box with the heart and all its blood tubes.', 'y7'),
    P('organism', 'organism', 'an', ['levels'], 'Look at the box with a whole person in it.', 'y7'),
    // the microscope, and how things spread (Year 7)
    P('microscope', 'microscope', 'the', ['cellBlur', 'cellSharp'], 'Look at the tall tool on the left.', 'y7'),
    P('wheel', 'wheel', 'the', ['cellBlur', 'cellSharp'], 'Look for the round yellow part on the microscope.', 'y7'),
    P('cells', 'cells', 'the', ['cellBlur', 'cellSharp'], 'Look in the big circle.', 'y7', { many: true }),
    P('outsideCell', 'space outside the cell', 'the', ['cellGas', 'cellGasIn', 'cellGasR', 'cellGasRIn'], 'Look next to the cell.', 'y7'),
    P('insideCell', 'inside of the cell', 'the', ['cellGas', 'cellGasIn', 'cellGasR', 'cellGasRIn'], 'Look at the big round cell.', 'y7'),
    P('dropSpot', 'drop of colour', 'the', ['waterNear', 'waterFar'], 'Look near the top of the water.', 'y7'),
    P('restWater', 'clear water', 'the', ['waterNear', 'waterFar'], 'Look at the bottom of the glass.', 'y7'),
    // organ systems, each on its own whole body (Year 7)
    P('digestiveS', 'digestive system', 'the', ['systemsA'], 'Look for the stomach and the intestines.', 'y7', { job: 'breaks down food' }),
    P('breathingS', 'breathing system', 'the', ['systemsA'], 'Look for the lungs.', 'y7', { job: 'takes in air' }),
    P('circulatoryS', 'circulatory system', 'the', ['systemsA'], 'Look for the heart and the blood tubes.', 'y7', { job: 'moves blood round the body' }),
    P('skeletalS', 'skeletal system', 'the', ['systemsB'], 'Look for the bones.', 'y7', { job: 'holds the body up' }),
    P('muscularS', 'muscular system', 'the', ['systemsB'], 'Look for the muscles.', 'y7', { job: 'pulls on the bones' }),
    P('nervousS', 'nervous system', 'the', ['systemsB'], 'Look for the brain and the nerves.', 'y7', { job: 'carries messages' }),
    // a bone cut open, and kinds of joint (Year 7)
    P('marrow', 'marrow', 'the', ['boneOpen'], 'Look in the middle of the bone. It is soft and red.', 'y7', { job: 'makes blood cells', jobCard: 'making blood cells' }),
    P('hardBone', 'hard bone', 'the', ['boneOpen'], 'Look at the outside of the bone.', 'y7', { job: 'makes the bone strong', jobCard: 'making the bone strong' }),
    P('ballSocket', 'ball and socket joint', 'the', ['jointKinds'], 'Look for the bone with a round end, in a cup.', 'y7'),
    P('hingeJoint', 'hinge joint', 'the', ['jointKinds'], 'Look for the joint that bends one way, like a door.', 'y7'),
    P('cartilage', 'cartilage', 'the', ['jointKinds'], 'Look for the smooth blue layer where the bones meet.', 'y7', { job: 'stops the bones rubbing', jobCard: 'stopping the bones rubbing' }),
    P('ligament', 'ligament', 'a', ['jointKinds'], 'Look for the strong strap from one bone to the other.', 'y7', { job: 'holds the bones together', jobCard: 'holding the bones together' }),
    // levers and force (Year 7)
    P('pivot', 'pivot', 'the', ['armCup', 'seesaw'], 'Look for the place that turns.', 'y7'),
    P('effort', 'effort', 'the', ['armCup', 'seesaw'], 'Look for the thing that pulls or pushes.', 'y7'),
    P('load', 'load', 'the', ['armCup', 'seesaw'], 'Look for the thing that is lifted.', 'y7'),
    P('forceMeter', 'force meter', 'the', ['meter-arm20', 'meter-arm60', 'meter-leg80'], 'Look at the tall tool with numbers.', 'y7'),
    // growing up (Year 2: "animals, including humans, have offspring which grow into adults"; Year 5: "the changes as
    // humans develop to old age"). Life stages only: puberty is left out (Kas, 21 Dec 2026).
    P('baby', 'baby', 'the', ['lifeStages', 'lifeMixed', 'lifeThree'], 'Look at the smallest person, sitting on the floor.', 'y2', { nameAsk: 'Which stage of life is this person at?' }),
    P('toddler', 'toddler', 'the', ['lifeStages', 'lifeMixed'], 'Look at the very small person who can stand up.', 'y2', { nameAsk: 'Which stage of life is this person at?' }),
    P('child', 'child', 'the', ['lifeStages', 'lifeMixed', 'lifeThree'], 'Look at the person who is bigger than the toddler, but much smaller than the adults.', 'y2', { nameAsk: 'Which stage of life is this person at?' }),
    P('teenager', 'teenager', 'the', ['lifeStages', 'lifeMixed'], 'Look at the thin person, nearly as tall as an adult.', 'y5', { nameAsk: 'Which stage of life is this person at?' }),
    P('adult', 'adult', 'the', ['lifeStages', 'lifeMixed', 'lifeThree'], 'Look at the tallest person.', 'y2', { nameAsk: 'Which stage of life is this person at?' }),
    P('olderAdult', 'older adult', 'the', ['lifeStages', 'lifeMixed'], 'Look at the person with a walking stick.', 'y5', { nameAsk: 'Which stage of life is this person at?' }),
  ];
  const BY = {}; PARTS.forEach(p => { BY[p.id] = p; });

  // "the nose", "a hand", "an elbow" (an instruction is always "Tap …")
  const phrase = id => { const p = BY[id]; return (p.art === 'a' || p.art === 'an') ? p.art + ' ' + p.name : 'the ' + p.name; };
  // Is the word a plural one ("the teeth are", "the lips")?
  const plural = id => !!BY[id].many || ['teeth', 'lips', 'eyelashes', 'gums'].indexOf(BY[id].name) >= 0;
  // The word for a card: "incisors" for kinds of teeth, the part's name for everything else.
  // Things in the pictures and on the cards that are not parts of the body (flow-art.js).
  const THINGS = { 'blood-drop': 'blood', 'water-drop': 'water', oxygen: 'oxygen', 'food-bit': 'food', running: 'running', resting: 'resting', asleep: 'sleeping',
    'bones-longer': 'longer bones', 'teeth-adult': 'adult teeth', 'hand-old': 'wrinkled skin', 'muscle-weak': 'weaker muscles', 'lamp-on': 'bright light', 'lamp-off': 'dim light', bell: 'a loud bell',
    'bone-adult': 'bone', 'hand-young': 'hand', 'skin-cells': 'skin cells', 'cell-red': 'blood cell', 'cell-muscle': 'muscle cell', dropper: 'a drop of colour', mug: 'a cup', 'ball-red': 'a ball',
    'joint-shoulder': 'shoulder', 'joint-elbow': 'elbow', 'joint-hip': 'hip', 'joint-knee': 'knee' };
  const word = id => (BY[id] && (BY[id].plural || BY[id].name)) || THINGS[id] || id;
  // "Which part churns the food…?" / "Which teeth tear food?"
  const jobQuestion = id => { const p = BY[id]; return 'Which ' + (p.teeth ? 'teeth' : (p.noun || 'part') + (p.many ? 's' : '')) + ' ' + p.job + '?'; };
  // "What do these teeth do?" / "What does this part do?"; for bones and muscles, whose jobs mix one and many,
  // "What is the job of this bone?" with the jobs as -ing words on the cards, so the grammar never gives the answer away
  const jobWord = id => BY[id].jobCard || BY[id].job;
  const jobAsk = id => { const p = BY[id]; if (p.jobCard) return 'What is the job of ' + (p.many ? 'these ' + (p.noun || 'part') + 's' : 'this ' + (p.noun || 'part')) + '?'; return p.teeth ? 'What do these teeth do?' : p.many ? 'What do these ' + (p.noun || 'part') + 's do?' : 'What does this ' + (p.noun || 'part') + ' do?'; };

  /* The senses (Year 1): the part for each, and the question. Plain words only. */
  // Four of them are tapped on the face. We feel with the skin, all over the body, so that one is asked as "which
  // part felt it?", with three small pictures to choose from.
  const SENSES = [
    { id: 'see', part: 'eye', ask: 'Tap the part you see with.' },
    { id: 'hear', part: 'ear', ask: 'Tap the part you hear with.' },
    { id: 'smell', part: 'nose', ask: 'Tap the part you smell with.' },
    { id: 'taste', part: 'mouth', ask: 'Tap the part you taste with.' },
    { id: 'touch', part: 'hand', ask: 'You pick up a feather. Which part feels it?', prop: 'feather' },
  ];
  // Things that happen, for "Which sense?" (Year 2): each needs one sense only. For touch the hand is what touches.
  const SCENES = [
    { text: 'The music is loud.', sense: 'hear' }, { text: 'The dog is barking.', sense: 'hear' }, { text: 'The bell rings.', sense: 'hear' },
    { text: 'The bread smells nice.', sense: 'smell' }, { text: 'The soap smells of flowers.', sense: 'smell' },
    { text: 'The rainbow has lots of colours.', sense: 'see' }, { text: 'The red car is far away.', sense: 'see' },
    { text: 'The apple is sweet.', sense: 'taste' }, { text: 'The chips are salty.', sense: 'taste' },
    { text: 'You hold some ice. It is cold.', sense: 'touch' }, { text: 'You stroke a cat. Its fur is soft.', sense: 'touch' },
  ];
  // Close-up crops of the face and hand for the senses cards (viewBox in body-art.js coordinates).
  const CROPS = {
    eye: { view: 'face', box: [214, 66, 72, 40] }, ear: { view: 'face', box: [278, 62, 46, 56] },
    nose: { view: 'face', box: [228, 86, 44, 34] }, mouth: { view: 'face', box: [226, 110, 48, 28] },
    hand: { view: 'palm', box: [40, 30, 340, 440] },
    // people of every age, all to the same scale
    baby: { view: 'lifeStages', box: [10, 80, 100, 226] }, toddler: { view: 'lifeStages', box: [110, 80, 100, 226] },
    child: { view: 'lifeStages', box: [220, 80, 100, 226] }, teenager: { view: 'lifeStages', box: [340, 80, 100, 226] },
    adult: { view: 'lifeStages', box: [460, 80, 100, 226] }, olderAdult: { view: 'lifeStages', box: [578, 80, 104, 226] },
    incisor: { view: 'toothkinds', box: [5, 26, 90, 66] }, canine: { view: 'toothkinds', box: [105, 24, 90, 66] },
    premolar: { view: 'toothkinds', box: [205, 30, 90, 66] }, molar: { view: 'toothkinds', box: [305, 30, 90, 66] },
    meat: { view: 'jaws', box: [0, 30, 215, 130] }, plant: { view: 'jaws', box: [210, 30, 215, 130] },
  };

  // the hint for a part in one picture ('whereBy' when the part sits somewhere else in that picture)
  const whereIn = (id, view) => { const p = BY[id]; return (p.whereBy && p.whereBy[view]) || p.where; };
  window.BodyAtlas = { PARTS, BY, phrase, plural, word, jobQuestion, jobAsk, jobWord, whereIn, SENSES, SCENES, CROPS, part: id => BY[id] };
})();
