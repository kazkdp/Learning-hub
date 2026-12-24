(() => {
  const lines = [
    ["r-tag-stem", 1, "tag", "Hang up the word *stem*.", "It holds the leaves up.", "Yes! That is the stem."],
    ["r-find", 1, "open", "Find the *roots*.", "Pull the tab.", "Yes! Roots grow in the soil."],
    ["r-tag-roots", 1, "tag", "Hang up the word *roots*.", "They are in the soil.", "Yes! Those are the roots."],
    ["r-build", 1, "build", "Put the sunflower *together*.", {"roots": "They go in the soil.", "stem": "It goes in the middle.", "flower": "It goes at the top."}, "Yes! Roots, stem and flower."],
    ["r-hold", 1, "tap", "The wind blows. Which part *holds on* in the soil?", "The flower moves in the wind.", "Yes! The roots hold on."],
    ["r-falls", 2, "care", "This plant falls over. What is *missing*?", {"leaf": "It has leaves. Look under the soil.", "flower": "It has a flower. Look under the soil."}, "Yes! Now it stands."],
    ["r-long", 2, "put", "The dandelion has one *long root*. Which one?", "Those are lots of thin roots.", "Yes! One long root."],
    ["r-build-dandy", 2, "build", "Put the dandelion *together*.", {"root": "It goes in the soil.", "leaves": "They lie on the ground.", "flower": "It goes at the top."}, "Yes! Root, leaves and flower."],
    ["r-bean", 2, "tag", "Hang up the word *stem*.", "The stem winds round the cane.", "Yes! The stem winds round."],
    ["r-where", 2, "sort", "Where does it *grow*?", "Roots grow in the soil. The rest grows above.", "Yes! Roots below, the rest above."],
    ["r-tag-poppy", 3, "tag", "Hang up the word *poppy*.", "It has red petals.", "Yes! That is the poppy."],
    ["r-build-poppy", 3, "build", "Put the poppy *together*.", {"roots": "They go in the soil.", "stem": "It goes in the middle.", "flower": "It goes at the top."}, "Yes! Every part is in place."],
    ["r-tops", 3, "sort", "Which *root* is from which plant?", {"long root": "The dandelion has one long root.", "many roots": "The sunflower has lots of roots."}, "Yes! Every plant has its roots."],
    ["r-look", 3, "open", "One plant has one *long root*. Look for it.", "Pull a tab and look.", "Yes! One long root."],
    ["r-tag-all", 3, "tag", "Hang up all three *words*.", {"stem": "It holds the leaves up.", "roots": "They hold on in the soil.", "flower": "It is at the top."}, "Yes! You know the parts."]
  ];
  const {tag,put,names,tap,open,free,show,name,register}=Book;
  const {parts,assemble,flap,bend,together}=Specimen;
  const {sort,spotlight}=Field;
  const patch='@patch',sun=parts('sunPlant'),dandy=parts('dandy');
  const soil=flap('sunPlant'),all=assemble(sun,{win:b=>bend(b)});
  const words={stem:tag(451,291,213,202),roots:tag(450,457,678,457),flower:tag(451,113,672,75)};
  const stem={stem:words.stem,roots:words.roots};
  const bean=Bean.parts('plant','tall');
  const covers=['sunPlant','poppy','dandy'].map((k,i)=>flap(k,150+i*300,298));
  const find=open(covers.flatMap(c=>c.scene),Object.assign({},...covers.map(c=>c.open)));
  find.open.cover150.required=find.open.cover450.required=false;
  const poppies=[...parts('poppy',263),...parts('sunPlant',657)];
  const repair=assemble([sun[0]],{scene:sun.slice(1),before:b=>bend(b,'sunPlant',true),async win(b){
    await Promise.all(sun.slice(1).map(p=>{
      const el=b.world.get(p.id);el.style.rotate='0deg';
      return Garden.motion(el,[{rotate:'73deg'},{rotate:'-5deg'},{rotate:'0deg'}],1275);
    }));
    await bend(b);
  }});
  repair.tray.push('leaf','@sunPlantTop');
  const long=assemble([dandy[0]],{scene:dandy.slice(1)});
  long.tray.push('@sunPlantRoots');
  register('roots-stems',lines,{
    painting:patch,words:['stem','roots'],later:{3:['poppy']},known:['flower','leaf'],
    show:show(4,'plant',bean,async(o,b)=>{
      await Promise.all([o.say('This is the *stem*.'),(async()=>{
        for(const y of [532,428,324,220,116])await spotlight(b,[422+(y-320)*.105,y,78]);
      })()]);
      await name(o,b,'stem',tag(442,341,204,315),'It holds the leaves up.');o.bead();
      await b.scene('garden',patch,soil.scene);
      b.handles(soil.open);await o.say('I open the *soil*.');await o.open('cover450');
      await name(o,b,'roots',words.roots,'The *roots*.');o.bead();
      await Promise.all([bend(b),o.say('The wind *blows*.')]);await o.say('The roots hold on.');o.bead();
      await b.scene('garden',patch,[]);
      await together(o,b,all,'I put it *together*.');await bend(b);o.bead();
    }),
    arrive:{3:show(1,'garden',poppies,async(o,b)=>{
      await Promise.all([o.say('This is a *poppy*. Its stem is thin and hairy.'),Field.light(b.world.get('@poppyMiddle'))]);o.bead();
    },patch)},
    yours:[free('Open the *soil*.',soil),free('Hang up its name: *roots*.',names(sun,{roots:words.roots})),free('Put it *together*.',{...all,kind:'build'})]
  },{
    'r-tag-stem':names(sun,stem,['stem']),
    'r-find':soil,
    'r-tag-roots':names(sun,stem,['roots']),
    'r-build':all,
    'r-hold':tap(sun,'roots',{roots:sun[0].at,flower:sun[2].at},{before:b=>bend(b)}),
    'r-falls':repair,
    'r-long':long,
    'r-build-dandy':assemble(dandy),
    'r-bean':names(bean,{stem:tag(437,341,234,309),cane:tag(467,118,693,114)},['stem'],[],{view:'plant',painting:'garden'}),
    'r-where':sort({'@sunPlantRoots':'below','@dandyRoots':'below',leaf:'above','@sunPlantTop':'above'},{below:'in the soil',above:'above'},['@soil','sun'],Field.grow),
    'r-tag-poppy':names(poppies,{poppy:tag(268,127,116,70),sunflower:tag(659,128,787,70)},['poppy']),
    'r-build-poppy':assemble(parts('poppy'),{win:b=>bend(b,'poppy')}),
    'r-tops':assemble([parts('dandy',204)[0],parts('sunPlant',684)[0]],{scene:[...parts('dandy',204).slice(1),...parts('sunPlant',684).slice(1)]}),
    'r-look':find,
    'r-tag-all':names(sun,words)
  });
})();
