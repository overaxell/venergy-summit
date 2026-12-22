// Удобная форма поверх app.js. На сервер уходят те же поля, что и раньше: phone собирается здесь
(()=>{
const form=document.querySelector('#registration-form'),$=s=>form.querySelector(s),el=form.elements;
const code=$('#f-code'),tel=$('#f-tel'),pin=el.pin,manual=el.no_pin;
const codeText=$('.code-text');
const CODES=['996','998','992','971','86','90','49','7','1'];

// Телефон: код выбирают из списка. Если вставили номер целиком, код определится сам
const digits=v=>v.replace(/\D/g,'');
const showCode=()=>{codeText.textContent=code.value?'+'+code.value:'+';tel.placeholder=code.value==='996'?'700 123 456':code.value?'Номер без кода':'Код и номер';};
const takeCode=()=>{const v=tel.value.trim();let d=digits(v);
  if(!/^(\+|00)/.test(v)&&!(code.value==='996'&&d.length===12&&d.startsWith('996')))return;
  if(v.startsWith('00'))d=d.slice(2);
  const c=CODES.find(x=>d.startsWith(x));
  if(c&&d.length>c.length){code.value=c;tel.value=d.slice(c.length);showCode();}};
const local=()=>{const d=digits(tel.value);return code.value==='996'&&d.length===10&&d[0]==='0'?d.slice(1):d;};
const sync=()=>{
  const n=local();el.phone.value=n?'+'+code.value+n:'';
  const all=(code.value+n).length;
  tel.setCustomValidity(!n?'':code.value==='996'&&n.length!==9?'После +996 нужны 9 цифр':all<9||all>15?'Проверьте номер':'');
  pin.closest('.field').classList.toggle('is-off',pin.disabled);};
code.addEventListener('change',()=>{showCode();sync();tel.focus();});
tel.addEventListener('input',takeCode);
tel.addEventListener('blur',()=>{if(code.value==='996'&&local().length===9)tel.value=local().replace(/(\d{3})(\d{3})(\d{3})/,'$1 $2 $3');});
pin.addEventListener('input',()=>{const v=digits(pin.value).slice(0,14);if(v!==pin.value)pin.value=v;});

// Ошибка пишется в самом поле и исчезает, как только его правят
const holder=i=>i.closest('.field')||i.closest('.check');
const clear=i=>{const h=holder(i);if(!h)return;h.classList.remove('is-bad');h.querySelector('.field-error')?.remove();i.removeAttribute('aria-invalid');i.removeAttribute('aria-errormessage');};
const text=i=>i.validity.customError?i.validationMessage:i.validity.valueMissing?'Заполните поле':i===pin?'Нужны 14 цифр':i.type==='email'?'Проверьте адрес почты':'Проверьте поле';
const mark=(i,t)=>{const h=holder(i);if(!h)return;clear(i);h.classList.add('is-bad');i.setAttribute('aria-invalid','true');
  if(h.matches('.field')){const p=document.createElement('p');p.className='field-error';p.id='err-'+(i.id||i.name);p.textContent=t;h.append(p);i.setAttribute('aria-errormessage',p.id);}};
let queued=false;
form.addEventListener('invalid',e=>{e.preventDefault();const i=e.target;mark(i,text(i));
  if(!queued){queued=true;i.focus();requestAnimationFrame(()=>queued=false);}},true);
form.addEventListener('input',e=>{sync();clear(e.target===code?tel:e.target);});
form.addEventListener('change',e=>{sync();if(e.target===manual)clear(pin);});
form.addEventListener('focusout',e=>{const i=e.target;
  if(i.matches('.field input')&&i.value.trim()&&!i.disabled&&!i.validity.valid)mark(i,text(i));});
form.addEventListener('submit',sync,true);
form.querySelector('[type=submit]').addEventListener('click',sync);

// app.js ставит фокус и отметку об ошибке на служебное поле телефона: переводим на видимое
el.phone.addEventListener('focus',()=>tel.focus());
new MutationObserver(()=>{if(el.phone.getAttribute('aria-invalid')==='true')mark(tel,'Проверьте номер');}).observe(el.phone,{attributes:true,attributeFilter:['aria-invalid']});
addEventListener('pageshow',()=>{showCode();sync();});
showCode();sync();
})();
