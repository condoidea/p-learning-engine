async function ecoE2E(){
 if(!location.search.includes('sandbox'))throw Error('sandbox required')
 const old=JSON.stringify(S)
 try{
  S.stamps={};S.star={};S.heardDay={}
  for(let n=1;n<=15;n++){
   start(n)
   while(step<round.length){
    question()
    if(document.querySelector('input'))throw Error('キーボード入力')
    answer(1);question();answer(0)
    if(!stamp(active).done||stamp(active).level)throw Error('再試行の記録')
    nextTurn()
   }
   dialog(n);pick(n,0)
   if(document.documentElement.scrollWidth>innerWidth)throw Error('横溢れ '+n)
  }
  if(boss().length||due().length)throw Error('直後に再出題')
  let r=missions[0],z=stamp(r)
  z.due=day();z.last=day()-1
  start(0);answer(0)
  if(z.due!==day()+3||boss()[0]!==r)throw Error('間隔とボス条件')
  for(let i=0;i<cards.length;i++){
    example(i);build()
    if(document.querySelectorAll('#tiles button').length<2)throw Error('選択肢不足')
  }
 }finally{S=JSON.parse(old);save();home()}
}
