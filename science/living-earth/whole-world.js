(()=>{
  const rows=[
    ["the crust", "It is a layer of the Earth.", "It is thin.", "We live on it.", "the mantle, the inner core"],
    ["the mantle", "It is a layer of the Earth.", "It is hot, solid rock.", "It is the thickest layer.", "the outer core, the inner core"],
    ["the outer core", "It is a layer of the Earth.", "It is metal.", "It is liquid.", "the inner core, the mantle"],
    ["lava", "It is very hot.", "It was under the ground.", "It runs down a volcano.", "a river, the Sun"],
    ["a fold mountain", "It is very high.", "It took millions of years.", "Two plates pushed it up.", "a volcano, a cloud"],
    ["the Moon", "It is a ball.", "It makes no light of its own.", "It goes round the Earth.", "the Sun, the Earth"],
    ["a meander", "It is part of a river.", "The outside wears away.", "It is a big bend.", "a waterfall, a river mouth"],
    ["a rainforest", "It is hot there.", "It rains there all year.", "It is full of tall trees.", "a desert, tundra"],
    ["a desert", "It is a place on the Earth.", "Only a few plants grow there.", "It hardly ever rains there.", "a rainforest, grassland"],
    ["tundra", "It is a place on the Earth.", "The plants there are low.", "It is too cold for most trees.", "grassland, a rainforest"]
  ];
  const {bg,put,pic}=YearFive;
  function draw(name){
    const k=name.replace(/^(a|the) /,'');
    if(Deep.layers.includes(k)){
      const point=Interior.points[0][Deep.layers.indexOf(k)];
      return Interior.world(0)+Interior.light(point,13);
    }
    if(k==='lava')return put(Volcano.cone(0,'lava'),21,50,284,190);
    if(k==='volcano')return bg('volcano-a');
    if(k==='fold mountain')return bg('fold-range');
    if(k==='Earth')return Interior.globe();
    if(k==='Moon')return pic('moon',75,50,88);
    if(k==='waterfall')return Falls.slice({pale:true},'tall');
    if(k==='river mouth'||k==='meander'){
      const [x,y]=k==='meander'?[74,58]:[128,79];
      return put(bg('long-river'),75+3*(75-x),50+3*(50-y),450,300);
    }
    if(Climate.places.includes(k))return bg(Climate.habitats[Climate.places.indexOf(k)][0]);
    return ClueGame.draw(name);
  }
  Field.games.push({stage:63,needs:[46,50,54,56,57],id:'whole-world',name:'What is it? The whole world',icon:'earth-cut',
    start:()=>ClueGame.start(rows,draw)});
})();
