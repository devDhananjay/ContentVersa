"use strict";exports.id=97441,exports.ids=[97441],exports.modules={16248:(a,b,c)=>{c.d(b,{ZM:()=>i,bw:()=>h,tQ:()=>j});var d=c(77598),e=c(75165),f=c(70373);async function g(a){if(!(0,f.isDatabaseConfigured)())return!1;let b=await (0,f.e)(null,()=>f.prisma.siteSetting.findUnique({where:{key:"email-hard-bounce-suppressions"}}),"email suppressions");if(!Array.isArray(b?.valueJson))return!1;let c=(0,d.createHash)("sha256").update(a.trim().toLowerCase()).digest("hex");return b.valueJson.includes(c)}function h(){return!!(process.env.SMTP_HOST?.trim()&&process.env.SMTP_USER?.trim()&&process.env.SMTP_PASSWORD?.trim())}async function i(a){if(!h()||await g(a.to))return!1;let b=a.from?.trim()||process.env.EMAIL_FROM?.trim()||process.env.SMTP_USER.trim(),c=a.fromName?.trim()||"ContentVerse India",d={from:`${c} <${b}>`,to:a.to,subject:a.subject,html:a.html,text:a.text||a.html.replace(/<br\s*\/?>/gi,"\n").replace(/<\/p>/gi,"\n\n").replace(/<[^>]+>/g,"").replace(/\n{3,}/g,"\n\n").trim(),replyTo:a.replyTo};for(let b of function(){let a=Number(process.env.SMTP_PORT||"465");return[...new Set([a,465===a?587:465].filter(a=>a>0))]}()){let c=function(a){let b=process.env.SMTP_HOST.trim(),c={host:b,port:a,secure:465===a,requireTLS:587===a,auth:{user:process.env.SMTP_USER.trim(),pass:process.env.SMTP_PASSWORD.trim()},connectionTimeout:2e4,greetingTimeout:2e4,socketTimeout:3e4,tls:{minVersion:"TLSv1.2",servername:b}};return e.Ay.createTransport(c)}(b);try{return await c.sendMail(d),!0}catch(c){console.error(`[email] send failed on port ${b}`,a.to,c)}finally{c.close()}}return!1}async function j(a,b){let c=[...new Set(a.map(a=>a.trim().toLowerCase()).filter(Boolean))],d=0;for(let a of c)await i(b(a))&&d++;return d}},70142:(a,b,c)=>{c.d(b,{Zp:()=>u,VU:()=>r,k5:()=>j,bD:()=>k,$y:()=>q,ml:()=>h,mh:()=>s,xx:()=>l,Wr:()=>t,yS:()=>o,ej:()=>m,Or:()=>i,ug:()=>p});var d=c(59406);let e={subject:"Give Your Brand the Online Visibility It Deserves with ContentVerse! \uD83D\uDE80",greeting:"Dear Team,",introduction:["What if your brand could reach more people, build credibility, and get noticed by the right audience?","At ContentVerse India, we help businesses build their online presence through professional content publishing and paid brand promotion.","Whether you're launching a new product, growing an established business, or strengthening your digital presence, our publishing opportunities can help put your brand in the spotlight."],offersHeading:"✨ Explore Exclusive Brand Promotion Opportunities",offers:[{title:"Sponsored Article Publishing",description:"Publish engaging, brand-focused articles on our platform."},{title:"Brand & Product Promotion",description:"Introduce your products and services to a wider audience."},{title:"Business Features",description:"Highlight your company's story, achievements, and expertise."},{title:"Website Banner Advertising",description:"Get your brand seen through banner placements on our website."},{title:"Customized Promotion Packages",description:"Choose promotional options that fit your marketing goals."}],visibilityHeading:"Why Let Your Brand Stay Unnoticed?",visibility:"Your brand has a story worth sharing. The right content can help more people discover your business and understand what makes it stand out. We'd love to feature your story on ContentVerse India.",replyHeading:"Ready to Explore the Possibilities?",replyLead:"Reply to this email with",replyKeyword:"INTERESTED",replyDetails:"and we'll share our latest publishing packages, pricing, and promotional options.",closing:"We look forward to featuring your brand.",signature:["Best regards,","Partnerships & Publishing Team","ContentVerse India"],website:c(27205).m};function f(a,b,c=(0,d.X)()){return`<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head>
<body style="margin:0;padding:0;background:#0a0a0f;font-family:system-ui,-apple-system,sans-serif;color:#e4e4e7;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;padding:32px 20px;">
    <tr><td style="padding-bottom:24px;">
      <a href="${c}" style="font-size:20px;font-weight:800;color:#fff;text-decoration:none;">ContentVerse India</a>
      <span style="color:#a855f7;font-size:13px;display:block;margin-top:4px;">Read. Create. Grow.</span>
    </td></tr>
    <tr><td style="background:#18181b;border:1px solid #27272a;border-radius:16px;padding:28px 24px;">
      ${a}
    </td></tr>
    <tr><td style="padding-top:20px;font-size:12px;color:#71717a;line-height:1.6;text-align:center;">
      ${b||""}
      <p style="margin:8px 0 0;"><a href="${c}" style="color:#a855f7;">contentverse.co.in</a></p>
    </td></tr>
  </table>
</body></html>`}function g(a,b){return`<p style="margin:24px 0 0;text-align:center;">
    <a href="${a}" style="display:inline-block;background:linear-gradient(135deg,#3b82f6,#a855f7);color:#fff;text-decoration:none;font-weight:600;padding:12px 28px;border-radius:10px;">${b}</a>
  </p>`}function h(a){let b=(0,d.X)();return{subject:"Welcome to ContentVerse India — you're subscribed",html:f(`<h1 style="margin:0 0 12px;font-size:22px;color:#fff;">Welcome to The Verse</h1>
    <p style="margin:0 0 16px;line-height:1.65;color:#d4d4d8;">You're subscribed to the ContentVerse India newsletter. Every Friday we'll send top reads, creator spotlights, and what's trending.</p>
    <p style="margin:0;line-height:1.65;color:#a1a1aa;font-size:14px;">Meanwhile, explore the latest stories on the site.</p>
    ${g(b+"/blogs","Browse articles")}`,`<p><a href="${a}" style="color:#71717a;">Unsubscribe</a></p>`)}}function i(a){let b=(0,d.X)(),c=a.articles.map(a=>{var c;return`<li style="margin-bottom:16px;">
          <span style="display:block;font-size:11px;color:#a855f7;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:4px;">${"followed"===(c=a.reason)?"From a category you follow":"unread"===c?"Unread pick for you":"Trending this week"}</span>
          <a href="${b}/blog/${a.slug}" style="color:#fff;font-weight:600;text-decoration:none;font-size:16px;">${v(a.title)}</a>
          ${a.excerpt?`<p style="margin:6px 0 0;color:#a1a1aa;font-size:14px;line-height:1.5;">${v(a.excerpt.slice(0,120))}${a.excerpt.length>120?"…":""}</p>`:""}
        </li>`}).join("");return{subject:"Your weekly ContentVerse India digest",html:f(`<h1 style="margin:0 0 8px;font-size:22px;color:#fff;">Your weekly digest</h1>
    <p style="margin:0 0 20px;color:#a1a1aa;font-size:14px;">Trending + unread from categories you follow</p>
    <ul style="margin:0;padding:0;list-style:none;">${c}</ul>
    ${g(b+"/blogs","See all articles")}`,`<p><a href="${a.unsubscribeUrl}" style="color:#71717a;">Unsubscribe</a></p>`)}}function j(a){let b=(0,d.X)(),c=a.name?`Hey ${v(a.name.split(" ")[0])}`:"Hey creator",e=a.topComment?`<div style="margin-top:20px;padding:16px;background:#09090b;border-radius:12px;border:1px solid #27272a;">
        <p style="margin:0 0 6px;font-size:11px;color:#a855f7;text-transform:uppercase;letter-spacing:0.06em;">Top comment this week</p>
        <p style="margin:0 0 8px;color:#e4e4e7;font-size:15px;line-height:1.5;">“${v(a.topComment.content.slice(0,180))}${a.topComment.content.length>180?"…":""}”</p>
        <a href="${b}/blog/${a.topComment.blogSlug}" style="color:#a1a1aa;font-size:13px;text-decoration:none;">on ${v(a.topComment.blogTitle)}</a>
      </div>`:`<p style="margin:16px 0 0;color:#71717a;font-size:13px;">No new comments this week — share your latest post to spark a conversation.</p>`;return{subject:"Your ContentVerse India creator report",html:f(`<h1 style="margin:0 0 8px;font-size:22px;color:#fff;">${c}, your week in numbers</h1>
    <p style="margin:0 0 20px;color:#a1a1aa;font-size:14px;">Creator digest \xb7 last 7 days</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 8px;">
      <tr>
        <td style="width:50%;padding:12px;background:#09090b;border-radius:12px 0 0 12px;border:1px solid #27272a;border-right:none;">
          <p style="margin:0;font-size:11px;color:#71717a;text-transform:uppercase;">Reads</p>
          <p style="margin:4px 0 0;font-size:28px;font-weight:800;color:#fff;">${a.views.toLocaleString("en-IN")}</p>
        </td>
        <td style="width:50%;padding:12px;background:#09090b;border-radius:0 12px 12px 0;border:1px solid #27272a;">
          <p style="margin:0;font-size:11px;color:#71717a;text-transform:uppercase;">New followers</p>
          <p style="margin:4px 0 0;font-size:28px;font-weight:800;color:#fff;">${a.newFollowers.toLocaleString("en-IN")}</p>
        </td>
      </tr>
    </table>
    ${e}
    ${g(b+"/dashboard","Open dashboard")}`)}}function k(a){let b=(0,d.X)(),c=a.items.map(a=>`<li style="margin-bottom:14px;">
          <span style="display:block;font-size:11px;color:#22d3ee;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:4px;">${v(a.hub)}</span>
          <a href="${b}/blog/${a.slug}" style="color:#fff;font-weight:600;text-decoration:none;font-size:16px;">${v(a.title)}</a>
        </li>`).join("");return{subject:"ContentVerse India morning briefing",html:f(`<h1 style="margin:0 0 8px;font-size:22px;color:#fff;">Your morning briefing</h1>
    <p style="margin:0 0 20px;color:#a1a1aa;font-size:14px;">Sports \xb7 Finance \xb7 Jobs picks for today</p>
    <ul style="margin:0;padding:0;list-style:none;">${c}</ul>
    ${g(b+"/blogs","Open ContentVerse India")}`,`<p><a href="${a.unsubscribeUrl}" style="color:#71717a;">Unsubscribe</a></p>`)}}function l(a){let b=(0,d.X)(),c=a.movies.map(a=>`<li style="margin-bottom:14px;">
          <a href="${b}${a.href}" style="color:#fff;font-weight:600;text-decoration:none;font-size:16px;">${v(a.title)}</a>
          ${a.releaseDate?`<span style="display:block;font-size:12px;color:#a1a1aa;margin-top:4px;">Release: ${v(a.releaseDate)}</span>`:""}
        </li>`).join("");return{subject:"CineVerse — this week on OTT & theatres",html:f(`<h1 style="margin:0 0 8px;font-size:22px;color:#fff;">🎬 CineVerse \xb7 OTT picks</h1>
    <p style="margin:0 0 20px;color:#a1a1aa;font-size:14px;">Trending & upcoming in India this week</p>
    <ul style="margin:0;padding:0;list-style:none;">${c}</ul>
    ${g(b+"/cineverse","Open CineVerse")}`,`<p><a href="${a.unsubscribeUrl}" style="color:#71717a;">Unsubscribe</a></p>`)}}function m(a){let b=(0,d.X)(),c=f(`<h1 style="margin:0 0 12px;font-size:22px;color:#fff;">🔥 Trending today</h1>
    <p style="margin:0 0 8px;font-size:18px;font-weight:600;color:#fff;">${v(a.title)}</p>
    ${a.excerpt?`<p style="margin:0 0 16px;color:#a1a1aa;line-height:1.6;">${v(a.excerpt.slice(0,200))}</p>`:""}
    ${g(`${b}/blog/${a.slug}`,"Read article")}`,`<p><a href="${a.unsubscribeUrl}" style="color:#71717a;">Unsubscribe</a></p>`);return{subject:`Trending: ${a.title.slice(0,60)}`,html:c}}function n(a,b,c){if(!b.length)return'<p style="margin:0;color:#71717a;font-size:14px;">No data available right now.</p>';let d="gain"===c?"#4ade80":"#f87171";return`<ul style="margin:0;padding:0;list-style:none;">
    ${b.map(b=>{let c=`${a}/finance/stock/${encodeURIComponent(b.symbol)}`,e=b.price.toLocaleString("en-IN",{maximumFractionDigits:2});return`<li style="margin-bottom:12px;padding-bottom:12px;border-bottom:1px solid #27272a;">
          <a href="${c}" style="color:#fff;font-weight:600;text-decoration:none;font-size:15px;">${v(b.symbol)}</a>
          <span style="display:block;margin-top:4px;color:#a1a1aa;font-size:13px;">${v(b.name)}</span>
          <span style="display:block;margin-top:6px;font-size:14px;">
            <span style="color:#d4d4d8;">₹${e}</span>
            <span style="color:${d};font-weight:600;margin-left:8px;">${function(a){let b=a>=0?"+":"";return`${b}${a.toFixed(2)}%`}(b.changePercent)}</span>
          </span>
        </li>`}).join("")}
  </ul>`}function o(a){let b=(0,d.X)(),c="open"===a.phase?"Market open — your watchlist":"Market close — your watchlist",e="open"===a.phase?"Your watchlist: market open update":"Your watchlist: market close update",h=a.items.map(a=>{let c=a.link?.startsWith("http")?a.link:a.link?`${b}${a.link}`:`${b}/finance`;return`<li style="margin-bottom:16px;padding-bottom:16px;border-bottom:1px solid #27272a;">
          <a href="${c}" style="color:#fff;font-weight:600;text-decoration:none;font-size:16px;">${v(a.title)}</a>
          <p style="margin:6px 0 0;color:#a1a1aa;font-size:14px;line-height:1.5;">${v(a.message)}</p>
        </li>`}).join(""),i=a.topGainers?.length||a.topLosers?.length?`<div style="margin-top:28px;padding-top:24px;border-top:1px solid #27272a;">
          <h2 style="margin:0 0 6px;font-size:18px;color:#fff;">Nifty 50 movers</h2>
          <p style="margin:0 0 18px;color:#a1a1aa;font-size:13px;">Top gainers and losers today</p>
          <div style="margin-bottom:24px;">
            <h3 style="margin:0 0 12px;font-size:14px;color:#4ade80;text-transform:uppercase;letter-spacing:0.06em;">Top 5 gainers</h3>
            ${n(b,a.topGainers??[],"gain")}
          </div>
          <div>
            <h3 style="margin:0 0 12px;font-size:14px;color:#f87171;text-transform:uppercase;letter-spacing:0.06em;">Top 5 losers</h3>
            ${n(b,a.topLosers??[],"loss")}
          </div>
        </div>`:"";return{subject:e,html:f(`<h1 style="margin:0 0 8px;font-size:22px;color:#fff;">${c}</h1>
    <p style="margin:0 0 20px;color:#a1a1aa;font-size:14px;">${a.items.length} stock${1===a.items.length?"":"s"} on your watchlist</p>
    <ul style="margin:0;padding:0;list-style:none;">${h}</ul>
    ${i}
    ${g(`${b}/finance`,"View watchlist")}`,a.unsubscribeUrl?`<p><a href="${a.unsubscribeUrl}" style="color:#71717a;">Unsubscribe from emails</a></p>`:"")}}function p(a){let b=(0,d.X)(),c=(a.name||"").trim().split(/\s+/)[0]||"there";return{subject:"Welcome to ContentVerse India — you’re in ✨",html:f(`<h1 style="margin:0 0 12px;font-size:22px;color:#fff;">Welcome to ContentVerse India, ${v(c)} 👋</h1>
    <p style="margin:0 0 16px;line-height:1.65;color:#d4d4d8;">You’re in. ContentVerse India is where Indian creators read, publish, and grow — blogs, movies, money tools, and more in one place.</p>
    <p style="margin:0 0 8px;font-weight:600;color:#fff;">Start in 60 seconds</p>
    <ul style="margin:0 0 20px;padding-left:18px;color:#a1a1aa;line-height:1.7;font-size:14px;">
      <li><a href="${b}/blogs" style="color:#c4b5fd;">Read what’s trending</a> — fresh stories every day</li>
      <li><a href="${b}/dashboard/create" style="color:#c4b5fd;">Write your first draft</a> — publish when you’re ready</li>
      <li><a href="${b}/cineverse" style="color:#c4b5fd;">Open CineVerse</a> — OTT &amp; movie picks</li>
      <li><a href="${b}/moneyverse" style="color:#c4b5fd;">Try MoneyVerse</a> — track expenses &amp; screenshot scan</li>
    </ul>
    ${g(`${b}/dashboard`,"Go to your dashboard")}
    <p style="margin:20px 0 0;font-size:13px;color:#71717a;line-height:1.6;">Tip: enable browser / app alerts in Dashboard → Notifications so you never miss replies and tips.</p>`,a.unsubscribeUrl?`<p><a href="${a.unsubscribeUrl}" style="color:#71717a;">Unsubscribe</a></p>`:"")}}function q(a){let b=(0,d.X)(),c=(a.name||"").trim().split(/\s+/)[0]||"there",e="write"===a.focus?{title:`${c}, your first post is waiting`,body:"Creators who publish in their first week grow the fastest. Draft something short today — even 300 words counts.",cta:"Start writing",href:`${b}/dashboard/create`}:"notify"===a.focus?{title:"Turn on alerts so you don’t miss replies",body:"Tips, comments, and trending picks land in your notification centre — enable push so nothing slips by.",cta:"Open notifications",href:`${b}/dashboard/notifications`}:{title:"Come back — here’s what’s live",body:"Fresh blogs, CineVerse picks, and MoneyVerse tools are waiting. Pick one hub and explore for 5 minutes.",cta:"Explore ContentVerse India",href:`${b}/blogs`},h=f(`<h1 style="margin:0 0 12px;font-size:22px;color:#fff;">${v(e.title)}</h1>
    <p style="margin:0 0 16px;line-height:1.65;color:#d4d4d8;">${v(e.body)}</p>
    ${g(e.href,e.cta)}
    <p style="margin:16px 0 0;text-align:center;font-size:13px;">
      <a href="${b}/cineverse" style="color:#a855f7;margin:0 8px;">CineVerse</a>
      <a href="${b}/moneyverse" style="color:#a855f7;margin:0 8px;">MoneyVerse</a>
      <a href="${b}/goldverse" style="color:#a855f7;margin:0 8px;">GoldVerse</a>
    </p>`,a.unsubscribeUrl?`<p><a href="${a.unsubscribeUrl}" style="color:#71717a;">Unsubscribe</a></p>`:"");return{subject:e.title.slice(0,70),html:h}}function r(a){let b=(0,d.X)(),c=`${b}/admin/blogs/${a.blogId}`,e=a.authorEmail?`${v(a.authorName)} (${v(a.authorEmail)})`:v(a.authorName),h=f(`<h1 style="margin:0 0 12px;font-size:22px;color:#fff;">New blog awaiting approval</h1>
    <p style="margin:0 0 16px;line-height:1.65;color:#d4d4d8;">A creator submitted a post for review on ContentVerse India.</p>
    <p style="margin:0 0 8px;font-size:18px;font-weight:600;color:#fff;">${v(a.title)}</p>
    <p style="margin:0 0 6px;color:#a1a1aa;font-size:14px;">By ${e}</p>
    ${a.categoryName?`<p style="margin:0 0 12px;color:#a855f7;font-size:13px;">Category: ${v(a.categoryName)}</p>`:""}
    ${a.excerpt?`<p style="margin:0 0 16px;color:#a1a1aa;line-height:1.6;font-size:14px;">${v(a.excerpt.slice(0,200))}${a.excerpt.length>200?"…":""}</p>`:""}
    ${g(c,"Review in admin")}
    <p style="margin:16px 0 0;text-align:center;">
      <a href="${b}/admin/moderation" style="color:#a855f7;font-size:13px;">Open moderation queue</a>
    </p>`);return{subject:`Review needed: ${a.title.slice(0,60)}`,html:h}}function s(a){let b=(0,d.X)(),c=a.link?.startsWith("http")?a.link:a.link?`${b}${a.link}`:b,e=f(`<h1 style="margin:0 0 12px;font-size:20px;color:#fff;">${v(a.title)}</h1>
    <p style="margin:0;line-height:1.65;color:#d4d4d8;">${v(a.message)}</p>
    ${a.link?g(c,"Open in ContentVerse India"):""}`,a.unsubscribeUrl?`<p><a href="${a.unsubscribeUrl}" style="color:#71717a;">Unsubscribe from emails</a></p>`:"");return{subject:a.title,html:e}}function t(a){let b=(a?.recipientName??"").trim(),c=b?`Dear ${b},`:"Dear Creator,",d=a=>`<p style="margin:0 0 16px;line-height:1.65;color:#d4d4d8;">${v(a)}</p>`,g=a=>`<h2 style="margin:24px 0 12px;font-size:18px;color:#fff;">${v(a)}</h2>`,h=e.offers.map(({title:a,description:b})=>`<li style="margin-bottom:8px;"><strong style="color:#fff;">${v(a)}</strong> — ${v(b)}</li>`).join(""),i=[c,...e.introduction,[e.offersHeading,...e.offers.map(({title:a,description:b})=>`• ${a} — ${b}`)].join("\n"),`${e.visibilityHeading}
${e.visibility}`,`${e.replyHeading}
${e.replyLead} "${e.replyKeyword}", ${e.replyDetails}`,e.closing,[...e.signature,e.website].join("\n")].join("\n\n"),j=f(`${d(c)}
    ${e.introduction.map(d).join("")}
    ${g(e.offersHeading)}
    <ul style="margin:0;padding-left:20px;line-height:1.65;color:#d4d4d8;">${h}</ul>
    ${g(e.visibilityHeading)}
    ${d(e.visibility)}
    ${g(e.replyHeading)}
    <p style="margin:0 0 16px;padding:12px 16px;border-radius:10px;background:#27272a;line-height:1.65;color:#e4e4e7;">${v(e.replyLead)} <strong>"${v(e.replyKeyword)}"</strong>, ${v(e.replyDetails)}</p>
    ${d(e.closing)}
    <p style="margin:0;line-height:1.65;color:#a1a1aa;">${e.signature.map(v).join("<br/>")}</p>`,void 0,e.website);return{subject:e.subject,html:j,text:i}}function u(a){let b=(a.name||"").trim().split(/\s+/)[0]||"there",c=a.reason?.trim(),d=c?`<p style="margin:16px 0 0;padding:14px 16px;background:#09090b;border-radius:12px;border:1px solid #27272a;color:#d4d4d8;font-size:14px;line-height:1.55;"><span style="display:block;font-size:11px;color:#f87171;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:6px;">Reason</span>${v(c)}</p>`:"";return{subject:"Your ContentVerse India account is inactive",html:f(`<h1 style="margin:0 0 12px;font-size:22px;color:#fff;">Your account is inactive</h1>
    <p style="margin:0 0 16px;line-height:1.65;color:#d4d4d8;">Hi ${v(b)}, your ContentVerse India account has been deactivated by our team. You will not be able to sign in until it is reactivated.</p>
    ${d}
    <p style="margin:20px 0 0;line-height:1.65;color:#a1a1aa;font-size:14px;">If you believe this was a mistake or need help, reply to this email or write to <a href="mailto:${v(a.contactEmail)}" style="color:#c4b5fd;">${v(a.contactEmail)}</a>.</p>`)}}function v(a){return a.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}}};