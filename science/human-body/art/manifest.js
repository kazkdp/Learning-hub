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
  "palm": {
    "file": "hand-palm",
    "page": "#F6F0E4",
    "src": "human-body/art/hand-palm.webp?v=4c96b4c4"
  }
};
window.BodyPieces = {};
window.BodyPoses = {};
window.BodyCutouts = {};
