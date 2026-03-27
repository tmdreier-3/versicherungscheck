import { T } from "./tokens";

export const css = `
@import url('https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
*{box-sizing:border-box;margin:0;padding:0;}
body{background:${T.bg};font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:${T.text};}
::-webkit-scrollbar{display:none;}
.sora{font-family:'Sora',system-ui,sans-serif;}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes slideUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
@keyframes slideInR{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:translateX(0)}}
@keyframes headerIn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}}
@keyframes pointsFloat{
  0%{opacity:0;transform:translateX(-50%) translateY(8px)}
  15%{opacity:1;transform:translateX(-50%) translateY(0)}
  75%{opacity:1}
  100%{opacity:0;transform:translateX(-50%) translateY(-20px)}
}
@keyframes lvlBg{from{opacity:0}to{opacity:1}}
@keyframes lvlCard{0%{opacity:0;transform:scale(.88) translateY(14px)}60%{transform:scale(1.02)}100%{opacity:1;transform:scale(1) translateY(0)}}
@keyframes ctaIdle{0%,82%,100%{transform:scale(1)}90%{transform:scale(1.015)}}
@keyframes confetti0{to{transform:translate(-40px,-60px)rotate(340deg);opacity:0}}
@keyframes confetti1{to{transform:translate(44px,-68px)rotate(-270deg);opacity:0}}
@keyframes confetti2{to{transform:translate(-16px,-78px)rotate(180deg);opacity:0}}
@keyframes confetti3{to{transform:translate(52px,-50px)rotate(-340deg);opacity:0}}
@keyframes confetti4{to{transform:translate(6px,-84px)rotate(270deg);opacity:0}}
@keyframes confetti5{to{transform:translate(-52px,-42px)rotate(-180deg);opacity:0}}
.conf{position:absolute;width:5px;height:5px;border-radius:1px;animation-duration:1s;animation-fill-mode:forwards;animation-timing-function:ease-out;}
.conf0{animation-name:confetti0;background:#F5C842;}
.conf1{animation-name:confetti1;background:#9CA3B0;}
.conf2{animation-name:confetti2;background:#4CAF87;}
.conf3{animation-name:confetti3;background:#F5C84299;}
.conf4{animation-name:confetti4;background:#CD7F32;}
.conf5{animation-name:confetti5;background:#7EB8E8;}
.btn-p{cursor:pointer;transition:transform .1s,opacity .1s;}.btn-p:active{transform:scale(.97)!important;opacity:.85;}
`;
