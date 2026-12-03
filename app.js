// Сайт-прототип «Ёлочные игрушки: мастера и фабрики».
// Меню на мобильных, фильтр каталога, форма подписки (честная заглушка),
// появление блоков при скролле.

(function(){
  "use strict";

  // ―― Мобильное меню ――
  var burger=document.querySelector(".burger");
  var nav=document.querySelector(".nav");
  if(burger&&nav){
    burger.addEventListener("click",function(){
      var open=nav.classList.toggle("open");
      burger.setAttribute("aria-expanded",open?"true":"false");
    });
    nav.addEventListener("click",function(e){
      if(e.target.tagName==="A")nav.classList.remove("open");
    });
  }

  // ―― Фильтр каталога (кнопки data-f) ――
  var chips=document.querySelectorAll(".chip[data-f]");
  var cards=document.querySelectorAll(".fcard");
  var counter=document.querySelector(".chips-n");
  if(chips.length&&cards.length){
    chips.forEach(function(ch){
      ch.addEventListener("click",function(){
        chips.forEach(function(c){c.classList.remove("on")});
        ch.classList.add("on");
        var f=ch.getAttribute("data-f");
        var n=0;
        cards.forEach(function(c){
          var show=(f==="все"||c.getAttribute("data-t")===f);
          c.hidden=!show;
          if(show)n++;
        });
        if(counter)counter.textContent="Показано: "+n+" из "+cards.length;
      });
    });
  }

  // ―― Сортировка каталога по алфавиту (кнопки data-s) ――
  var sorts=document.querySelectorAll(".chip[data-s]");
  var cardsBox=document.querySelector(".cards");
  function cardTitle(c){
    var h=c.querySelector("h3");
    return (h?h.textContent.replace(/^[««"]+/,"").trim():"");
  }
  if(sorts.length&&cardsBox){
    sorts.forEach(function(ch){
      ch.addEventListener("click",function(){
        sorts.forEach(function(c){c.classList.remove("on")});
        ch.classList.add("on");
        var m=ch.getAttribute("data-s");
        if(m==="none")return; // исходный порядок страницы
        var arr=Array.prototype.slice.call(cardsBox.querySelectorAll(".fcard"));
        arr.sort(function(a,b){
          return m==="az" ? cardTitle(a).localeCompare(cardTitle(b),"ru")
                          : cardTitle(b).localeCompare(cardTitle(a),"ru");
        });
        arr.forEach(function(c){cardsBox.appendChild(c)});
      });
    });
  }

  // ―― Фильтр по первой букве названия (бар А–Я, строится из карточек) ――
  var alphaBar=document.getElementById("alpha-bar");
  if(alphaBar&&cardsBox){
    var firstLetter=function(c){
      var h=c.querySelector("h3");
      var s=(h?h.textContent.replace(/^[««"»]+/,"").trim():"");
      return s.charAt(0).toUpperCase();
    };
    // русский алфавит полностью; активны только задействованные буквы
    var RU="АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЭЮЯ";
    var used={};
    cards.forEach(function(c){var L=firstLetter(c);if(/^[А-ЯЁ]$/.test(L))used[L]=true;});
    var order=[];
    for(var i=0;i<RU.length;i++){var L=RU[i];if(used[L])order.push(L);}
    // латиница — в хвосте, тоже по факту использования, без «пустых» кнопок
    Object.keys(used).sort().forEach(function(L){if(!~order.indexOf(L))order.push(L);});
    var activeLetter=null;
    order.forEach(function(L){
      var b=document.createElement("button");
      b.className="chip";b.type="button";b.textContent=L;
      b.addEventListener("click",function(){
        // повторный клик по букве — сброс фильтра
        activeLetter=(activeLetter===L)?null:L;
        Array.prototype.forEach.call(alphaBar.children,function(x){x.classList.toggle("on",x.textContent===activeLetter);});
        var chipsF=document.querySelectorAll(".chip[data-f]");
        Array.prototype.forEach.call(chipsF,function(x){x.classList.remove("on")});
        var allBtn=Array.prototype.filter.call(chipsF,function(x){return x.getAttribute("data-f")==="все"})[0];
        if(allBtn)allBtn.classList.add("on");
        var n=0;
        cards.forEach(function(c){
          var show=!activeLetter||firstLetter(c)===activeLetter;
          c.hidden=!show;if(show)n++;
        });
        if(counter)counter.textContent="Показано: "+n+" из "+cards.length;
      });
      alphaBar.appendChild(b);
    });
  }

  // ―― Форма подписки: честная заглушка (бэкенд подключается позже) ――
  var form=document.querySelector(".subs form");
  var msg=document.querySelector(".subs-msg");
  if(form&&msg){
    form.addEventListener("submit",function(e){
      e.preventDefault();
      if(!form.checkValidity()){form.reportValidity();return;}
      msg.textContent="Спасибо! Автоподписка подключается на этапе бэкенда — пока проще подписаться в Telegram илиVK по кнопке выше.";
    });
  }

  // ―― Появление блоков при скролле ――
  var rv=document.querySelectorAll(".rv");
  if("IntersectionObserver" in window&&rv.length){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(en){
        if(en.isIntersecting){en.target.classList.add("in");io.unobserve(en.target);}
      });
    },{threshold:.12});
    rv.forEach(function(el,i){
      el.style.transitionDelay=(i%4)*60+"ms";
      io.observe(el);
    });
  }else{
    rv.forEach(function(el){el.classList.add("in")});
  }
})();