/* Meta Pixel (X10 Website). Shop and company pages only: never on lesson, account or sign-up pages.
   autoConfig is off, so Meta does not collect button text or form details by itself. */
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('set','autoConfig',false,'1638446917948892');
fbq('init','1638446917948892');
fbq('track','PageView');
/* one place for shop events: name, item id(s), amount in KWD */
window.pxTrack=(name,ids,value,eventID)=>{try{ids=[].concat(ids);fbq('track',name,{content_ids:ids,content_type:'product',currency:'KWD',value:Number(value)||0,num_items:ids.length},eventID?{eventID:eventID}:undefined)}catch(e){}};
