// Pressing and answering in this app. The sounds, the click and the strip are the hub's own (kit/feel.js);
// here are only the names of this app's pieces. The strip holds #feedback, so whatever a lesson writes there shows on it.
//   Feel.fits   true while the piece on its way belongs where it is going, so it clicks in
//   Feel.busy   game.js says when a press can do nothing
//   Feel.place  the place that draws a piece in
Object.assign(Feel, Feel.strip({ text:'feedback' }), {
  fits:false,
  busy:()=>false,
  place:Feel.near('main :is(.ring,.story-gap,.next,.bins button,.is-empty .pp-tag)',
    { of:'.slot', size:node=>!node.matches('.ring,g') })
});
Feel.keys('.pp-key,button.pp-card,.loose', { skip:key=>key.closest('main') && Feel.busy() });
Feel.clicks({ when:(el,target)=>Feel.fits && !target.closest?.('#answers .loose') });
