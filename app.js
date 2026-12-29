const toggle=document.querySelector('#toggle'),statusEl=document.querySelector('#status'),support=document.querySelector('#support'),feed=document.querySelector('#feed');
let recognition=null,listening=false;
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(SR){
 support.textContent='В этом браузере доступно встроенное распознавание. На iPhone поддержка зависит от версии iOS/Safari.';
 recognition=new SR(); recognition.lang='th-TH'; recognition.continuous=true; recognition.interimResults=false;
 recognition.onresult=async e=>{for(let i=e.resultIndex;i<e.results.length;i++){if(e.results[i].isFinal){const thai=e.results[i][0].transcript.trim();if(thai)await translate(thai)}}};
 recognition.onerror=e=>{support.textContent='Ошибка распознавания: '+e.error+'. Проверь разрешение микрофона и поддержку браузера.'};
 recognition.onend=()=>{if(listening){try{recognition.start()}catch(_){}}};
}else{
 support.textContent='Этот браузер не предоставляет Web Speech Recognition. Для полноценной версии нужен облачный сервис распознавания через сервер.';
}
toggle.onclick=()=>{
 if(!recognition){alert('Встроенное распознавание речи не поддерживается этим браузером. Нужна серверная версия.');return}
 if(!listening){listening=true;toggle.textContent='■ Остановить прослушивание';toggle.classList.add('stop');statusEl.textContent='Слушаю';try{recognition.start()}catch(e){support.textContent='Не удалось начать: '+e.message;listening=false}}
 else{listening=false;recognition.stop();toggle.textContent='🎙 Начать прослушивание';toggle.classList.remove('stop');statusEl.textContent='Не слушаю'}
};
async function translate(thai){
 const node=document.createElement('article');node.className='item';
 node.innerHTML='<div class="label">ТАЙСКИЙ ОРИГИНАЛ</div><div class="thai"></div><div class="label" style="margin-top:14px">РУССКИЙ ПЕРЕВОД</div><div class="ru">Перевожу…</div>';
 node.querySelector('.thai').textContent=thai;feed.prepend(node);
 try{
  const url='https://api.mymemory.translated.net/get?q='+encodeURIComponent(thai)+'&langpair=th|ru';
  const res=await fetch(url);const data=await res.json();
  node.querySelector('.ru').textContent=data.responseData?.translatedText||'Перевод не получен';
 }catch(e){node.querySelector('.ru').textContent='Не удалось получить перевод. Проверь интернет.'}
}
document.querySelector('#clear').onclick=()=>feed.innerHTML='<div class="empty">История очищена.</div>';
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
