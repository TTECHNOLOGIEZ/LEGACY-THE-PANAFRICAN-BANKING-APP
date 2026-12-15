document.addEventListener('paste',event=>{
 const input=event.target;
 if(!(input instanceof HTMLInputElement)||input.inputMode!=='decimal')return;
 const value=event.clipboardData?.getData('text').trim();
 if(!value||!/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(value))return;
 event.preventDefault();input.setRangeText(value.replaceAll(',',''),input.selectionStart,input.selectionEnd,'end');input.dispatchEvent(new Event('input',{bubbles:true}));
});
