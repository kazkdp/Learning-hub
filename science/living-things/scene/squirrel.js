// Keep the printed squirrel intact while it peeps out from its hiding place.
LivingScene.squirrel={
  animal:(x,y)=>({x,y,scale:.27,reach:0}),
  paint(g,draw,a,t){
    g.save();g.translate(a.x,a.y);g.scale(a.scale,a.scale);
    draw('squirrel',12,-12+Math.sin(t*2)*1.4,312,{ay:1});
    if(a.acorn)draw('acorn',16,-62+a.reach*40,105,{rot:-.15,ay:.78});
    g.restore();
  }
};
