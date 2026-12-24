(() => {
  const lines = [
    ["p-tag-trunk", 1, "tag", "Hang up the word *trunk*.", "It goes up from the ground.", "Yes! That is the trunk."],
    ["p-snail", 1, "open", "Take the *snail* up to a leaf.", "Go up the trunk first.", "Yes! Trunk, branch, leaf."],
    ["p-tag-branch", 1, "tag", "Hang up the word *branch*.", "It grows out of the trunk.", "Yes! That is a branch."],
    ["p-leaf", 1, "put", "Where does this *leaf* grow?", "Leaves grow on the branches.", "Yes! On a branch."],
    ["p-thick", 1, "tap", "Tap the *thickest* part.", "A branch is thinner.", "Yes! The trunk is thick and strong."],
    ["p-tag-blossom", 2, "tag", "Hang up the word *blossom*.", "It is the flower of a tree.", "Yes! That is blossom."],
    ["p-bee", 2, "care", "An apple can *grow* here. Who helps?", "The snail eats leaves.", "Yes! The bee came. An apple grew."],
    ["p-build", 2, "build", "Put the *tree* together.", {"roots": "They go in the soil.", "trunk": "It goes in the middle.", "branches": "They go at the top."}, "Yes! Roots, trunk and branches."],
    ["p-roots", 2, "open", "Does a tree have *roots*? Look.", "Pull the tab.", "Yes! Big, strong roots."],
    ["p-same", 2, "sort", "Match the *same* parts.", {"tree roots": "They grow in the soil.", "trunk": "It is the stem of a tree.", "blossom": "It is the flower of a tree."}, "Yes! A tree is a plant too."],
    ["p-wind", 3, "tap", "The wind blows. Which one *bends*?", "The trunk is thick. It stays still.", "Yes! A thin stem bends."],
    ["p-sort", 3, "sort", "Does it have a *trunk*?", {"apple tree": "It is a tree.", "oak": "It is a tree.", "daisy": "It has a small, thin stem.", "sunflower": "It has a green stem."}, "Yes! Trees have a trunk."],
    ["p-build-two", 3, "build", "Two plants! Put the *stem* and the *trunk* in.", {"trunk": "It is for the tree.", "stem": "It is for the flower."}, "Yes! A trunk and a stem."],
    ["p-order", 3, "order", "Put the *apple* story in order.", "First the flower, like the bean.", "Yes! Blossom, then an apple."],
    ["p-tag-all", 3, "tag", "Hang up all three *words*.", {"roots": "They are in the soil.", "trunk": "It goes up from the ground.", "branch": "It grows out of the trunk."}, "Yes! You know the parts of a tree."]
  ];
  const {piece:p,tag,put,names,tap,order,open,free,show,name,give,register}=Book;
  const {parts,assemble,flap,bend}=Specimen;
  const {plant:a,sort,light,spotlight}=Field;
  const {motion}=Garden;
  const patch='@patch',tree=parts('appleTree'),sun=parts('sunPlant',689);
  const words={trunk:tag(452,300,206,275),branch:tag(517,166,742,102)};
  const soil=flap('appleTree');
  const path=[[450,358],[452,253],[502,185],[549,109]];
  const leaf=a('bite',[568,93,79],'appleLeaf');
  const scene=[...tree,leaf,p('snail',[450,358,92])];
  function trace(b,n){
    const el=b.world.get('snail');
    el.style.filter='drop-shadow(0 0 4px #fff4ba) drop-shadow(2px 4px 3px #3b1b0c)';
    el.style.rotate=(87+13*n)+'deg';
    el.style.scale=(1+.09*Math.sin(n*12))+' 1';
    path.slice(1).forEach(([x,y],i)=>{
      const [u,v]=path[i],w=Math.hypot(x-u,y-v);
      let line=b.world.pieces.querySelector('.route'+i);
      if(!line){
        line=Garden.box(document.createElement('i'),[u+w/2,v,w,5]);
        line.className='slime route'+i;
        line.style.transformOrigin='left';
        line.style.rotate=Math.atan2(y-v,x-u)+'rad';
        el.before(line);
      }
      line.style.scale=Math.max(0,Math.min(1,n-i))+' 1';
    });
  }
  async function bite(b){
    await Actors.snail.rest(b.world.get('snail'));
    const el=b.world.get('bite');
    el.style.maskImage='radial-gradient(circle at 30% 78%,transparent 15%,black 17%)';
    await motion(el,[{rotate:'0deg'},{rotate:'16deg'},{rotate:'-9deg'},{rotate:'0deg'}],720);
  }
  const climb=open(scene,{snail:{move:'path',path,rail:path.map(([x,y])=>[x-91,y]),paint:trace,after:(b,n)=>n===3?bite(b):false}});
  const blossom=[a('flowers',[457,308,511],'blossomBranch')];
  const branch=[504,163,122],trunk=[451,294,111,123];
  async function pollinate(b){
    b.clearSpots();
    await Actors.bee.arrive(b,[548,181,118],'flowers');
    await Actors.bee.do(b);
    const fruit=b.add('fruit',[479,304,145],'apple');
    fruit.style.transformOrigin='top';
    await motion(fruit,[{scale:'.02',filter:'hue-rotate(85deg)'},{scale:'.51',filter:'hue-rotate(64deg)',rotate:'7deg'},{scale:'1.05',rotate:'-3deg'},{scale:'1',rotate:'0deg'}],2400);
  }
  const twin=parts('appleTree',219);
  register('plant-tree',lines,{
    painting:patch,words:['trunk','branch'],known:['roots'],later:{2:['blossom']},art:['drink','apple','@oak'],
    cards:{flower:[['blossom',50,49,84]],small:[['@appleTwig',52,44,75]],ripe:[['apple',50,50,88]]},
    show:show(4,'apple',[],async(o,b)=>{
      await b.scene('garden',patch,soil.scene);
      await Promise.all([o.say('This is the *trunk*.'),(async()=>{
        for(const y of [348,302,255])await spotlight(b,[450,y,73]);
      })()]);
      await name(o,b,'trunk',words.trunk,'It is the stem of a tree.');o.bead();
      await Promise.all([o.say('This is a *branch*.'),(async()=>{
        for(const xy of [[457,246],[488,203],[520,166]])await spotlight(b,[...xy,61]);
        const leaves=b.world.get('@appleTreeTop');leaves.style.transformOrigin='bottom';
        await motion(leaves,[0,4,-3,1,0].map(r=>({rotate:r+'deg'})),1190);
      })()]);
      await name(o,b,'branch',words.branch);o.bead();b.clearSpots();
      b.handles(soil.open);await o.open('cover450');await o.say('A tree has *roots* too.');o.bead();
      b.add('bite',leaf.at,leaf.art);
      await give(o,b,'snail',[450,358,92]);
      b.handles(climb.open);
      await o.say('Up the *trunk*, along the *branch*.');await o.open('snail');await o.say('It finds a leaf.');o.bead();
    }),
    arrive:{2:show(1,'garden',blossom,async(o,b)=>{
      await Promise.all([light(b.world.get('flowers')),o.say('Flowers on a tree are called *blossom*.')]);o.bead();
    },patch)},
    yours:[free('Hang up its name: *trunk*.',names(tree,{trunk:words.trunk})),free('Hang up its name: *branch*.',names(tree,{branch:words.branch})),free('Take the *snail* up to a leaf.',climb)]
  },{
    'p-tag-trunk':names(tree,words,['trunk']),
    'p-snail':climb,
    'p-tag-branch':names(tree,words,['branch']),
    'p-leaf':put(tree,{'@appleLeaf':'branch'},{branch,trunk},[],{land:Field.grow}),
    'p-thick':tap(tree,'trunk',{trunk,branch}),
    'p-tag-blossom':names(blossom,{blossom:tag(480,251,722,89),leaf:tag(320,328,164,428)},['blossom']),
    'p-bee':put(blossom,{bee:'flowers'},{flowers:[493,225,155]},['snail'],{land:pollinate}),
    'p-build':assemble(tree),
    'p-roots':soil,
    'p-same':put(parts('sunPlant',246),{'@appleTreeRoots':'roots','@appleTreeMiddle':'stem',blossom:'flower'},{roots:[632,464,233,141],stem:[632,286,194,145],flower:[632,103,185,160]}),
    'p-wind':tap([...twin,...sun],'stem',{stem:[691,281,188,158],trunk:[219,282,131,134]},{before:b=>bend(b)}),
    'p-sort':sort({'@appleTree':'trunk','@oak':'trunk','@daisy':'no','@sunPlant':'no'},{trunk:'trunk',no:'no trunk'},['@appleTreeMiddle','@sunPlantMiddle'],Field.grow),
    'p-build-two':assemble([twin[1],sun[1]],{scene:[twin[0],twin[2],sun[0],sun[2]]}),
    'p-order':order('flower','small','ripe'),
    'p-tag-all':names(tree,{roots:tag(450,465,709,482),...words})
  });
})();
