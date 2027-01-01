(function(root){
'use strict';
function evaluate(expression,degree=false,answer=0){
 const src=String(expression).replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/π/g,'pi').trim();
 if(src.length>240)throw Error('Expression is too long.');
 let pos=0,tokens=[];while(pos<src.length){const m=src.slice(pos).match(/^\s+/);if(m){pos+=m[0].length;continue}
 const n=src.slice(pos).match(/^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/);if(n){tokens.push({n:Number(n[0])});pos+=n[0].length;continue}
 const word=src.slice(pos).match(/^[a-z]+/i);if(word){tokens.push(word[0].toLowerCase());pos+=word[0].length;continue}
 if('+-*/^()%!,'.includes(src[pos])){tokens.push(src[pos++]);continue}throw Error('Unsupported character.');}
 if(!tokens.length||tokens.length>180)throw Error('Enter a shorter calculation.');
 let i=0;const peek=()=>tokens[i],take=()=>tokens[i++],accept=t=>peek()===t?(i++,true):false;
 const angle=x=>degree?x*Math.PI/180:x,unangle=x=>degree?x*180/Math.PI:x;
 const f={sqrt:Math.sqrt,cbrt:Math.cbrt,abs:Math.abs,ln:Math.log,log:Math.log10,exp:Math.exp,sin:x=>Math.sin(angle(x)),cos:x=>Math.cos(angle(x)),tan:x=>Math.tan(angle(x)),asin:x=>unangle(Math.asin(x)),acos:x=>unangle(Math.acos(x)),atan:x=>unangle(Math.atan(x))};
 function atom(){const t=take();if(t&&typeof t==='object')return t.n;if(t==='pi')return Math.PI;if(t==='e')return Math.E;if(t==='ans')return answer;if(t==='('){const x=add();if(!accept(')'))throw Error('Missing closing parenthesis.');return x;}if(Object.prototype.hasOwnProperty.call(f,t)){if(!accept('('))throw Error('Use parentheses after '+t+'.');const x=add();if(!accept(')'))throw Error('Missing closing parenthesis.');return f[t](x);}throw Error('Expected a number or function.');}
 function postfix(){let x=atom();for(;;){if(accept('%'))x/=100;else if(accept('!')){if(x<0||x>170||!Number.isInteger(x))throw Error('Factorial needs an integer from 0 to 170.');let y=1;for(let j=2;j<=x;j++)y*=j;x=y;}else return x;}}
 function power(){let x=postfix();if(accept('^'))x=Math.pow(x,unary());return x;}
 function unary(){if(accept('+'))return unary();if(accept('-'))return -unary();return power();}
 function multiply(){let x=unary();for(;;){if(accept('*'))x*=unary();else if(accept('/'))x/=unary();else return x;}}
 function add(){let x=multiply();for(;;){if(accept('+'))x+=multiply();else if(accept('-'))x-=multiply();else return x;}}
 const result=add();if(i!==tokens.length)throw Error('Check operators or parentheses.');if(!Number.isFinite(result))throw Error('Undefined or out of range.');return result;
}
if(typeof module==='object'&&module.exports){module.exports={evaluate};return;}
if(!root.document)return;
const doc=root.document;
let ans=0,memory=0;
const dlg=doc.createElement('dialog');dlg.id='practice-calculator';dlg.className='exercise-calculator';dlg.setAttribute('aria-labelledby','cal-title');
dlg.innerHTML='<header><div><strong id="cal-title">Scientific calculator</strong><small>Practice tool · timer keeps running</small></div><button type="button" data-close-calc aria-label="Close calculator">×</button></header><label for="cal-expression">Expression</label><input id="cal-expression" autocomplete="off" spellcheck="false" inputmode="text" placeholder="e.g. 2^3 + sqrt(9)"><output id="cal-result" aria-live="polite">0</output><div class="cal-utility"><button type="button" id="cal-angle" aria-pressed="false">RAD</button><button type="button" data-calc="MC">MC</button><button type="button" data-calc="MR">MR</button><button type="button" data-calc="M+">M+</button><button type="button" data-calc="⌫" aria-label="Backspace">⌫</button></div><div class="cal-grid"></div><p id="cal-error" role="status"></p><small>Use * for implicit multiplication. Enter evaluates; Esc closes.</small>';
doc.body.append(dlg);
const input=dlg.querySelector('#cal-expression'),out=dlg.querySelector('#cal-result'),error=dlg.querySelector('#cal-error'),angle=dlg.querySelector('#cal-angle');
function addButton(v){const b=doc.createElement('button');b.type='button';b.textContent=v;b.dataset.calc=v;if(v==='=')b.className='cal-equals';dlg.querySelector('.cal-grid').append(b)}
['sin(','cos(','tan(','ln(','log(','sqrt(','asin(','acos(','atan(','^','7','8','9','÷','(', '4','5','6','×',')','1','2','3','−','π','0','.','Ans','+','=', 'e','abs(','exp(','!','AC'].forEach(addButton);
function compute(){try{ans=evaluate(input.value,angle.getAttribute('aria-pressed')==='true',ans);out.value=Number(ans.toPrecision(12)).toString();out.textContent=out.value;error.textContent='';return true;}catch(e){error.textContent=e.message;return false}}
function insert(s){const a=input.selectionStart??input.value.length,b=input.selectionEnd??a;input.setRangeText(s,a,b,'end');input.focus();}
dlg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-close-calc')){dlg.close();return;}if(b===angle){const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(on));b.textContent=on?'DEG':'RAD';return;}const k=b.dataset.calc;if(!k)return;
 if(k==='='){compute();return}if(k==='AC'){input.value='';out.value='0';out.textContent='0';error.textContent='';input.focus();return}if(k==='⌫'){const a=input.selectionStart??0,b=input.selectionEnd??a;if(a!==b)input.setRangeText('',a,b,'end');else if(a>0)input.setRangeText('',a-1,a,'end');input.focus();return}
 if(k==='MC'){memory=0;return}if(k==='MR'){insert(String(memory));return}if(k==='M+'){if(compute())memory+=ans;return}insert(k==='Ans'?'ans':k);
});
input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();compute()}});
for(const btn of doc.querySelectorAll('[data-open-calculator]'))btn.addEventListener('click',()=>{if(!dlg.open)dlg.showModal();input.focus();});
root.PracticeCalculator={close(){if(dlg.open)dlg.close()},evaluate};
})(typeof globalThis==='object'?globalThis:this);
