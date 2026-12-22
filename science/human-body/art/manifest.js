/* My Body: the painted art the app uses. WRITTEN BY art-brief/prepare.py: do not edit by hand.
   plates fill a picture's whole frame; pieces sit on top at x, y, w, h (the picture's own units);
   poses are other plates of the same view (the same figure, arms elsewhere); cutouts are the paper theatre's
   loose pieces (props, swap pieces, organs to lift out), each with its own soft shadow. */
window.BodyPlates = {
  "arm": {
    "file": "arm",
    "page": "#F6F0E4",
    "src": "human-body/art/arm.webp?v=d8f557b7"
  },
  "armBent": {
    "file": "arm-bent",
    "page": "#F6F0E4",
    "src": "human-body/art/arm-bent.webp?v=bb627743"
  },
  "back": {
    "file": "body-back-clothed",
    "page": "#F6F0E4",
    "src": "human-body/art/body-back-clothed.webp?v=e9195562"
  },
  "chest": {
    "file": "chest",
    "page": "#F6F0E4",
    "src": "human-body/art/chest.webp?v=3e103508"
  },
  "earSection": {
    "file": "ear",
    "page": "#F6F0E4",
    "src": "human-body/art/ear.webp?v=ad933187"
  },
  "eye": {
    "file": "eye",
    "page": "#F6F0E4",
    "src": "human-body/art/eye.webp?v=bdaeaf7c"
  },
  "eyeBrain": {
    "file": "head-side",
    "page": "#F6F0E4",
    "src": "human-body/art/head-side.webp?v=5c144947"
  },
  "face": {
    "file": "face",
    "page": "#F6F0E4",
    "src": "human-body/art/face.webp?v=0272e8e5"
  },
  "foot": {
    "file": "foot",
    "page": "#F6F0E4",
    "src": "human-body/art/foot.webp?v=46151ef0"
  },
  "front": {
    "file": "body-front-clothed",
    "page": "#F6F0E4",
    "src": "human-body/art/body-front-clothed.webp?v=1a4d569c"
  },
  "frontBare": {
    "file": "body-front",
    "page": "#F6F0E4",
    "src": "human-body/art/body-front.webp?v=d6b0923b"
  },
  "hand": {
    "file": "hand-back",
    "page": "#F6F0E4",
    "src": "human-body/art/hand-back.webp?v=857a86b2"
  },
  "heart": {
    "file": "heart-inside",
    "page": "#F6F0E4",
    "src": "human-body/art/heart-inside.webp?v=333908f3"
  },
  "inside": {
    "file": "inside",
    "page": "#F6F0E4",
    "src": "human-body/art/inside.webp?v=e06306f6"
  },
  "jaws": {
    "file": "jaws",
    "page": "#F6F0E4",
    "src": "human-body/art/jaws.webp?v=b64c8b2d"
  },
  "mouth": {
    "file": "mouth",
    "page": "#F6F0E4",
    "src": "human-body/art/mouth.webp?v=843bb206"
  },
  "musclesBackFig": {
    "file": "muscles-back",
    "page": "#F6F0E4",
    "src": "human-body/art/muscles-back.webp?v=631a0bb6"
  },
  "musclesFig": {
    "file": "muscles-front",
    "page": "#F6F0E4",
    "src": "human-body/art/muscles-front.webp?v=354bad8e"
  },
  "palm": {
    "file": "hand-palm",
    "page": "#F6F0E4",
    "src": "human-body/art/hand-palm.webp?v=4c96b4c4"
  },
  "skeletonFig": {
    "file": "skeleton",
    "page": "#F6F0E4",
    "src": "human-body/art/skeleton.webp?v=e6fa9422"
  },
  "teeth": {
    "file": "teeth",
    "page": "#F6F0E4",
    "src": "human-body/art/teeth.webp?v=7cbc9a5c"
  }
};
window.BodyPieces = {};
window.BodyPoses = {
  "front": {
    "chest": {
      "file": "pose-chest",
      "page": "#F6F0E4",
      "src": "human-body/art/pose-chest.webp?v=49ad2969"
    },
    "ear": {
      "file": "pose-ear",
      "page": "#F6F0E4",
      "src": "human-body/art/pose-ear.webp?v=92044c50"
    },
    "feel": {
      "file": "pose-feel",
      "page": "#F6F0E4",
      "src": "human-body/art/pose-feel.webp?v=c4e97254",
      "wide": 0.2099
    },
    "mouth": {
      "file": "pose-mouth",
      "page": "#F6F0E4",
      "src": "human-body/art/pose-mouth.webp?v=e14c6382"
    },
    "nose": {
      "file": "pose-nose",
      "page": "#F6F0E4",
      "src": "human-body/art/pose-nose.webp?v=6d27b0bf"
    },
    "pulse": {
      "file": "pose-pulse",
      "page": "#F6F0E4",
      "src": "human-body/art/pose-pulse.webp?v=81a25d15"
    },
    "wave": {
      "file": "pose-wave",
      "page": "#F6F0E4",
      "src": "human-body/art/pose-wave.webp?v=0879f7da"
    }
  }
};
window.BodyCutouts = {
  "adult": {
    "file": "adult",
    "px": [
      215,
      473
    ],
    "shadow": "human-body/art/adult-shadow.webp?v=b049b510",
    "shadowPad": 24,
    "sheet": "sheet-life",
    "size": {
      "w": 130
    },
    "src": "human-body/art/adult.webp?v=ca793e73"
  },
  "apple": {
    "file": "apple",
    "px": [
      273,
      311
    ],
    "shadow": "human-body/art/apple-shadow.webp?v=90df2a40",
    "shadowPad": 16,
    "sheet": "sheet-senses",
    "size": {
      "w": 190
    },
    "src": "human-body/art/apple.webp?v=a5357bd8"
  },
  "apple-bitten": {
    "file": "apple-bitten",
    "px": [
      260,
      314
    ],
    "shadow": "human-body/art/apple-bitten-shadow.webp?v=8cd10dce",
    "shadowPad": 16,
    "sheet": "sheet-senses",
    "size": {
      "w": 190
    },
    "src": "human-body/art/apple-bitten.webp?v=54ca1210"
  },
  "asleep": {
    "file": "asleep",
    "px": [
      354,
      69
    ],
    "shadow": "human-body/art/asleep-shadow.webp?v=fb9d699e",
    "shadowPad": 18,
    "sheet": "sheet-life",
    "size": {
      "w": 420
    },
    "src": "human-body/art/asleep.webp?v=22355887"
  },
  "baby": {
    "file": "baby",
    "px": [
      149,
      196
    ],
    "shadow": "human-body/art/baby-shadow.webp?v=5b9afb24",
    "shadowPad": 10,
    "sheet": "sheet-life",
    "size": {
      "w": 110
    },
    "src": "human-body/art/baby.webp?v=5aa634a7"
  },
  "ball": {
    "file": "ball",
    "px": [
      243,
      249
    ],
    "shadow": "human-body/art/ball-shadow.webp?v=a61828ae",
    "shadowPad": 12,
    "sheet": "sheet-gap",
    "size": {
      "w": 180
    },
    "src": "human-body/art/ball.webp?v=88475aa7"
  },
  "beetle": {
    "file": "beetle",
    "px": [
      276,
      285
    ],
    "shadow": "human-body/art/beetle-shadow.webp?v=4b84059d",
    "shadowPad": 14,
    "sheet": "sheet-animals",
    "size": {
      "w": 180
    },
    "src": "human-body/art/beetle.webp?v=6b3481c5"
  },
  "bell": {
    "file": "bell",
    "px": [
      208,
      341
    ],
    "shadow": "human-body/art/bell-shadow.webp?v=4047053b",
    "shadowPad": 17,
    "sheet": "sheet-senses",
    "size": {
      "w": 150
    },
    "src": "human-body/art/bell.webp?v=d18c4448"
  },
  "bird": {
    "file": "bird",
    "px": [
      303,
      256
    ],
    "shadow": "human-body/art/bird-shadow.webp?v=856ddad2",
    "shadowPad": 15,
    "sheet": "sheet-faces",
    "size": {
      "w": 210
    },
    "src": "human-body/art/bird.webp?v=b77cd367"
  },
  "blood-drop": {
    "file": "blood-drop",
    "px": [
      235,
      372
    ],
    "shadow": "human-body/art/blood-drop-shadow.webp?v=3d2e69f4",
    "shadowPad": 19,
    "sheet": "sheet-blood",
    "size": {
      "w": 110
    },
    "src": "human-body/art/blood-drop.webp?v=7d56dd20"
  },
  "bone-adult": {
    "file": "bone-adult",
    "px": [
      114,
      423
    ],
    "shadow": "human-body/art/bone-adult-shadow.webp?v=e7184cab",
    "shadowPad": 21,
    "sheet": "sheet-grow",
    "size": {
      "w": 170
    },
    "src": "human-body/art/bone-adult.webp?v=e0da902a"
  },
  "bone-child": {
    "file": "bone-child",
    "px": [
      84,
      246
    ],
    "shadow": "human-body/art/bone-child-shadow.webp?v=8d5fc447",
    "shadowPad": 12,
    "sheet": "sheet-grow",
    "size": {
      "w": 110
    },
    "src": "human-body/art/bone-child.webp?v=792b3fce"
  },
  "brain": {
    "file": "brain",
    "px": [
      310,
      278
    ],
    "shadow": "human-body/art/brain-shadow.webp?v=ac894929",
    "shadowPad": 16,
    "sheet": "sheet-organs",
    "size": {
      "w": 240
    },
    "src": "human-body/art/brain.webp?v=03137588"
  },
  "brainFront": {
    "file": "brainFront",
    "px": [
      291,
      265
    ],
    "shadow": "human-body/art/brainFront-shadow.webp?v=7906704d",
    "shadowPad": 15,
    "sheet": "sheet-faces",
    "size": {
      "w": 170
    },
    "src": "human-body/art/brainFront.webp?v=3b24bfc7"
  },
  "canine": {
    "file": "canine",
    "px": [
      302,
      468
    ],
    "shadow": "human-body/art/canine-shadow.webp?v=6a1d7dc4",
    "shadowPad": 23,
    "sheet": "sheet-teeth",
    "size": {
      "w": 150
    },
    "src": "human-body/art/canine.webp?v=6a55de86"
  },
  "carrot": {
    "file": "carrot",
    "px": [
      399,
      148
    ],
    "shadow": "human-body/art/carrot-shadow.webp?v=11f6e646",
    "shadowPad": 20,
    "sheet": "sheet-food",
    "size": {
      "w": 220
    },
    "src": "human-body/art/carrot.webp?v=974fec01"
  },
  "cereal": {
    "file": "cereal",
    "px": [
      381,
      293
    ],
    "shadow": "human-body/art/cereal-shadow.webp?v=e267028f",
    "shadowPad": 19,
    "sheet": "sheet-food",
    "size": {
      "w": 220
    },
    "src": "human-body/art/cereal.webp?v=85bff19d"
  },
  "chicken": {
    "file": "chicken",
    "px": [
      391,
      200
    ],
    "shadow": "human-body/art/chicken-shadow.webp?v=166c2e7c",
    "shadowPad": 20,
    "sheet": "sheet-food",
    "size": {
      "w": 220
    },
    "src": "human-body/art/chicken.webp?v=ff39ae4e"
  },
  "child": {
    "file": "child",
    "px": [
      164,
      363
    ],
    "shadow": "human-body/art/child-shadow.webp?v=0b7e43e0",
    "shadowPad": 18,
    "sheet": "sheet-life",
    "size": {
      "w": 110
    },
    "src": "human-body/art/child.webp?v=05e67820"
  },
  "cow": {
    "file": "cow",
    "px": [
      338,
      279
    ],
    "shadow": "human-body/art/cow-shadow.webp?v=18f4d13c",
    "shadowPad": 17,
    "sheet": "sheet-faces",
    "size": {
      "w": 210
    },
    "src": "human-body/art/cow.webp?v=d5417e15"
  },
  "crab": {
    "file": "crab",
    "px": [
      333,
      260
    ],
    "shadow": "human-body/art/crab-shadow.webp?v=1d7d04fd",
    "shadowPad": 17,
    "sheet": "sheet-animals",
    "size": {
      "w": 240
    },
    "src": "human-body/art/crab.webp?v=d45a7bb9"
  },
  "dog": {
    "file": "dog",
    "px": [
      332,
      272
    ],
    "shadow": "human-body/art/dog-shadow.webp?v=f3970983",
    "shadowPad": 17,
    "sheet": "sheet-animals",
    "size": {
      "w": 230
    },
    "src": "human-body/art/dog.webp?v=93e76494"
  },
  "dog-bones": {
    "file": "dog-bones",
    "px": [
      334,
      271
    ],
    "shadow": "human-body/art/dog-bones-shadow.webp?v=737a6e9b",
    "shadowPad": 17,
    "sheet": "sheet-animals",
    "size": {
      "w": 230
    },
    "src": "human-body/art/dog-bones.webp?v=eb4e34c1"
  },
  "drum": {
    "file": "drum",
    "px": [
      273,
      274
    ],
    "shadow": "human-body/art/drum-shadow.webp?v=3fca44b2",
    "shadowPad": 14,
    "sheet": "sheet-faces",
    "size": {
      "w": 230
    },
    "src": "human-body/art/drum.webp?v=e5a98657"
  },
  "feather": {
    "file": "feather",
    "px": [
      244,
      373
    ],
    "shadow": "human-body/art/feather-shadow.webp?v=8e5dc8a8",
    "shadowPad": 19,
    "sheet": "sheet-senses",
    "size": {
      "w": 210
    },
    "src": "human-body/art/feather.webp?v=7358ef99"
  },
  "fish": {
    "file": "fish",
    "px": [
      323,
      174
    ],
    "shadow": "human-body/art/fish-shadow.webp?v=bcc660cb",
    "shadowPad": 16,
    "sheet": "sheet-animals",
    "size": {
      "w": 230
    },
    "src": "human-body/art/fish.webp?v=808ae95f"
  },
  "fish-bones": {
    "file": "fish-bones",
    "px": [
      317,
      174
    ],
    "shadow": "human-body/art/fish-bones-shadow.webp?v=ebbf345e",
    "shadowPad": 16,
    "sheet": "sheet-animals",
    "size": {
      "w": 230
    },
    "src": "human-body/art/fish-bones.webp?v=9ccae52e"
  },
  "flower": {
    "file": "flower",
    "px": [
      235,
      332
    ],
    "shadow": "human-body/art/flower-shadow.webp?v=377b6b37",
    "shadowPad": 17,
    "sheet": "sheet-senses",
    "size": {
      "w": 150
    },
    "src": "human-body/art/flower.webp?v=8b729ec7"
  },
  "food-bit": {
    "file": "food-bit",
    "px": [
      241,
      190
    ],
    "shadow": "human-body/art/food-bit-shadow.webp?v=cff607dd",
    "shadowPad": 12,
    "sheet": "sheet-blood",
    "size": {
      "w": 110
    },
    "src": "human-body/art/food-bit.webp?v=a6e319d7"
  },
  "hand-old": {
    "file": "hand-old",
    "px": [
      256,
      399
    ],
    "shadow": "human-body/art/hand-old-shadow.webp?v=c380b14c",
    "shadowPad": 20,
    "sheet": "sheet-grow",
    "size": {
      "w": 180
    },
    "src": "human-body/art/hand-old.webp?v=125ced8d"
  },
  "hand-young": {
    "file": "hand-young",
    "px": [
      255,
      399
    ],
    "shadow": "human-body/art/hand-young-shadow.webp?v=2e752232",
    "shadowPad": 20,
    "sheet": "sheet-grow",
    "size": {
      "w": 180
    },
    "src": "human-body/art/hand-young.webp?v=64c987ce"
  },
  "heart": {
    "file": "heart",
    "px": [
      234,
      339
    ],
    "shadow": "human-body/art/heart-shadow.webp?v=d72aec5b",
    "shadowPad": 17,
    "sheet": "sheet-organs",
    "size": {
      "w": 200
    },
    "src": "human-body/art/heart.webp?v=a03c1a01"
  },
  "incisor": {
    "file": "incisor",
    "px": [
      298,
      451
    ],
    "shadow": "human-body/art/incisor-shadow.webp?v=b2135ec7",
    "shadowPad": 23,
    "sheet": "sheet-teeth",
    "size": {
      "w": 150
    },
    "src": "human-body/art/incisor.webp?v=40b6d327"
  },
  "jellyfish": {
    "file": "jellyfish",
    "px": [
      233,
      311
    ],
    "shadow": "human-body/art/jellyfish-shadow.webp?v=37e43736",
    "shadowPad": 16,
    "sheet": "sheet-animals",
    "size": {
      "w": 170
    },
    "src": "human-body/art/jellyfish.webp?v=2d15d4f7"
  },
  "key": {
    "file": "key",
    "px": [
      156,
      354
    ],
    "shadow": "human-body/art/key-shadow.webp?v=6a07d34a",
    "shadowPad": 18,
    "sheet": "sheet-gap",
    "size": {
      "w": 150
    },
    "src": "human-body/art/key.webp?v=455639f0"
  },
  "lamp-off": {
    "file": "lamp-off",
    "px": [
      268,
      354
    ],
    "shadow": "human-body/art/lamp-off-shadow.webp?v=144da0e2",
    "shadowPad": 18,
    "sheet": "sheet-senses",
    "size": {
      "w": 260
    },
    "src": "human-body/art/lamp-off.webp?v=190b5747"
  },
  "lamp-on": {
    "file": "lamp-on",
    "px": [
      313,
      354
    ],
    "shadow": "human-body/art/lamp-on-shadow.webp?v=2138be8c",
    "shadowPad": 18,
    "sheet": "sheet-senses",
    "size": {
      "w": 300
    },
    "src": "human-body/art/lamp-on.webp?v=037cd853"
  },
  "largeIntestine": {
    "file": "largeIntestine",
    "px": [
      320,
      326
    ],
    "shadow": "human-body/art/largeIntestine-shadow.webp?v=6aeb5679",
    "shadowPad": 16,
    "sheet": "sheet-organs",
    "size": {
      "w": 240
    },
    "src": "human-body/art/largeIntestine.webp?v=76e197a7"
  },
  "lion": {
    "file": "lion",
    "px": [
      311,
      323
    ],
    "shadow": "human-body/art/lion-shadow.webp?v=93f102b3",
    "shadowPad": 16,
    "sheet": "sheet-faces",
    "size": {
      "w": 200
    },
    "src": "human-body/art/lion.webp?v=bca75f92"
  },
  "liver": {
    "file": "liver",
    "px": [
      302,
      205
    ],
    "shadow": "human-body/art/liver-shadow.webp?v=f6e669c7",
    "shadowPad": 15,
    "sheet": "sheet-organs",
    "size": {
      "w": 240
    },
    "src": "human-body/art/liver.webp?v=2c046e18"
  },
  "lungs": {
    "file": "lungs",
    "px": [
      317,
      350
    ],
    "shadow": "human-body/art/lungs-shadow.webp?v=f37a97e2",
    "shadowPad": 18,
    "sheet": "sheet-organs",
    "size": {
      "w": 260
    },
    "src": "human-body/art/lungs.webp?v=536f68e0"
  },
  "meat": {
    "file": "meat",
    "px": [
      370,
      265
    ],
    "shadow": "human-body/art/meat-shadow.webp?v=2ad4f609",
    "shadowPad": 18,
    "sheet": "sheet-food",
    "size": {
      "w": 220
    },
    "src": "human-body/art/meat.webp?v=45ff4480"
  },
  "molar": {
    "file": "molar",
    "px": [
      323,
      422
    ],
    "shadow": "human-body/art/molar-shadow.webp?v=257747c5",
    "shadowPad": 21,
    "sheet": "sheet-teeth",
    "size": {
      "w": 170
    },
    "src": "human-body/art/molar.webp?v=e336398a"
  },
  "muscle-strong": {
    "file": "muscle-strong",
    "px": [
      198,
      428
    ],
    "shadow": "human-body/art/muscle-strong-shadow.webp?v=1e5a4bcf",
    "shadowPad": 21,
    "sheet": "sheet-grow",
    "size": {
      "w": 220
    },
    "src": "human-body/art/muscle-strong.webp?v=d85b8fd5"
  },
  "muscle-weak": {
    "file": "muscle-weak",
    "px": [
      108,
      414
    ],
    "shadow": "human-body/art/muscle-weak-shadow.webp?v=3281891d",
    "shadowPad": 21,
    "sheet": "sheet-grow",
    "size": {
      "w": 220
    },
    "src": "human-body/art/muscle-weak.webp?v=935d1209"
  },
  "nuts": {
    "file": "nuts",
    "px": [
      327,
      293
    ],
    "shadow": "human-body/art/nuts-shadow.webp?v=d9f20df3",
    "shadowPad": 16,
    "sheet": "sheet-food",
    "size": {
      "w": 220
    },
    "src": "human-body/art/nuts.webp?v=2ecb1029"
  },
  "olderAdult": {
    "file": "olderAdult",
    "px": [
      173,
      413
    ],
    "shadow": "human-body/art/olderAdult-shadow.webp?v=93856f06",
    "shadowPad": 21,
    "sheet": "sheet-life",
    "size": {
      "w": 140
    },
    "src": "human-body/art/olderAdult.webp?v=7531b9d6"
  },
  "oxygen": {
    "file": "oxygen",
    "px": [
      260,
      268
    ],
    "shadow": "human-body/art/oxygen-shadow.webp?v=a86ad332",
    "shadowPad": 13,
    "sheet": "sheet-blood",
    "size": {
      "w": 90
    },
    "src": "human-body/art/oxygen.webp?v=a3a725f3"
  },
  "premolar": {
    "file": "premolar",
    "px": [
      304,
      423
    ],
    "shadow": "human-body/art/premolar-shadow.webp?v=e33b4989",
    "shadowPad": 21,
    "sheet": "sheet-teeth",
    "size": {
      "w": 150
    },
    "src": "human-body/art/premolar.webp?v=cede760e"
  },
  "resting": {
    "file": "resting",
    "px": [
      541,
      792
    ],
    "shadow": "human-body/art/resting-shadow.webp?v=9865bec7",
    "shadowPad": 40,
    "sheet": "sheet-move",
    "size": {
      "w": 260
    },
    "src": "human-body/art/resting.webp?v=d92224e8"
  },
  "running": {
    "file": "running",
    "px": [
      515,
      900
    ],
    "shadow": "human-body/art/running-shadow.webp?v=ddfb686f",
    "shadowPad": 45,
    "sheet": "sheet-move",
    "size": {
      "w": 300
    },
    "src": "human-body/art/running.webp?v=350e649a"
  },
  "sheep": {
    "file": "sheep",
    "px": [
      311,
      289
    ],
    "shadow": "human-body/art/sheep-shadow.webp?v=b58dd34b",
    "shadowPad": 16,
    "sheet": "sheet-faces",
    "size": {
      "w": 200
    },
    "src": "human-body/art/sheep.webp?v=d1e297c8"
  },
  "shoe": {
    "file": "shoe",
    "px": [
      305,
      155
    ],
    "shadow": "human-body/art/shoe-shadow.webp?v=8621b987",
    "shadowPad": 15,
    "sheet": "sheet-gap",
    "size": {
      "w": 210
    },
    "src": "human-body/art/shoe.webp?v=ad6961e9"
  },
  "smallIntestine": {
    "file": "smallIntestine",
    "px": [
      260,
      285
    ],
    "shadow": "human-body/art/smallIntestine-shadow.webp?v=762e278f",
    "shadowPad": 14,
    "sheet": "sheet-organs",
    "size": {
      "w": 220
    },
    "src": "human-body/art/smallIntestine.webp?v=d4941d7b"
  },
  "sock": {
    "file": "sock",
    "px": [
      238,
      354
    ],
    "shadow": "human-body/art/sock-shadow.webp?v=71ce4755",
    "shadowPad": 18,
    "sheet": "sheet-gap",
    "size": {
      "w": 170
    },
    "src": "human-body/art/sock.webp?v=b5c09131"
  },
  "spoon": {
    "file": "spoon",
    "px": [
      94,
      358
    ],
    "shadow": "human-body/art/spoon-shadow.webp?v=6182a7b2",
    "shadowPad": 18,
    "sheet": "sheet-gap",
    "size": {
      "w": 90
    },
    "src": "human-body/art/spoon.webp?v=e44a54d8"
  },
  "stomach": {
    "file": "stomach",
    "px": [
      277,
      358
    ],
    "shadow": "human-body/art/stomach-shadow.webp?v=82b7a233",
    "shadowPad": 18,
    "sheet": "sheet-organs",
    "size": {
      "w": 220
    },
    "src": "human-body/art/stomach.webp?v=c6e991c3"
  },
  "teapot": {
    "file": "teapot",
    "px": [
      336,
      257
    ],
    "shadow": "human-body/art/teapot-shadow.webp?v=4a04176f",
    "shadowPad": 17,
    "sheet": "sheet-gap",
    "size": {
      "w": 230
    },
    "src": "human-body/art/teapot.webp?v=3a71b945"
  },
  "teenager": {
    "file": "teenager",
    "px": [
      170,
      421
    ],
    "shadow": "human-body/art/teenager-shadow.webp?v=8f3b2ef4",
    "shadowPad": 21,
    "sheet": "sheet-life",
    "size": {
      "w": 120
    },
    "src": "human-body/art/teenager.webp?v=aa42d99f"
  },
  "teeth-adult": {
    "file": "teeth-adult",
    "px": [
      310,
      171
    ],
    "shadow": "human-body/art/teeth-adult-shadow.webp?v=9c2e242f",
    "shadowPad": 16,
    "sheet": "sheet-grow",
    "size": {
      "w": 220
    },
    "src": "human-body/art/teeth-adult.webp?v=bb4d154a"
  },
  "teeth-child": {
    "file": "teeth-child",
    "px": [
      277,
      145
    ],
    "shadow": "human-body/art/teeth-child-shadow.webp?v=bb5b0455",
    "shadowPad": 14,
    "sheet": "sheet-grow",
    "size": {
      "w": 220
    },
    "src": "human-body/art/teeth-child.webp?v=1dea5e62"
  },
  "toddler": {
    "file": "toddler",
    "px": [
      150,
      283
    ],
    "shadow": "human-body/art/toddler-shadow.webp?v=50310285",
    "shadowPad": 14,
    "sheet": "sheet-life",
    "size": {
      "w": 90
    },
    "src": "human-body/art/toddler.webp?v=d16fbac2"
  },
  "umbrella": {
    "file": "umbrella",
    "px": [
      126,
      427
    ],
    "shadow": "human-body/art/umbrella-shadow.webp?v=4ff62756",
    "shadowPad": 21,
    "sheet": "sheet-gap",
    "size": {
      "w": 200
    },
    "src": "human-body/art/umbrella.webp?v=f2e48a90"
  },
  "water-drop": {
    "file": "water-drop",
    "px": [
      251,
      381
    ],
    "shadow": "human-body/art/water-drop-shadow.webp?v=a95d0a4b",
    "shadowPad": 19,
    "sheet": "sheet-blood",
    "size": {
      "w": 100
    },
    "src": "human-body/art/water-drop.webp?v=533cbde2"
  },
  "wolf": {
    "file": "wolf",
    "px": [
      286,
      307
    ],
    "shadow": "human-body/art/wolf-shadow.webp?v=d148e9d1",
    "shadowPad": 15,
    "sheet": "sheet-faces",
    "size": {
      "w": 200
    },
    "src": "human-body/art/wolf.webp?v=3e234a11"
  },
  "worm": {
    "file": "worm",
    "px": [
      337,
      106
    ],
    "shadow": "human-body/art/worm-shadow.webp?v=45c6ce17",
    "shadowPad": 17,
    "sheet": "sheet-animals",
    "size": {
      "w": 230
    },
    "src": "human-body/art/worm.webp?v=bf123aae"
  }
};
