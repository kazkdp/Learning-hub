// Animals move in picture coordinates. A wing beat, a landing and the plant's response share one clock.
const Actors = (() => {
  const {motion,wait} = Garden;
  const bee = {
    async arrive(b,at=[620,178,128],flower='flower'){
      const el=b.add('bee',at);
      el.style.visibility='hidden';
      await el.decode().catch(()=>{});
      el.style.visibility='';
      await motion(el,[
        {translate:'118% -34%',rotate:'14deg',scale:'.7'},
        {translate:'80% -62%',rotate:'-8deg',scale:'.9'},
        {translate:'32% -42%',rotate:'5deg',scale:'1.06'},
        {translate:'15% -6%',rotate:'-9deg'},
        {translate:'6% -15%',rotate:'0deg'},
        {translate:'0 0',rotate:'-4deg'}
      ],1800);
      Feel.snap();
      el.src=Garden.url('drink');
      const head=b.world.get(flower);
      if(head) head.style.transformOrigin='bottom';
      await Promise.all([motion(head,[{rotate:'0deg'},{rotate:'4deg'},{rotate:'-1deg'},{rotate:'0deg'}],920),
        motion(el,[{translate:'0 0'},{translate:'10% 6%'},{translate:'-3% 0'},{translate:'0 0'}],920)]);
      await bee.rest(el);
    },
    rest:el=>motion(el,[{rotate:'0deg'},{rotate:'-13deg',translate:'-3% 5%'},{rotate:'-7deg'},{rotate:'-12deg',translate:'-2% 4%'},{rotate:'0deg'}],1350),
    async do(b){
      const el=b.world.get('bee');
      el.src=Garden.url('bee');
      await motion(el,[{translate:'0 0'},{translate:'-45% -40%',rotate:'18deg'},{translate:'-165% -24%'},{translate:'-560% -160%',scale:'.65'}],2100);
      el.remove();
    }
  };
  return {bee};
})();
