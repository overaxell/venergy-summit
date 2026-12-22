// Превью для согласования: заявки никуда не отправляются
window.fetch=()=>Promise.reject(Error('Это превью: заявка не отправлена'));
const form=document.querySelector('#registration-form');
const phone=form.elements.phone,phoneHelp=document.querySelector('#phone-help');
const countryCodes=[['996','Кыргызстан'],['998','Узбекистан'],['992','Таджикистан'],['971','ОАЭ'],['86','Китай'],['90','Турция'],['49','Германия'],['7','Казахстан / Россия'],['1','США / Канада']];
function normalizedPhone(value){
 const digits=value.replace(/\D/g,'');
 if(!value.trim().startsWith('+')&&digits.length===9)return '+996'+digits;
 if(!value.trim().startsWith('+')&&digits.length===10&&digits.startsWith('0'))return '+996'+digits.slice(1);
 return value.trim().startsWith('00')?'+'+digits.slice(2):'+'+digits;
}
function phoneHint(){
 phone.removeAttribute('aria-invalid');
 const digits=normalizedPhone(phone.value).slice(1),country=countryCodes.find(([code])=>digits.startsWith(code));
 phoneHelp.textContent=country?country[1]+' (+'+country[0]+')'+(country[0]==='996'?' — после кода нужны 9 цифр.':' — введите номер после кода страны.'):'Введите международный номер с + и кодом страны, например +996. Можно использовать код любой страны.';
}
phone.addEventListener('input',phoneHint);
phone.addEventListener('blur',()=>{if(phone.value.trim())phone.value=normalizedPhone(phone.value);phoneHint();});
const pin=form.elements.pin,manual=form.elements.no_pin,pinHelp=document.querySelector('#pin-help');
const pinDescription=pinHelp.textContent;
function syncPin(){
 pin.disabled=manual.checked;pin.required=!manual.checked;
 if(manual.checked)pin.value='';
 document.querySelector('#pin-star').hidden=manual.checked;
 pinHelp.textContent=manual.checked?'Организаторы свяжутся с вами для ручной проверки перед входом.':pinDescription;
}
manual.addEventListener('change',syncPin);window.addEventListener('pageshow',syncPin);syncPin();
form.addEventListener('submit',async e=>{e.preventDefault();const button=form.querySelector('button'),message=document.querySelector('#form-message');message.textContent='';const p=normalizedPhone(phone.value);if(!/^\+\d{9,15}$/.test(p)||(p.startsWith('+996')&&p.length!==13)){message.textContent='Проверьте номер телефона и укажите код страны.';phone.setAttribute('aria-invalid','true');phone.focus();return;}
 button.disabled=true;try{await fetch();}catch(error){message.textContent=error.message;}finally{button.disabled=false;}});
const hero=document.querySelector('.hero'),motionToggle=document.querySelector('.motion-toggle');
let heroInView=false;
function syncAmbient(){hero.classList.toggle('ambient-active',heroInView&&!document.hidden);}
new IntersectionObserver(entries=>{heroInView=entries[0].isIntersecting;syncAmbient();},{threshold:.05}).observe(hero);
document.addEventListener('visibilitychange',syncAmbient);
motionToggle.addEventListener('click',()=>{const paused=document.body.classList.toggle('motion-paused');motionToggle.setAttribute('aria-pressed',String(paused));motionToggle.textContent=paused?'Включить анимацию':'Остановить анимацию';});
