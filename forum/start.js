// Включает стартовые состояния анимаций до первой отрисовки
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  document.documentElement.classList.add('motion');
  // Если скрипт анимаций не загрузился, показываем всё как есть
  setTimeout(()=>{if(!window.motionReady)document.documentElement.classList.remove('motion');},4000);
}
