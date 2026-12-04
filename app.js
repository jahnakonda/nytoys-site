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
    // счётчик честный уже на загрузке страницы (не только после клика)
    if(counter)counter.textContent="Показано: "+cards.length+" из "+cards.length;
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
    cards.forEach(function(c){var L=firstLetter(c);
      if(/^[А-ЯЁ]$/.test(L)||/^[A-Z]$/.test(L))used[L]=true;});
    var order=[];
    for(var i=0;i<RU.length;i++){var L=RU[i];if(used[L])order.push(L);}
    for(var j=0;j<26;j++){var XL=String.fromCharCode(65+j);if(used[XL])order.push(XL);}
    var activeLetter=null;
    var sepAdded=false;
    order.forEach(function(L){
      // латиница — строкой ниже: разделитель перед ПЕРВОЙ латинской буквой
      if(!sepAdded&&/[A-Z]/.test(L)){
        var sep=document.createElement("span");
        sep.className="alpha-sep";
        alphaBar.appendChild(sep);
        sepAdded=true;
      }
      var b=document.createElement("button");
      b.className="chip"+(/[A-Z]/.test(L)?" lat":"");b.type="button";b.textContent=L;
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

  // ―― Галерея постов: клик по фото → фуллскрин-просмотр (как в соцсетях) ――
  var gi=0,gset=[];
  document.addEventListener("click",function(e){
    var im=e.target.closest&&e.target.closest(".art-gal img,.art>img");
    if(!im)return;
    e.preventDefault();
    var box=im.closest("article.art");
    gset=Array.prototype.slice.call(box.querySelectorAll(".art>img,.art-gal img"));
    gi=gset.indexOf(im);
    if(!glb){
      glb=document.createElement("dialog");
      glb.className="lb";
      glb.innerHTML='  <div class="lb__scroll"><figure><img alt=""><figcaption></figcaption></figure>'+
        '    <button class="lb__x" aria-label="Закрыть">×</button>'+
        '    <button class="lb__p" aria-label="Предыдущее">‹</button>'+
        '    <button class="lb__n" aria-label="Следующее">›</button>'+
        '    <div class="lb__cnt"></div></div>';
      document.body.appendChild(glb);
      glb.addEventListener("click",function(e){
        if(e.target===glb||e.target.closest(".lb__x")||e.target.tagName==="FIGURE"||e.target.className==="lb__scroll")glb.close();
        if(e.target.closest(".lb__p"))draw(-1);
        if(e.target.closest(".lb__n"))draw(1);
      });
      document.addEventListener("keydown",function(e){
        if(!glb.open)return;
        if(e.key==="ArrowLeft")draw(-1);
        if(e.key==="ArrowRight")draw(1);
        if(e.key==="Escape")glb.close();
      });
      glb.addEventListener("cancel",function(e){e.preventDefault();});
    }
    if(!glb.open)glb.showModal();
    draw(0);
  });
  var glb=null;
  function draw(d){
    if(!gset.length)return;
    gi=Math.min(Math.max(gi+d,0),gset.length-1);
    var s=gset[gi],fig=glb.querySelector("figure");
    glb.querySelector("figure img").src=s.currentSrc||s.src;
    glb.querySelector("figure img").alt=s.alt||"";
    fig.classList.toggle("no-cap",!s.alt);
    glb.querySelector("figcaption").textContent=s.alt||"";
    glb.querySelector(".lb__cnt").textContent=(gi+1)+" / "+gset.length;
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