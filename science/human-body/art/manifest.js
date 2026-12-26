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
  "adult-driving": {
    "file": "adult-driving",
    "px": [
      471,
      332
    ],
    "shadow": "human-body/art/adult-driving-shadow.webp?v=68f1f0ec",
    "shadowPad": 24,
    "sheet": "sheet-ages",
    "size": null,
    "src": "human-body/art/adult-driving.webp?v=bb10ed86"
  },
  "adult-with-baby": {
    "file": "adult-with-baby",
    "px": [
      180,
      495
    ],
    "shadow": "human-body/art/adult-with-baby-shadow.webp?v=a3cd2a69",
    "shadowPad": 25,
    "sheet": "sheet-ages",
    "size": null,
    "src": "human-body/art/adult-with-baby.webp?v=bef40402"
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
  "arm-cast": {
    "file": "arm-cast",
    "px": [
      209,
      440
    ],
    "shadow": "human-body/art/arm-cast-shadow.webp?v=08358c64",
    "shadowPad": 22,
    "sheet": "sheet-care-1",
    "size": null,
    "src": "human-body/art/arm-cast.webp?v=9d5c3e6a"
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
  "baby-milk": {
    "file": "baby-milk",
    "px": [
      298,
      451
    ],
    "shadow": "human-body/art/baby-milk-shadow.webp?v=1385ac62",
    "shadowPad": 23,
    "sheet": "sheet-ages",
    "size": null,
    "src": "human-body/art/baby-milk.webp?v=296019ec"
  },
  "bag": {
    "file": "bag",
    "px": [
      363,
      420
    ],
    "shadow": "human-body/art/bag-shadow.webp?v=29b0eac5",
    "shadowPad": 21,
    "sheet": "sheet-senses-2",
    "size": null,
    "src": "human-body/art/bag.webp?v=a79476d9"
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
  "balloon": {
    "file": "balloon",
    "px": [
      323,
      424
    ],
    "shadow": "human-body/art/balloon-shadow.webp?v=85ca5fda",
    "shadowPad": 21,
    "sheet": "sheet-moving",
    "size": null,
    "src": "human-body/art/balloon.webp?v=6c7c175d"
  },
  "banana": {
    "file": "banana",
    "px": [
      343,
      448
    ],
    "shadow": "human-body/art/banana-shadow.webp?v=95d73bc0",
    "shadowPad": 22,
    "sheet": "sheet-food-2",
    "size": null,
    "src": "human-body/art/banana.webp?v=7d25cc17"
  },
  "bark": {
    "file": "bark",
    "px": [
      352,
      393
    ],
    "shadow": "human-body/art/bark-shadow.webp?v=8f753f9a",
    "shadowPad": 20,
    "sheet": "sheet-touch",
    "size": null,
    "src": "human-body/art/bark.webp?v=ce2b7de6"
  },
  "beans": {
    "file": "beans",
    "px": [
      413,
      335
    ],
    "shadow": "human-body/art/beans-shadow.webp?v=add9dfd6",
    "shadowPad": 21,
    "sheet": "sheet-food-1",
    "size": null,
    "src": "human-body/art/beans.webp?v=615baacd"
  },
  "bed": {
    "file": "bed",
    "px": [
      477,
      262
    ],
    "shadow": "human-body/art/bed-shadow.webp?v=0d566762",
    "shadowPad": 24,
    "sheet": "sheet-home",
    "size": null,
    "src": "human-body/art/bed.webp?v=f8f3f430"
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
  "bell-ribbon": {
    "file": "bell-ribbon",
    "px": [
      312,
      457
    ],
    "shadow": "human-body/art/bell-ribbon-shadow.webp?v=752b02c8",
    "shadowPad": 23,
    "sheet": "sheet-senses-2",
    "size": null,
    "src": "human-body/art/bell-ribbon.webp?v=901ceee7"
  },
  "bin": {
    "file": "bin",
    "px": [
      318,
      406
    ],
    "shadow": "human-body/art/bin-shadow.webp?v=e0761cc1",
    "shadowPad": 20,
    "sheet": "sheet-home",
    "size": null,
    "src": "human-body/art/bin.webp?v=e8efd1ce"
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
  "blanket": {
    "file": "blanket",
    "px": [
      460,
      209
    ],
    "shadow": "human-body/art/blanket-shadow.webp?v=8516a813",
    "shadowPad": 23,
    "sheet": "sheet-home",
    "size": null,
    "src": "human-body/art/blanket.webp?v=e27a0e18"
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
  "book": {
    "file": "book",
    "px": [
      426,
      330
    ],
    "shadow": "human-body/art/book-shadow.webp?v=955d93de",
    "shadowPad": 21,
    "sheet": "sheet-light",
    "size": null,
    "src": "human-body/art/book.webp?v=6feb6d21"
  },
  "box": {
    "file": "box",
    "px": [
      414,
      382
    ],
    "shadow": "human-body/art/box-shadow.webp?v=4f686507",
    "shadowPad": 21,
    "sheet": "sheet-box",
    "size": null,
    "src": "human-body/art/box.webp?v=c24d2af0"
  },
  "box-lid": {
    "file": "box-lid",
    "px": [
      452,
      172
    ],
    "shadow": "human-body/art/box-lid-shadow.webp?v=8383c593",
    "shadowPad": 23,
    "sheet": "sheet-box",
    "size": null,
    "src": "human-body/art/box-lid.webp?v=db7af6d7"
  },
  "box-window": {
    "file": "box-window",
    "px": [
      416,
      382
    ],
    "shadow": "human-body/art/box-window-shadow.webp?v=d3c0beec",
    "shadowPad": 21,
    "sheet": "sheet-box",
    "size": null,
    "src": "human-body/art/box-window.webp?v=5dd57dea"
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
  "bread": {
    "file": "bread",
    "px": [
      421,
      394
    ],
    "shadow": "human-body/art/bread-shadow.webp?v=52b0ff2b",
    "shadowPad": 21,
    "sheet": "sheet-food-1",
    "size": null,
    "src": "human-body/art/bread.webp?v=5009d8f5"
  },
  "bread-bite": {
    "file": "bread-bite",
    "px": [
      373,
      361
    ],
    "shadow": "human-body/art/bread-bite-shadow.webp?v=818a0b70",
    "shadowPad": 19,
    "sheet": "sheet-food-steps",
    "size": null,
    "src": "human-body/art/bread-bite.webp?v=5c8b6e03"
  },
  "bread-bits": {
    "file": "bread-bits",
    "px": [
      394,
      253
    ],
    "shadow": "human-body/art/bread-bits-shadow.webp?v=1887a619",
    "shadowPad": 20,
    "sheet": "sheet-food-steps",
    "size": null,
    "src": "human-body/art/bread-bits.webp?v=2e36d463"
  },
  "broccoli": {
    "file": "broccoli",
    "px": [
      389,
      407
    ],
    "shadow": "human-body/art/broccoli-shadow.webp?v=6d321b13",
    "shadowPad": 20,
    "sheet": "sheet-food-2",
    "size": null,
    "src": "human-body/art/broccoli.webp?v=e7c277fd"
  },
  "bubble": {
    "file": "bubble",
    "px": [
      407,
      419
    ],
    "shadow": "human-body/art/bubble-shadow.webp?v=c742ab7d",
    "shadowPad": 21,
    "sheet": "sheet-moving",
    "size": null,
    "src": "human-body/art/bubble.webp?v=6961a782"
  },
  "butter": {
    "file": "butter",
    "px": [
      472,
      262
    ],
    "shadow": "human-body/art/butter-shadow.webp?v=07216708",
    "shadowPad": 24,
    "sheet": "sheet-food-3",
    "size": null,
    "src": "human-body/art/butter.webp?v=40a2dbfa"
  },
  "cake": {
    "file": "cake",
    "px": [
      403,
      402
    ],
    "shadow": "human-body/art/cake-shadow.webp?v=fe9058ad",
    "shadowPad": 20,
    "sheet": "sheet-food-3",
    "size": null,
    "src": "human-body/art/cake.webp?v=b244a910"
  },
  "camera": {
    "file": "camera",
    "px": [
      387,
      292
    ],
    "shadow": "human-body/art/camera-shadow.webp?v=a1330a54",
    "shadowPad": 19,
    "sheet": "sheet-ages",
    "size": null,
    "src": "human-body/art/camera.webp?v=1f0766a1"
  },
  "candle": {
    "file": "candle",
    "px": [
      166,
      429
    ],
    "shadow": "human-body/art/candle-shadow.webp?v=81736a18",
    "shadowPad": 21,
    "sheet": "sheet-light",
    "size": null,
    "src": "human-body/art/candle.webp?v=bb91621b"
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
  "carrot-cut": {
    "file": "carrot-cut",
    "px": [
      460,
      304
    ],
    "shadow": "human-body/art/carrot-cut-shadow.webp?v=01fc77c9",
    "shadowPad": 23,
    "sheet": "sheet-tooth-food",
    "size": null,
    "src": "human-body/art/carrot-cut.webp?v=07591c11"
  },
  "cat": {
    "file": "cat",
    "px": [
      456,
      306
    ],
    "shadow": "human-body/art/cat-shadow.webp?v=f82df6f6",
    "shadowPad": 23,
    "sheet": "sheet-touch",
    "size": null,
    "src": "human-body/art/cat.webp?v=ffc5fe14"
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
  "chair": {
    "file": "chair",
    "px": [
      308,
      450
    ],
    "shadow": "human-body/art/chair-shadow.webp?v=3a3cd190",
    "shadowPad": 22,
    "sheet": "sheet-hold-up",
    "size": null,
    "src": "human-body/art/chair.webp?v=516ad1e1"
  },
  "cheese": {
    "file": "cheese",
    "px": [
      385,
      362
    ],
    "shadow": "human-body/art/cheese-shadow.webp?v=6a39300e",
    "shadowPad": 19,
    "sheet": "sheet-food-3",
    "size": null,
    "src": "human-body/art/cheese.webp?v=d0c9faed"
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
  "chicken-torn": {
    "file": "chicken-torn",
    "px": [
      392,
      259
    ],
    "shadow": "human-body/art/chicken-torn-shadow.webp?v=8d22df9a",
    "shadowPad": 20,
    "sheet": "sheet-tooth-food",
    "size": null,
    "src": "human-body/art/chicken-torn.webp?v=44b75c45"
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
  "child-reading": {
    "file": "child-reading",
    "px": [
      327,
      486
    ],
    "shadow": "human-body/art/child-reading-shadow.webp?v=526019be",
    "shadowPad": 24,
    "sheet": "sheet-ages",
    "size": null,
    "src": "human-body/art/child-reading.webp?v=10c66cbd"
  },
  "cola": {
    "file": "cola",
    "px": [
      281,
      389
    ],
    "shadow": "human-body/art/cola-shadow.webp?v=09c6e97c",
    "shadowPad": 19,
    "sheet": "sheet-drinks",
    "size": null,
    "src": "human-body/art/cola.webp?v=c9447f2d"
  },
  "corn": {
    "file": "corn",
    "px": [
      443,
      241
    ],
    "shadow": "human-body/art/corn-shadow.webp?v=d8334bac",
    "shadowPad": 22,
    "sheet": "sheet-tooth-care",
    "size": null,
    "src": "human-body/art/corn.webp?v=ec57f3e2"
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
  "crisps": {
    "file": "crisps",
    "px": [
      467,
      327
    ],
    "shadow": "human-body/art/crisps-shadow.webp?v=dc84012b",
    "shadowPad": 23,
    "sheet": "sheet-food-3",
    "size": null,
    "src": "human-body/art/crisps.webp?v=21c9354c"
  },
  "cup": {
    "file": "cup",
    "px": [
      287,
      337
    ],
    "shadow": "human-body/art/cup-shadow.webp?v=959ca2f3",
    "shadowPad": 17,
    "sheet": "sheet-drinks",
    "size": null,
    "src": "human-body/art/cup.webp?v=57af7beb"
  },
  "cupboard": {
    "file": "cupboard",
    "px": [
      398,
      447
    ],
    "shadow": "human-body/art/cupboard-shadow.webp?v=525edef9",
    "shadowPad": 22,
    "sheet": "sheet-care-1",
    "size": null,
    "src": "human-body/art/cupboard.webp?v=e617302b"
  },
  "cycling": {
    "file": "cycling",
    "px": [
      445,
      471
    ],
    "shadow": "human-body/art/cycling-shadow.webp?v=9e388dbe",
    "shadowPad": 24,
    "sheet": "sheet-moving",
    "size": null,
    "src": "human-body/art/cycling.webp?v=8d123250"
  },
  "dancing": {
    "file": "dancing",
    "px": [
      284,
      480
    ],
    "shadow": "human-body/art/dancing-shadow.webp?v=e38d1547",
    "shadowPad": 24,
    "sheet": "sheet-moving",
    "size": null,
    "src": "human-body/art/dancing.webp?v=c4490560"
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
  "door-handle": {
    "file": "door-handle",
    "px": [
      281,
      416
    ],
    "shadow": "human-body/art/door-handle-shadow.webp?v=f911cc96",
    "shadowPad": 21,
    "sheet": "sheet-home",
    "size": null,
    "src": "human-body/art/door-handle.webp?v=4216cfff"
  },
  "door-hinge": {
    "file": "door-hinge",
    "px": [
      415,
      367
    ],
    "shadow": "human-body/art/door-hinge-shadow.webp?v=47144263",
    "shadowPad": 21,
    "sheet": "sheet-hold-up",
    "size": null,
    "src": "human-body/art/door-hinge.webp?v=5ebafb65"
  },
  "doorframe": {
    "file": "doorframe",
    "px": [
      300,
      447
    ],
    "shadow": "human-body/art/doorframe-shadow.webp?v=ee7733cf",
    "shadowPad": 22,
    "sheet": "sheet-care-2",
    "size": null,
    "src": "human-body/art/doorframe.webp?v=2bb380ff"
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
  "egg": {
    "file": "egg",
    "px": [
      404,
      357
    ],
    "shadow": "human-body/art/egg-shadow.webp?v=06817f52",
    "shadowPad": 20,
    "sheet": "sheet-food-1",
    "size": null,
    "src": "human-body/art/egg.webp?v=e80be437"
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
  "fish-food": {
    "file": "fish-food",
    "px": [
      436,
      243
    ],
    "shadow": "human-body/art/fish-food-shadow.webp?v=10bfcc1c",
    "shadowPad": 22,
    "sheet": "sheet-food-2",
    "size": null,
    "src": "human-body/art/fish-food.webp?v=8fcb3fd7"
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
  "foam": {
    "file": "foam",
    "px": [
      426,
      305
    ],
    "shadow": "human-body/art/foam-shadow.webp?v=431aba72",
    "shadowPad": 21,
    "sheet": "sheet-hands",
    "size": null,
    "src": "human-body/art/foam.webp?v=bdada248"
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
  "food-goodness": {
    "file": "food-goodness",
    "px": [
      248,
      183
    ],
    "shadow": "human-body/art/food-goodness-shadow.webp?v=067ab85c",
    "shadowPad": 12,
    "sheet": "sheet-food-steps",
    "size": null,
    "src": "human-body/art/food-goodness.webp?v=93d141e1"
  },
  "food-left": {
    "file": "food-left",
    "px": [
      427,
      205
    ],
    "shadow": "human-body/art/food-left-shadow.webp?v=e5af663d",
    "shadowPad": 21,
    "sheet": "sheet-food-steps",
    "size": null,
    "src": "human-body/art/food-left.webp?v=7070f9e8"
  },
  "food-soup": {
    "file": "food-soup",
    "px": [
      435,
      293
    ],
    "shadow": "human-body/art/food-soup-shadow.webp?v=eae694f1",
    "shadowPad": 22,
    "sheet": "sheet-food-steps",
    "size": null,
    "src": "human-body/art/food-soup.webp?v=4769c67b"
  },
  "footprint": {
    "file": "footprint",
    "px": [
      347,
      437
    ],
    "shadow": "human-body/art/footprint-shadow.webp?v=83f1eba3",
    "shadowPad": 22,
    "sheet": "sheet-touch",
    "size": null,
    "src": "human-body/art/footprint.webp?v=93c3e653"
  },
  "glass-water": {
    "file": "glass-water",
    "px": [
      280,
      389
    ],
    "shadow": "human-body/art/glass-water-shadow.webp?v=fade7c76",
    "shadowPad": 19,
    "sheet": "sheet-drinks",
    "size": null,
    "src": "human-body/art/glass-water.webp?v=330a7bb6"
  },
  "gloves": {
    "file": "gloves",
    "px": [
      415,
      359
    ],
    "shadow": "human-body/art/gloves-shadow.webp?v=b0138b33",
    "shadowPad": 21,
    "sheet": "sheet-sun-care",
    "size": null,
    "src": "human-body/art/gloves.webp?v=f15a9d23"
  },
  "grip-fingers": {
    "file": "grip-fingers",
    "px": [
      336,
      389
    ],
    "shadow": "human-body/art/grip-fingers-shadow.webp?v=ea20d7da",
    "shadowPad": 19,
    "sheet": "sheet-hands",
    "size": null,
    "src": "human-body/art/grip-fingers.webp?v=e07f2369"
  },
  "grip-thumb": {
    "file": "grip-thumb",
    "px": [
      114,
      147
    ],
    "shadow": "human-body/art/grip-thumb-shadow.webp?v=1f39604d",
    "shadowPad": 8,
    "sheet": "sheet-hands",
    "size": null,
    "src": "human-body/art/grip-thumb.webp?v=71424de4"
  },
  "hairbrush": {
    "file": "hairbrush",
    "px": [
      418,
      421
    ],
    "shadow": "human-body/art/hairbrush-shadow.webp?v=2f56af7f",
    "shadowPad": 21,
    "sheet": "sheet-wash",
    "size": null,
    "src": "human-body/art/hairbrush.webp?v=d2340a30"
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
  "hands-open": {
    "file": "hands-open",
    "px": [
      417,
      402
    ],
    "shadow": "human-body/art/hands-open-shadow.webp?v=89b1dc69",
    "shadowPad": 21,
    "sheet": "sheet-hands",
    "size": null,
    "src": "human-body/art/hands-open.webp?v=da930e25"
  },
  "head-baby": {
    "file": "head-baby",
    "px": [
      370,
      428
    ],
    "shadow": "human-body/art/head-baby-shadow.webp?v=99cb2497",
    "shadowPad": 21,
    "sheet": "sheet-heads",
    "size": null,
    "src": "human-body/art/head-baby.webp?v=0d9c68c2"
  },
  "head-child": {
    "file": "head-child",
    "px": [
      358,
      438
    ],
    "shadow": "human-body/art/head-child-shadow.webp?v=cc44c6ea",
    "shadowPad": 22,
    "sheet": "sheet-heads",
    "size": null,
    "src": "human-body/art/head-child.webp?v=cef97e74"
  },
  "head-child-messy": {
    "file": "head-child-messy",
    "px": [
      360,
      452
    ],
    "shadow": "human-body/art/head-child-messy-shadow.webp?v=301447c6",
    "shadowPad": 23,
    "sheet": "sheet-heads",
    "size": null,
    "src": "human-body/art/head-child-messy.webp?v=c8f839d2"
  },
  "head-older": {
    "file": "head-older",
    "px": [
      386,
      455
    ],
    "shadow": "human-body/art/head-older-shadow.webp?v=1a3d7a33",
    "shadowPad": 23,
    "sheet": "sheet-heads",
    "size": null,
    "src": "human-body/art/head-older.webp?v=1173e4d3"
  },
  "head-tongue": {
    "file": "head-tongue",
    "px": [
      369,
      453
    ],
    "shadow": "human-body/art/head-tongue-shadow.webp?v=eaeff5b5",
    "shadowPad": 23,
    "sheet": "sheet-heads",
    "size": null,
    "src": "human-body/art/head-tongue.webp?v=7df300e2"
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
  "helmet": {
    "file": "helmet",
    "px": [
      378,
      399
    ],
    "shadow": "human-body/art/helmet-shadow.webp?v=27d1acd3",
    "shadowPad": 20,
    "sheet": "sheet-hold-up",
    "size": null,
    "src": "human-body/art/helmet.webp?v=c0537f3f"
  },
  "ice": {
    "file": "ice",
    "px": [
      309,
      305
    ],
    "shadow": "human-body/art/ice-shadow.webp?v=4ad27e4b",
    "shadowPad": 15,
    "sheet": "sheet-box",
    "size": null,
    "src": "human-body/art/ice.webp?v=83953e50"
  },
  "ice-lolly": {
    "file": "ice-lolly",
    "px": [
      211,
      460
    ],
    "shadow": "human-body/art/ice-lolly-shadow.webp?v=42ab9c4f",
    "shadowPad": 23,
    "sheet": "sheet-senses-2",
    "size": null,
    "src": "human-body/art/ice-lolly.webp?v=a36e14c7"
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
  "jars": {
    "file": "jars",
    "px": [
      273,
      448
    ],
    "shadow": "human-body/art/jars-shadow.webp?v=a189e774",
    "shadowPad": 22,
    "sheet": "sheet-care-2",
    "size": null,
    "src": "human-body/art/jars.webp?v=6d8b2c7d"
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
  "juice": {
    "file": "juice",
    "px": [
      281,
      389
    ],
    "shadow": "human-body/art/juice-shadow.webp?v=d92415c5",
    "shadowPad": 19,
    "sheet": "sheet-drinks",
    "size": null,
    "src": "human-body/art/juice.webp?v=3962ad2d"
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
  "kite": {
    "file": "kite",
    "px": [
      274,
      478
    ],
    "shadow": "human-body/art/kite-shadow.webp?v=4aae843c",
    "shadowPad": 24,
    "sheet": "sheet-senses-2",
    "size": null,
    "src": "human-body/art/kite.webp?v=31840f60"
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
  "lemon": {
    "file": "lemon",
    "px": [
      361,
      355
    ],
    "shadow": "human-body/art/lemon-shadow.webp?v=bedffa90",
    "shadowPad": 18,
    "sheet": "sheet-food-3",
    "size": null,
    "src": "human-body/art/lemon.webp?v=106d01cb"
  },
  "lens": {
    "file": "lens",
    "px": [
      403,
      444
    ],
    "shadow": "human-body/art/lens-shadow.webp?v=cb4d5e2e",
    "shadowPad": 22,
    "sheet": "sheet-wash",
    "size": null,
    "src": "human-body/art/lens.webp?v=59860dd7"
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
  "long-sleeves": {
    "file": "long-sleeves",
    "px": [
      486,
      380
    ],
    "shadow": "human-body/art/long-sleeves-shadow.webp?v=97046b76",
    "shadowPad": 24,
    "sheet": "sheet-sun-care",
    "size": null,
    "src": "human-body/art/long-sleeves.webp?v=50a7e297"
  },
  "lunchbox": {
    "file": "lunchbox",
    "px": [
      389,
      441
    ],
    "shadow": "human-body/art/lunchbox-shadow.webp?v=9133087e",
    "shadowPad": 22,
    "sheet": "sheet-tooth-food",
    "size": null,
    "src": "human-body/art/lunchbox.webp?v=fa512efa"
  },
  "lung-clean": {
    "file": "lung-clean",
    "px": [
      283,
      465
    ],
    "shadow": "human-body/art/lung-clean-shadow.webp?v=b1c072e9",
    "shadowPad": 23,
    "sheet": "sheet-care-1",
    "size": null,
    "src": "human-body/art/lung-clean.webp?v=f5a97a78"
  },
  "lung-smoky": {
    "file": "lung-smoky",
    "px": [
      284,
      465
    ],
    "shadow": "human-body/art/lung-smoky-shadow.webp?v=d2f1a465",
    "shadowPad": 23,
    "sheet": "sheet-care-1",
    "size": null,
    "src": "human-body/art/lung-smoky.webp?v=a1e8faee"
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
  "medicine-bottle": {
    "file": "medicine-bottle",
    "px": [
      241,
      433
    ],
    "shadow": "human-body/art/medicine-bottle-shadow.webp?v=1716b28b",
    "shadowPad": 22,
    "sheet": "sheet-care-2",
    "size": null,
    "src": "human-body/art/medicine-bottle.webp?v=476be3eb"
  },
  "milk": {
    "file": "milk",
    "px": [
      304,
      420
    ],
    "shadow": "human-body/art/milk-shadow.webp?v=2d8be497",
    "shadowPad": 21,
    "sheet": "sheet-food-3",
    "size": null,
    "src": "human-body/art/milk.webp?v=26fba0f9"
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
  "moon": {
    "file": "moon",
    "px": [
      376,
      382
    ],
    "shadow": "human-body/art/moon-shadow.webp?v=af68dde7",
    "shadowPad": 19,
    "sheet": "sheet-light",
    "size": null,
    "src": "human-body/art/moon.webp?v=71f755d6"
  },
  "mouth-child": {
    "file": "mouth-child",
    "px": [
      428,
      259
    ],
    "shadow": "human-body/art/mouth-child-shadow.webp?v=1ae09bd6",
    "shadowPad": 21,
    "sheet": "sheet-heads",
    "size": null,
    "src": "human-body/art/mouth-child.webp?v=db58a071"
  },
  "mud": {
    "file": "mud",
    "px": [
      370,
      296
    ],
    "shadow": "human-body/art/mud-shadow.webp?v=d6591dfd",
    "shadowPad": 18,
    "sheet": "sheet-hands",
    "size": null,
    "src": "human-body/art/mud.webp?v=dffb3642"
  },
  "mug": {
    "file": "mug",
    "px": [
      366,
      427
    ],
    "shadow": "human-body/art/mug-shadow.webp?v=7184ba8e",
    "shadowPad": 21,
    "sheet": "sheet-box",
    "size": null,
    "src": "human-body/art/mug.webp?v=f5a930d6"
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
  "nuts-ground": {
    "file": "nuts-ground",
    "px": [
      390,
      310
    ],
    "shadow": "human-body/art/nuts-ground-shadow.webp?v=39f22f35",
    "shadowPad": 20,
    "sheet": "sheet-tooth-food",
    "size": null,
    "src": "human-body/art/nuts-ground.webp?v=3b230cba"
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
  "orange": {
    "file": "orange",
    "px": [
      408,
      396
    ],
    "shadow": "human-body/art/orange-shadow.webp?v=150ab5d5",
    "shadowPad": 20,
    "sheet": "sheet-food-2",
    "size": null,
    "src": "human-body/art/orange.webp?v=df415faa"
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
  "paint-marks": {
    "file": "paint-marks",
    "px": [
      364,
      300
    ],
    "shadow": "human-body/art/paint-marks-shadow.webp?v=84fcb0f0",
    "shadowPad": 18,
    "sheet": "sheet-hands",
    "size": null,
    "src": "human-body/art/paint-marks.webp?v=04fbf412"
  },
  "pasta": {
    "file": "pasta",
    "px": [
      418,
      339
    ],
    "shadow": "human-body/art/pasta-shadow.webp?v=f3d9bfe6",
    "shadowPad": 21,
    "sheet": "sheet-food-1",
    "size": null,
    "src": "human-body/art/pasta.webp?v=927088d8"
  },
  "pea": {
    "file": "pea",
    "px": [
      202,
      201
    ],
    "shadow": "human-body/art/pea-shadow.webp?v=9132afbb",
    "shadowPad": 10,
    "sheet": "sheet-food-steps",
    "size": null,
    "src": "human-body/art/pea.webp?v=8b725f7e"
  },
  "person-adult": {
    "file": "person-adult",
    "px": [
      641,
      1400
    ],
    "shadow": "human-body/art/person-adult-shadow.webp?v=684087ab",
    "shadowPad": 70,
    "sheet": "person-adult",
    "size": null,
    "src": "human-body/art/person-adult.webp?v=cdd9698d"
  },
  "person-baby": {
    "file": "person-baby",
    "px": [
      867,
      1400
    ],
    "shadow": "human-body/art/person-baby-shadow.webp?v=e93c68e5",
    "shadowPad": 70,
    "sheet": "person-baby",
    "size": null,
    "src": "human-body/art/person-baby.webp?v=10db9582"
  },
  "person-chair": {
    "file": "person-chair",
    "px": [
      804,
      1400
    ],
    "shadow": "human-body/art/person-chair-shadow.webp?v=cec89843",
    "shadowPad": 70,
    "sheet": "person-chair",
    "size": null,
    "src": "human-body/art/person-chair.webp?v=97ed20b5"
  },
  "person-child": {
    "file": "person-child",
    "px": [
      630,
      1400
    ],
    "shadow": "human-body/art/person-child-shadow.webp?v=808662e7",
    "shadowPad": 70,
    "sheet": "person-child",
    "size": null,
    "src": "human-body/art/person-child.webp?v=434d18bf"
  },
  "person-older": {
    "file": "person-older",
    "px": [
      655,
      1400
    ],
    "shadow": "human-body/art/person-older-shadow.webp?v=8ef044c2",
    "shadowPad": 70,
    "sheet": "person-older",
    "size": null,
    "src": "human-body/art/person-older.webp?v=8f1a0851"
  },
  "person-teenager": {
    "file": "person-teenager",
    "px": [
      578,
      1400
    ],
    "shadow": "human-body/art/person-teenager-shadow.webp?v=4facda48",
    "shadowPad": 70,
    "sheet": "person-teenager",
    "size": null,
    "src": "human-body/art/person-teenager.webp?v=02d15b1d"
  },
  "person-toddler": {
    "file": "person-toddler",
    "px": [
      748,
      1400
    ],
    "shadow": "human-body/art/person-toddler-shadow.webp?v=0265b024",
    "shadowPad": 70,
    "sheet": "person-toddler",
    "size": null,
    "src": "human-body/art/person-toddler.webp?v=c59133d4"
  },
  "phone": {
    "file": "phone",
    "px": [
      429,
      346
    ],
    "shadow": "human-body/art/phone-shadow.webp?v=3ec95b9d",
    "shadowPad": 21,
    "sheet": "sheet-senses-2",
    "size": null,
    "src": "human-body/art/phone.webp?v=6610fcdf"
  },
  "plaster-knee": {
    "file": "plaster-knee",
    "px": [
      456,
      164
    ],
    "shadow": "human-body/art/plaster-knee-shadow.webp?v=c24aac64",
    "shadowPad": 23,
    "sheet": "sheet-care-2",
    "size": null,
    "src": "human-body/art/plaster-knee.webp?v=dcde9077"
  },
  "plate": {
    "file": "plate",
    "px": [
      433,
      440
    ],
    "shadow": "human-body/art/plate-shadow.webp?v=9769078c",
    "shadowPad": 22,
    "sheet": "sheet-tooth-food",
    "size": null,
    "src": "human-body/art/plate.webp?v=f7db2832"
  },
  "pot-lid": {
    "file": "pot-lid",
    "px": [
      427,
      200
    ],
    "shadow": "human-body/art/pot-lid-shadow.webp?v=718f9903",
    "shadowPad": 21,
    "sheet": "sheet-drinks",
    "size": null,
    "src": "human-body/art/pot-lid.webp?v=e6dd63ba"
  },
  "potato": {
    "file": "potato",
    "px": [
      415,
      312
    ],
    "shadow": "human-body/art/potato-shadow.webp?v=655da414",
    "shadowPad": 21,
    "sheet": "sheet-food-1",
    "size": null,
    "src": "human-body/art/potato.webp?v=f9517104"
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
  "rainbow": {
    "file": "rainbow",
    "px": [
      470,
      308
    ],
    "shadow": "human-body/art/rainbow-shadow.webp?v=335250b1",
    "shadowPad": 24,
    "sheet": "sheet-senses-2",
    "size": null,
    "src": "human-body/art/rainbow.webp?v=6137bf22"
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
  "rice": {
    "file": "rice",
    "px": [
      404,
      334
    ],
    "shadow": "human-body/art/rice-shadow.webp?v=51d36908",
    "shadowPad": 20,
    "sheet": "sheet-food-1",
    "size": null,
    "src": "human-body/art/rice.webp?v=7b1950ad"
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
  "sand": {
    "file": "sand",
    "px": [
      485,
      82
    ],
    "shadow": "human-body/art/sand-shadow.webp?v=8c604e76",
    "shadowPad": 24,
    "sheet": "sheet-touch",
    "size": null,
    "src": "human-body/art/sand.webp?v=28b83a2b"
  },
  "sandwich": {
    "file": "sandwich",
    "px": [
      446,
      338
    ],
    "shadow": "human-body/art/sandwich-shadow.webp?v=b0b7123b",
    "shadowPad": 22,
    "sheet": "sheet-food-2",
    "size": null,
    "src": "human-body/art/sandwich.webp?v=c529dc30"
  },
  "scarf": {
    "file": "scarf",
    "px": [
      411,
      438
    ],
    "shadow": "human-body/art/scarf-shadow.webp?v=71fc0e08",
    "shadowPad": 22,
    "sheet": "sheet-sun-care",
    "size": null,
    "src": "human-body/art/scarf.webp?v=a47e9bfe"
  },
  "seeds": {
    "file": "seeds",
    "px": [
      392,
      313
    ],
    "shadow": "human-body/art/seeds-shadow.webp?v=21c6fa12",
    "shadowPad": 20,
    "sheet": "sheet-tooth-food",
    "size": null,
    "src": "human-body/art/seeds.webp?v=ad5cd462"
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
  "side-arm": {
    "file": "side-arm",
    "px": [
      153,
      816
    ],
    "shadow": "human-body/art/side-arm-shadow.webp?v=475c94d1",
    "shadowPad": 41,
    "sheet": "sheet-side",
    "size": null,
    "src": "human-body/art/side-arm.webp?v=68cb3476"
  },
  "side-body": {
    "file": "side-body",
    "px": [
      242,
      790
    ],
    "shadow": "human-body/art/side-body-shadow.webp?v=75aa7d77",
    "shadowPad": 40,
    "sheet": "sheet-side",
    "size": null,
    "src": "human-body/art/side-body.webp?v=c20d4511"
  },
  "side-head": {
    "file": "side-head",
    "px": [
      293,
      457
    ],
    "shadow": "human-body/art/side-head-shadow.webp?v=722b6c17",
    "shadowPad": 23,
    "sheet": "sheet-side",
    "size": null,
    "src": "human-body/art/side-head.webp?v=e9236608"
  },
  "side-leg": {
    "file": "side-leg",
    "px": [
      235,
      898
    ],
    "shadow": "human-body/art/side-leg-shadow.webp?v=9f990c40",
    "shadowPad": 45,
    "sheet": "sheet-side",
    "size": null,
    "src": "human-body/art/side-leg.webp?v=fd7cde87"
  },
  "side-leg-bones": {
    "file": "side-leg-bones",
    "px": [
      242,
      861
    ],
    "shadow": "human-body/art/side-leg-bones-shadow.webp?v=3ca2cddf",
    "shadowPad": 43,
    "sheet": "sheet-side",
    "size": null,
    "src": "human-body/art/side-leg-bones.webp?v=db23e33b"
  },
  "sink": {
    "file": "sink",
    "px": [
      460,
      303
    ],
    "shadow": "human-body/art/sink-shadow.webp?v=7bab22b2",
    "shadowPad": 23,
    "sheet": "sheet-wash",
    "size": null,
    "src": "human-body/art/sink.webp?v=13c6a3a3"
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
  "soap": {
    "file": "soap",
    "px": [
      254,
      427
    ],
    "shadow": "human-body/art/soap-shadow.webp?v=171fcf5b",
    "shadowPad": 21,
    "sheet": "sheet-wash",
    "size": null,
    "src": "human-body/art/soap.webp?v=12b8bff0"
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
  "soup-pot": {
    "file": "soup-pot",
    "px": [
      477,
      348
    ],
    "shadow": "human-body/art/soup-pot-shadow.webp?v=40be2b59",
    "shadowPad": 24,
    "sheet": "sheet-drinks",
    "size": null,
    "src": "human-body/art/soup-pot.webp?v=466c0be6"
  },
  "sponge": {
    "file": "sponge",
    "px": [
      410,
      353
    ],
    "shadow": "human-body/art/sponge-shadow.webp?v=90fb9275",
    "shadowPad": 20,
    "sheet": "sheet-touch",
    "size": null,
    "src": "human-body/art/sponge.webp?v=663c77d1"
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
  "stairs": {
    "file": "stairs",
    "px": [
      440,
      344
    ],
    "shadow": "human-body/art/stairs-shadow.webp?v=2606d6cb",
    "shadowPad": 22,
    "sheet": "sheet-hold-up",
    "size": null,
    "src": "human-body/art/stairs.webp?v=0ff47269"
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
  "stone": {
    "file": "stone",
    "px": [
      402,
      278
    ],
    "shadow": "human-body/art/stone-shadow.webp?v=63f7e9e8",
    "shadowPad": 20,
    "sheet": "sheet-box",
    "size": null,
    "src": "human-body/art/stone.webp?v=9a91657b"
  },
  "strawberry": {
    "file": "strawberry",
    "px": [
      310,
      390
    ],
    "shadow": "human-body/art/strawberry-shadow.webp?v=0f1a1194",
    "shadowPad": 20,
    "sheet": "sheet-food-2",
    "size": null,
    "src": "human-body/art/strawberry.webp?v=c30885e7"
  },
  "sun": {
    "file": "sun",
    "px": [
      433,
      435
    ],
    "shadow": "human-body/art/sun-shadow.webp?v=bf99fc1c",
    "shadowPad": 22,
    "sheet": "sheet-light",
    "size": null,
    "src": "human-body/art/sun.webp?v=aa8fd691"
  },
  "suncream": {
    "file": "suncream",
    "px": [
      215,
      407
    ],
    "shadow": "human-body/art/suncream-shadow.webp?v=9b775ef4",
    "shadowPad": 20,
    "sheet": "sheet-sun-care",
    "size": null,
    "src": "human-body/art/suncream.webp?v=bf615090"
  },
  "sunglasses": {
    "file": "sunglasses",
    "px": [
      422,
      152
    ],
    "shadow": "human-body/art/sunglasses-shadow.webp?v=01754096",
    "shadowPad": 21,
    "sheet": "sheet-sun-care",
    "size": null,
    "src": "human-body/art/sunglasses.webp?v=59b8c1f1"
  },
  "sunhat": {
    "file": "sunhat",
    "px": [
      470,
      298
    ],
    "shadow": "human-body/art/sunhat-shadow.webp?v=3b77fa93",
    "shadowPad": 24,
    "sheet": "sheet-sun-care",
    "size": null,
    "src": "human-body/art/sunhat.webp?v=c96402b2"
  },
  "swimming": {
    "file": "swimming",
    "px": [
      478,
      235
    ],
    "shadow": "human-body/art/swimming-shadow.webp?v=24a12012",
    "shadowPad": 24,
    "sheet": "sheet-moving",
    "size": null,
    "src": "human-body/art/swimming.webp?v=07800c3a"
  },
  "tablet": {
    "file": "tablet",
    "px": [
      347,
      292
    ],
    "shadow": "human-body/art/tablet-shadow.webp?v=70a056d1",
    "shadowPad": 17,
    "sheet": "sheet-care-2",
    "size": null,
    "src": "human-body/art/tablet.webp?v=f970ed93"
  },
  "tap": {
    "file": "tap",
    "px": [
      418,
      312
    ],
    "shadow": "human-body/art/tap-shadow.webp?v=b1480230",
    "shadowPad": 21,
    "sheet": "sheet-wash",
    "size": null,
    "src": "human-body/art/tap.webp?v=9c6d002b"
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
  "tent": {
    "file": "tent",
    "px": [
      486,
      364
    ],
    "shadow": "human-body/art/tent-shadow.webp?v=aed283ca",
    "shadowPad": 24,
    "sheet": "sheet-hold-up",
    "size": null,
    "src": "human-body/art/tent.webp?v=e11ec5cf"
  },
  "tent-poles": {
    "file": "tent-poles",
    "px": [
      459,
      364
    ],
    "shadow": "human-body/art/tent-poles-shadow.webp?v=3f966c5b",
    "shadowPad": 23,
    "sheet": "sheet-hold-up",
    "size": null,
    "src": "human-body/art/tent-poles.webp?v=1654e596"
  },
  "tissue": {
    "file": "tissue",
    "px": [
      445,
      291
    ],
    "shadow": "human-body/art/tissue-shadow.webp?v=23132d0f",
    "shadowPad": 22,
    "sheet": "sheet-home",
    "size": null,
    "src": "human-body/art/tissue.webp?v=39110f96"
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
  "toddler-walking": {
    "file": "toddler-walking",
    "px": [
      338,
      482
    ],
    "shadow": "human-body/art/toddler-walking-shadow.webp?v=47dc78a4",
    "shadowPad": 24,
    "sheet": "sheet-ages",
    "size": null,
    "src": "human-body/art/toddler-walking.webp?v=361d4edd"
  },
  "tooth-clean": {
    "file": "tooth-clean",
    "px": [
      375,
      404
    ],
    "shadow": "human-body/art/tooth-clean-shadow.webp?v=15ddf5e4",
    "shadowPad": 20,
    "sheet": "sheet-tooth-care",
    "size": null,
    "src": "human-body/art/tooth-clean.webp?v=f39f1c05"
  },
  "tooth-film": {
    "file": "tooth-film",
    "px": [
      375,
      404
    ],
    "shadow": "human-body/art/tooth-film-shadow.webp?v=77997b6d",
    "shadowPad": 20,
    "sheet": "sheet-tooth-care",
    "size": null,
    "src": "human-body/art/tooth-film.webp?v=f0e7fede"
  },
  "tooth-hole": {
    "file": "tooth-hole",
    "px": [
      375,
      404
    ],
    "shadow": "human-body/art/tooth-hole-shadow.webp?v=e772d496",
    "shadowPad": 20,
    "sheet": "sheet-tooth-care",
    "size": null,
    "src": "human-body/art/tooth-hole.webp?v=ec900062"
  },
  "toothbrush": {
    "file": "toothbrush",
    "px": [
      448,
      132
    ],
    "shadow": "human-body/art/toothbrush-shadow.webp?v=4f47527e",
    "shadowPad": 22,
    "sheet": "sheet-tooth-care",
    "size": null,
    "src": "human-body/art/toothbrush.webp?v=85dd2763"
  },
  "toothpaste": {
    "file": "toothpaste",
    "px": [
      433,
      205
    ],
    "shadow": "human-body/art/toothpaste-shadow.webp?v=cdfe886f",
    "shadowPad": 22,
    "sheet": "sheet-tooth-care",
    "size": null,
    "src": "human-body/art/toothpaste.webp?v=696c7a38"
  },
  "torch": {
    "file": "torch",
    "px": [
      439,
      217
    ],
    "shadow": "human-body/art/torch-shadow.webp?v=bdb0022a",
    "shadowPad": 22,
    "sheet": "sheet-light",
    "size": null,
    "src": "human-body/art/torch.webp?v=8fade4e9"
  },
  "towel": {
    "file": "towel",
    "px": [
      451,
      305
    ],
    "shadow": "human-body/art/towel-shadow.webp?v=eada9a64",
    "shadowPad": 23,
    "sheet": "sheet-wash",
    "size": null,
    "src": "human-body/art/towel.webp?v=0d34a493"
  },
  "tree": {
    "file": "tree",
    "px": [
      453,
      438
    ],
    "shadow": "human-body/art/tree-shadow.webp?v=9ed350b4",
    "shadowPad": 23,
    "sheet": "sheet-light",
    "size": null,
    "src": "human-body/art/tree.webp?v=5eee9ed2"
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
  "vape": {
    "file": "vape",
    "px": [
      102,
      448
    ],
    "shadow": "human-body/art/vape-shadow.webp?v=2986ba1d",
    "shadowPad": 22,
    "sheet": "sheet-care-1",
    "size": null,
    "src": "human-body/art/vape.webp?v=5608ff07"
  },
  "wall": {
    "file": "wall",
    "px": [
      442,
      255
    ],
    "shadow": "human-body/art/wall-shadow.webp?v=663a228f",
    "shadowPad": 22,
    "sheet": "sheet-touch",
    "size": null,
    "src": "human-body/art/wall.webp?v=35fe0a52"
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
  "wheelchair-basketball": {
    "file": "wheelchair-basketball",
    "px": [
      346,
      490
    ],
    "shadow": "human-body/art/wheelchair-basketball-shadow.webp?v=5dbd5e21",
    "shadowPad": 24,
    "sheet": "sheet-moving",
    "size": null,
    "src": "human-body/art/wheelchair-basketball.webp?v=dcbfb277"
  },
  "window": {
    "file": "window",
    "px": [
      394,
      381
    ],
    "shadow": "human-body/art/window-shadow.webp?v=83b8e8e1",
    "shadowPad": 20,
    "sheet": "sheet-home",
    "size": null,
    "src": "human-body/art/window.webp?v=50689f05"
  },
  "wine-glass": {
    "file": "wine-glass",
    "px": [
      224,
      445
    ],
    "shadow": "human-body/art/wine-glass-shadow.webp?v=fbe623d8",
    "shadowPad": 22,
    "sheet": "sheet-care-1",
    "size": null,
    "src": "human-body/art/wine-glass.webp?v=028d52cf"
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
