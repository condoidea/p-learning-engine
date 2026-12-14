// eco.html?sandbox に私用JSONを取り込んだ後で実行
async function ecoE2E(){
 if(!location.search.includes('sandbox'))throw Error('sandbox required')
 const old=JSON.stringify(S)
 try{
  for(let n=1;n<=15;n++){
   lesson(n)
   if(!list(n).some(audioOK))throw Error('音声なし '+n)
   dialog(n)
   await player.play()
   pick(n,0)
   show(cards.indexOf(list(n).find(audioOK)))
   single()
   grade(current.b)
   if(!S.log.at(-1).ok||S.log.at(-1).test)throw Error('直後の採点 '+n)
   if(document.documentElement.scrollWidth>innerWidth)throw Error('横溢れ '+n)
  }
 }finally{S=JSON.parse(old);save();home()}
}
