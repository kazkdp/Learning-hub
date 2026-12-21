/* My Body: the painted art the app uses. WRITTEN BY art-brief/prepare.py: do not edit by hand.
   plates fill a picture's whole frame; pieces sit on top at x, y, w, h (the picture's own units);
   poses are other plates of the same view (the same figure, arms elsewhere); cutouts are the paper theatre's
   loose pieces (props, swap pieces, organs to lift out), each with its own soft shadow. */
window.BodyPlates = {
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
  "mouth": {
    "file": "mouth",
    "page": "#F6F0E4",
    "src": "human-body/art/mouth.webp?v=843bb206"
  },
  "palm": {
    "file": "hand-palm",
    "page": "#F6F0E4",
    "src": "human-body/art/hand-palm.webp?v=4c96b4c4"
  }
};
window.BodyPieces = {};
window.BodyPoses = {
  "front": {
    "ear": {
      "file": "pose-ear",
      "page": "#F6F0E4",
      "src": "human-body/art/pose-ear.webp?v=92044c50"
    },
    "feel": {
      "file": "pose-feel",
      "page": "#F6F0E4",
      "src": "human-body/art/pose-feel.webp?v=037f5da7"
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
  }
};
