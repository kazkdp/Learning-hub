Lessons.questions['pond-shore'] = [
  {"id": "l6-crab-home", "large": true, "step": 1, "kind": "make", "view": "garden", "choices": ["shore", "pond"], "ask": "Where does the crab live?", "tip": "Look for the waves and the sand.", "yes": "Yes! At the seashore.", "needs": [], "place": "garden-shore", "source": "crab", "cards": true},
  {"id": "l6-frog-home", "large": true, "step": 1, "kind": "make", "view": "garden", "choices": ["pond", "shore"], "ask": "Where does the frog live?", "tip": "Look for the garden.", "yes": "Yes! By the pond.", "needs": ["frog"], "place": "garden-pond", "source": "frog", "cards": true},
  {"id": "l6-shore", "large": true, "step": 1, "kind": "cards", "view": "garden", "choices": ["shore", "pond"], "ask": "Tap the seashore.", "tip": "The sea has waves.", "yes": "Yes! The seashore.", "needs": [], "place": "garden-shore", "cards": true},
  {"id": "l6-pond", "large": true, "step": 1, "kind": "cards", "view": "garden", "choices": ["pond", "shore"], "ask": "Tap the pond.", "tip": "It is small, with grass around it.", "yes": "Yes! The pond.", "needs": [], "place": "garden-pond", "cards": true},
  {"id": "l6-jump", "step": 2, "kind": "make", "view": "pond", "choices": ["frog", "snail", "butterfly"], "ask": "Go near the frog.", "tip": "It sits by the water.", "yes": "Yes! It jumped in.", "needs": ["frog", "butterfly"], "place": "pond-frog", "source": "hand"},
  {"id": "l6-reeds", "large": true, "step": 2, "kind": "make", "view": "garden", "choices": ["pond", "shore", "tree"], "ask": "Where do the reeds grow?", "tip": "Look for still water.", "yes": "Yes! At the edge of the pond.", "needs": ["reeds"], "place": "garden-park", "source": "reeds", "cards": true},
  {"id": "l6-seaweed", "large": true, "step": 2, "kind": "make", "view": "garden", "choices": ["shore", "pond", "bed"], "ask": "Where does the seaweed grow?", "tip": "The crab hides under it.", "yes": "Yes! In the sea.", "needs": ["seaweed"], "place": "garden-rocky", "source": "seaweed", "cards": true},
  {"id": "l6-shore-2", "large": true, "step": 2, "kind": "cards", "view": "garden", "choices": ["rocky", "park", "garden"], "ask": "Tap the seashore.", "tip": "Look for the waves.", "yes": "Yes! This is a seashore, too.", "needs": ["park", "rocky"], "place": "garden-rocky", "cards": true},
  {"id": "l6-wrong-pond", "step": 3, "kind": "find", "view": "pond", "choices": ["crab", "frog", "duck", "reeds"], "ask": "Which one is in the wrong place?", "tip": "Who lives by the sea?", "yes": "Yes! The crab goes home.", "needs": ["duck", "reeds", "frog", "park"], "place": "pond-crab"},
  {"id": "l6-wrong-shore", "step": 3, "kind": "find", "view": "garden", "choices": ["frog", "crab", "seaweed", "shell"], "ask": "Which one is in the wrong place?", "tip": "Who lives by the pond?", "yes": "Yes! The frog goes home.", "needs": ["seaweed", "rocky", "frog"], "place": "garden-frog"},
  {"id": "l6-both", "step": 3, "kind": "cards", "view": "garden", "choices": ["water", "reeds", "crab"], "ask": "What do they both have?", "tip": "Look at one, then the other.", "yes": "Yes! They both have water.", "needs": ["reeds", "park", "rocky"], "place": "garden-water", "cards": true},
  {"id": "l6-new", "step": 3, "kind": "new", "view": "garden", "choices": ["crab", "shell", "seaweed"], "ask": "What is new?", "tip": "Look at each one.", "yes": "Yes! The … came.", "needs": ["seaweed"], "place": "garden-crab"},
];
// A familiar prompt can introduce one new location before the comparison.
for (const q of Lessons.questions['pond-shore']) {
 if (q.id==='l6-new')q.needs.push('rocky');
 if (q.id==='l6-pond')q.revisit='park';
 if (q.id==='l6-shore')q.revisit='rocky';
 if (q.id==='l6-reeds'){q.alternate='park';q.needs.push('park')}
 if (q.id==='l6-seaweed'){q.alternate='rocky';q.needs.push('rocky')}
}
Lessons.questions['pond-shore'].find(q=>q.kind==='new').positions=['garden-crab','garden-shell','garden-seaweed','garden-gull'];
