import { loadModel, detectVideo, detectImage, pose, brightness, measure, harmony } from './face.js';
import './style.css';
{
const app=document.getElementById('app'),nav=document.getElementById('nav'),jump=document.getElementById('jump');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const POSES=[
 {k:'front',n:'Face forward',t:'Look straight at the camera, neutral face, mouth closed.',rot:0,tilt:0},
 {k:'smile',n:'Natural smile',t:'Same position, relaxed natural smile.',rot:0,tilt:0,smile:1},
 {k:'left',n:'Turn left',t:'Slowly turn your head about 45° to your left.',rot:-1,tilt:0},
 {k:'right',n:'Turn right',t:'Slowly turn your head about 45° to your right.',rot:1,tilt:0},
 {k:'up',n:'Chin up slightly',t:'Face forward and lift your chin a little.',rot:0,tilt:-1}
];
const TIERS=['Tier I','Tier II','Tier III','Tier IV','Tier V'];
const PEOPLE=[
 {n:'Maya',a:24,c:'Austin, TX',d:3,t:3,h:'#c98a5e',hair:'#2b1a12',bg:'#c9d2de',job:'Product designer',q:'A perfect Sunday is',ans:'farmers market, nap, then tacos.'},
 {n:'Jordan',a:27,c:'Austin, TX',d:6,t:3,h:'#8d5a3b',hair:'#120c08',bg:'#b8c4d4',job:'Nurse',q:'I geek out on',ans:'bouldering grades and hot sauce.'},
 {n:'Priya',a:25,c:'Round Rock, TX',d:14,t:4,h:'#b07a55',hair:'#1a0f0a',bg:'#d6dbe2',job:'Law student',q:'Green flag',ans:'you text back like a normal person.'},
 {n:'Sam',a:29,c:'Austin, TX',d:2,t:3,h:'#f0c8a6',hair:'#7a4a20',bg:'#aebccd',job:'Chef',q:'Two truths and a lie',ans:'I have met a president, I hate pizza, I can juggle.'},
 {n:'Leah',a:23,c:'Austin, TX',d:4,t:2,h:'#e8b896',hair:'#b5651d',bg:'#dfe3ea',job:'Barista',q:'Best travel story',ans:'missed a train in Lisbon and found my favorite café.'},
 {n:'Andre',a:26,c:'Pflugerville, TX',d:11,t:4,h:'#5c3a24',hair:'#0b0705',bg:'#c2cad6',job:'Software engineer',q:'Unpopular opinion',ans:'breakfast for dinner beats dinner.'},
 {n:'Chris',a:28,c:'Austin, TX',d:7,t:1,h:'#e2b08c',hair:'#4a2c14',bg:'#cfd6e0',job:'Teacher',q:'My love language is',ans:'showing up with snacks.'},
 {n:'Dani',a:26,c:'Austin, TX',d:5,t:1,h:'#a8704a',hair:'#1b110a',bg:'#e0d7cf',job:'Accountant',q:'Ask me about',ans:'my sourdough starter, Gerald.'},
 {n:'Tess',a:24,c:'Austin, TX',d:9,t:2,h:'#f2cfb2',hair:'#d9a441',bg:'#d7e3ee',job:'Physical therapist',q:'Dealbreaker',ans:'rude to waiters.'},
 {n:'Noel',a:27,c:'Austin, TX',d:4,t:5,h:'#6e452c',hair:'#0b0705',bg:'#c4ccd8',job:'Model',q:'Weekend plans',ans:'gallery opening, then a very long dinner.'},
 {n:'Ines',a:25,c:'Austin, TX',d:8,t:5,h:'#d9a07a',hair:'#2a160c',bg:'#e6e9ee',job:'Architect',q:'I am weirdly good at',ans:'parallel parking on the first try.'}
];
const S={dob:'',ageOk:false,agree:{read:false,bio:false,score:false,adult:false,risk:false},keep:'delete',sig:'',scrolled:false,pose:0,caps:{},score:null,sub:null,tier:null,showTier:true,
 prof:{name:'',bio:'',city:'Austin, TX',dist:25,ageMin:21,ageMax:32,seeking:'Everyone',likes:['Gym','Coffee','Travel'],photos:[]},
 feed:0,seen:[],plan:'free',scanLog:[],shift:0,viewTier:null,liked:[],blocked:[],matches:[],vault:[],sheet:null,toast:'',tab:'discover',screen:'age'};
const SCREENS=[['age','Age check'],['terms','Terms and consent'],['tips','Scan tips'],['scan','Guided face scan'],['review','Approve photos'],['rate','Rating'],['result','Score and tier'],['profile','Create profile'],['discover','Match feed'],['matches','Matches'],['vault','Private scan vault'],['me','My profile and privacy'],['paywall','Subscription']];
const tone=n=>[...n].reduce((a,c)=>a+c.charCodeAt(0),0);
const avatar=(p,sz)=>{const t=tone(p.n),id='a'+t+(sz||0),ang=(t*37)%360,l1=18+(t%5)*3,l2=6+(t%3)*2;return `<svg viewBox="0 0 100 125" ${sz?`width="${sz}" height="${sz}"`:''} preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(p.n)} sample photo"><defs><linearGradient id="${id}" gradientTransform="rotate(${ang%60+60} .5 .5)"><stop offset="0" stop-color="hsl(215 12% ${l1}%)"/><stop offset="1" stop-color="hsl(220 14% ${l2}%)"/></linearGradient><linearGradient id="${id}r" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".85" stop-color="#fff" stop-opacity=".0"/><stop offset="1" stop-color="#cfd8e3" stop-opacity=".55"/></linearGradient></defs><rect width="100" height="125" fill="url(#${id})"/><ellipse cx="62" cy="30" rx="40" ry="30" fill="#fff" opacity=".05"/><path d="M50 24c11.5 0 19.5 9.5 19.5 23 0 9.5-4 17.5-9.5 21.5v7c15 3.5 31 11 35 30v20H5v-20c4-19 20-26.5 35-30v-7c-5.5-4-9.5-12-9.5-21.5 0-13.5 8-23 19.5-23z" fill="#050607"/><path d="M50 24c11.5 0 19.5 9.5 19.5 23 0 9.5-4 17.5-9.5 21.5v7c15 3.5 31 11 35 30v20H5v-20c4-19 20-26.5 35-30v-7c-5.5-4-9.5-12-9.5-21.5 0-13.5 8-23 19.5-23z" fill="none" stroke="url(#${id}r)" stroke-width="1.1"/><path d="M0 0h100v125H0z" fill="none" stroke="#fff" stroke-opacity=".06"/></svg>`};
const ME={n:'You',h:'#d9a27c',hair:'#3a2416',bg:'#d6dbe2'};
const guide=p=>{const cx=50+p.rot*9,cy=46+p.tilt*4;return `<svg class="guide" viewBox="0 0 100 133"><defs><mask id="m"><rect width="100" height="133" fill="#fff"/><ellipse cx="${cx}" cy="${cy}" rx="${p.rot?24:27}" ry="35" fill="#000"/></mask></defs><rect width="100" height="133" fill="rgba(5,6,8,.6)" mask="url(#m)"/><ellipse cx="${cx}" cy="${cy}" rx="${p.rot?24:27}" ry="35" fill="none" stroke="#e8ebef" stroke-width=".6"/>${p.rot?`<path d="M${50-p.rot*30} 100 q${p.rot*-6} -6 ${p.rot*-12} 0" stroke="#fff" stroke-width="1.5" fill="none"/><path d="M${50-p.rot*42} 100 l${p.rot*4} -3 l0 6z" fill="#fff"/>`:''}${p.tilt?`<path d="M50 96 v-10 m-4 4 l4 -4 l4 4" stroke="#fff" stroke-width="1.5" fill="none"/>`:''}</svg>`};
const sampleShot=(p,i)=>`<div style="position:absolute;inset:0">${avatar({n:'You'+p.k})}</div>`;
const gauge=v=>{const a0=135,sweep=270,cx=60,cy=60,r=50,pt=(a,rr)=>[cx+rr*Math.cos(a*Math.PI/180),cy+rr*Math.sin(a*Math.PI/180)];
 const arc=(f)=>{const [x0,y0]=pt(a0,r),[x1,y1]=pt(a0+sweep*f,r);return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${sweep*f>180?1:0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`};
 let ticks='';for(let i=0;i<=50;i++){const a=a0+sweep*i/50,big=i%5===0,[x0,y0]=pt(a,big?40:43),[x1,y1]=pt(a,45);ticks+=`<line x1="${x0.toFixed(2)}" y1="${y0.toFixed(2)}" x2="${x1.toFixed(2)}" y2="${y1.toFixed(2)}" stroke="${i/5<=v?'var(--ink)':'var(--line)'}" stroke-width="${big?.9:.4}"/>`}
 let nums='';for(let i=2;i<=8;i+=2){const [x,y]=pt(a0+sweep*i/10,33);nums+=`<text x="${x.toFixed(1)}" y="${(y+1.6).toFixed(1)}" text-anchor="middle" font-size="4.2" fill="var(--mut)">${i}</text>`}
 return `<svg viewBox="0 0 120 120" width="240" height="240" aria-hidden="true"><path d="${arc(1)}" fill="none" stroke="var(--line)" stroke-width="1"/><path d="${arc(v/10)}" fill="none" stroke="var(--acc)" stroke-width="2.2"/>${ticks}${nums}</svg>`};
const capHTML=(p,c)=>c?.src?`<img src="${c.src}" alt="${esc(p.n)} capture">`:c?sampleShot(p):'';
const go=s=>{if(s!=='scan')stopCam();S.screen=s;S.sheet=null;if(['discover','matches','vault','me'].includes(s))S.tab=s;render();app.scrollTop=0};
const toast=m=>{S.toast=m;render();setTimeout(()=>{S.toast='';render()},2600)};
const age=d=>{if(!d)return -1;const [y,m,dd]=d.split('-').map(Number),n=new Date();let a=n.getFullYear()-y;if(n.getMonth()+1<m||(n.getMonth()+1===m&&n.getDate()<dd))a--;return a};
const allAgreed=()=>Object.values(S.agree).every(Boolean)&&S.sig.trim().length>3&&S.scrolled;
const today=()=>{const d=new Date();return d.toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'})};

const V={
age:()=>`<div class="hero"><svg class="logo" viewBox="0 0 120 40" aria-hidden="true"><ellipse cx="60" cy="20" rx="54" ry="13" fill="none" stroke="currentColor" stroke-width="1.4"/></svg><h1>Full Halo</h1><p>Find your glow.</p></div>
<h2>First, how old are you?</h2><p>Full Halo is strictly for adults 18 and over.</p>
<label class="lbl" for="dob">Date of birth</label><input type="date" id="dob" value="${esc(S.dob)}">
${S.dob&&age(S.dob)<18?`<p class="err" style="margin-top:10px">Sorry, you must be 18 or older to use Full Halo.</p>`:''}
<div class="note">Beta: age is self-reported for now. Before public launch this will be checked with an ID or the app store's age signal.</div>
<button class="btn" id="ageGo" ${age(S.dob)>=18?'':'disabled'}>Continue</button>`,

terms:()=>`<h2>Terms and biometric consent</h2><p>Read to the end, check each box and sign before your face scan.</p>
<div class="warn"><b>Placeholder wording.</b> A lawyer must write the real version before launch.</div>
<div class="terms" id="terms">
<h3>1. What we collect</h3><p>Photos of your face taken during the guided scan, and measurements calculated from them (for example distances and angles between facial features). Under laws like Illinois BIPA, Texas CUBI, Washington's biometric law and the EU GDPR, these measurements are biometric data.</p>
<h3>2. Why we use it</h3><p>Only to produce your facial harmony rating and place you in a tier so we can show you people in a similar tier. We never sell, rent or trade your biometric data, and we do not use it to identify you anywhere else.</p>
<h3>3. How long we keep it</h3><p>By default your scan photos and measurements are permanently deleted as soon as your rating is finished. If you choose the private vault, your scan photos are kept encrypted, visible only to you, until you delete them or your account, and never longer than 3 years after your last login. Your score and tier stay on your account until you delete it.</p>
<h3>4. Your rights</h3><p>You can delete your scans, your score or your whole account at any time from Profile. You can withdraw this consent at any time, which deletes your biometric data.</p>
<h3>5. About your score</h3><p>The rating is an automated estimate based on photos. It can be wrong, it can be affected by lighting, camera, angle and expression, and it may not work equally well for everyone. It is not a measure of your worth as a person.</p>
<h3>6. Your wellbeing</h3><p>Seeing a rating of your appearance can be upsetting. You can hide your score from yourself and your profile at any time. If you are struggling, support is available, for example by calling or texting 988 in the US.</p>
<h3>7. Responsibility</h3><p>You agree to use Full Halo at your own risk and that we are not responsible for how you feel about your rating, to the fullest extent the law allows. Some rights, including your rights under biometric privacy laws, cannot be waived by agreeing to these terms.</p>
<h3>8. Safety</h3><p>You must be 18 or older. You can block or report any profile. We may remove anyone who breaks our rules.</p>
<p style="color:var(--mut)">End of terms.</p>
</div>
${S.scrolled?'':`<p style="font-size:13px;color:var(--mut);margin-top:6px">Scroll to the end of the terms to continue.</p>`}
<span class="lbl">What should we do with your scan photos?</span>
<label class="chk"><input type="radio" name="keep" value="delete" ${S.keep==='delete'?'checked':''}><span><b>Delete right after grading</b> (recommended)<br><span style="color:var(--mut);font-size:14px">Only your score and tier are kept.</span></span></label>
<label class="chk"><input type="radio" name="keep" value="vault" ${S.keep==='vault'?'checked':''}><span><b>Keep in my private vault</b><br><span style="color:var(--mut);font-size:14px">Hidden, only you can see them, to compare future scans.</span></span></label>
<span class="lbl">Please confirm</span>
${[['read','I have read and agree to the Terms of Service and Privacy Policy.'],['bio','I give my explicit written consent for Full Halo to collect and use my facial biometric data as described above.'],['score','I understand my rating is an automated estimate and not a judgment of my worth.'],['risk','I understand the wellbeing and responsibility sections above.'],['adult','I confirm I am 18 or older.']].map(([k,t])=>`<label class="chk"><input type="checkbox" data-ag="${k}" ${S.agree[k]?'checked':''} ${S.scrolled?'':'disabled'}><span>${t}</span></label>`).join('')}
<label class="lbl" for="sig">Sign with your full legal name</label>
<input type="text" id="sig" autocomplete="name" value="${esc(S.sig)}" placeholder="Full name" ${S.scrolled?'':'disabled'}>
${S.sig.trim()?`<p class="sig" style="margin:8px 0 0">${esc(S.sig)}</p><p style="font-size:13px;color:var(--mut)">Signed ${today()}</p>`:''}
<button class="btn" id="termsGo" ${allAgreed()?'':'disabled'} style="margin-top:12px">I agree and sign</button>`,

tips:()=>`<h2>Get ready for your scan</h2><p>We'll guide you through ${POSES.length} quick poses. Good photos give a fairer rating.</p>
<div class="stage" style="aspect-ratio:4/3">${sampleShot(POSES[0])}${guide(POSES[0])}</div>
<ul class="chks">${['Face a window or soft light, no harsh shadows','Remove glasses, hats and face filters','Pull hair back off your face','Hold the phone at eye level, arm\'s length, and allow camera access when asked','Neutral background, nobody else in frame'].map(t=>`<li><span>${t}</span></li>`).join('')}</ul>
<button class="btn" id="startScan">Start scan</button>`,

scan:()=>{const p=POSES[S.pose],c=S.caps[p.k];return `<div class="dots">${POSES.map((x,i)=>`<i class="${S.caps[x.k]?'done':i===S.pose?'on':''}"></i>`).join('')}</div>
<h2>${S.pose+1}. ${p.n}</h2><p>${p.t}</p>
<div class="stage" id="stage">${c?capHTML(p,c):S.cam?`<video id="cam" playsinline muted autoplay></video>`:''}${c?'':guide(p)}${c?'':`<p class="cammsg" id="camMsg">${esc(S.camMsg||(S.cam?'Looking for your face…':'Camera is off'))}</p>`}</div>
${c?`<div class="row" style="margin-top:12px"><button class="btn sec" id="retake">Retake</button><button class="btn" id="next">${S.pose<POSES.length-1?'Next pose':'Review photos'}</button></div>`:
S.cam?`<p style="font-size:13px;color:var(--mut);margin:10px 0">Hold still when the outline turns green. It snaps automatically.</p><button class="btn sec" id="snap">Snap now</button>`:
`<button class="btn" id="camOn" style="margin-top:12px">Turn on camera</button>${S.camErr?`<p class="err" style="margin-top:8px">${esc(S.camErr)}</p>`:''}`}
${c?'':`<label class="btn ghost" style="text-align:center;cursor:pointer" for="file">Upload a photo instead</label><input type="file" id="file" accept="image/*" hidden>`}`},

review:()=>{const cs=POSES.map(p=>S.caps[p.k]||{}),found=cs.every(c=>c.lms),light=cs.every(c=>c.bright==null||(c.bright>55&&c.bright<225)),posed=cs.every(c=>c.auto);
const ck=[['Face found in every photo',found],['Lighting looks good',light],['Poses matched the guide',posed?true:'Checked by you']];
return `<h2>Approve your photos</h2><p>Check each shot. Tap one to retake it.</p>
<div class="grid">${POSES.map((p,i)=>`<button class="tile" data-retake="${i}" style="border:0;padding:0">${capHTML(p,S.caps[p.k])}<span>${p.n}</span></button>`).join('')}</div>
<ul class="chks">${ck.map(([t,v])=>`<li><span>${t}</span><span class="${v===true?'pass':''}" style="${v===false?'color:var(--bad);font-weight:600':''}">${v===true?'Passed':v===false?'Retake needed':v}</span></li>`).join('')}</ul>
<p style="font-size:13px;color:var(--mut)">Your photos are measured on this device and never uploaded. After grading they will be ${S.keep==='vault'?'kept in your private vault on this device':'permanently deleted'}.</p>
<button class="btn" id="submit" ${found?'':'disabled'}>Approve and get my rating</button>`},

rate:()=>`<h2>Analyzing your scan</h2><div class="stage" style="aspect-ratio:4/3">${capHTML(POSES[0],S.caps.front)}<div class="scan"></div></div>
<div class="anim" style="margin-top:14px">${['Mapping facial landmarks','Measuring symmetry','Comparing proportions','Combining all poses','Placing you in a tier'].map((t,i)=>`<i class="${i<S.step?'done':i===S.step?'on':''}">${t}</i>`).join('')}</div>`,

result:()=>{return `<p class="kick" style="text-align:center">Your rating</p>
<div class="ring">${gauge(S.score)}<b>${S.score.toFixed(1)}<small>Harmony / 10</small></b></div>
<div class="tiers">${TIERS.map((t,i)=>`<div class="${i===S.tier?'on':''}">${t}</div>`).join('')}</div>
<p style="text-align:center"><span class="badge">You're in ${TIERS[S.tier]}</span><br><span style="font-size:14px;color:var(--mut)">You'll be matched with people in ${TIERS[S.tier]}. Subscribers can browse other tiers.</span></p>
<div class="bars">${S.sub.map(([n,v])=>`<div><div class="t"><span>${n}</span><b>${v.toFixed(1)}</b></div><div class="tr"><i style="width:${v*10}%"></i></div></div>`).join('')}</div>
<div class="note">${S.simulated?'Tester shortcut: this score is simulated.':'Measured on your device from your front-facing photos.'} A rating from photos is a rough estimate of proportions and symmetry, and says nothing about your worth. Lighting and angle alone can move it.</div>
<div class="note" style="background:${S.keep==='vault'?'var(--co2)':'var(--co2)'}">${S.keep==='vault'?'Your scan photos were saved to your private vault. Only you can see them.':'Your scan photos and face measurements have been permanently deleted. Only your score and tier are kept.'}</div>
<label class="chk"><input type="checkbox" id="showTier" ${S.showTier?'checked':''}><span>Show my tier badge on my profile</span></label>
<button class="btn" id="toProfile">Create my profile</button>`},

profile:()=>{const P=S.prof;return `<h2>Create your profile</h2>
<span class="lbl">Photos (up to 6)</span>
<div class="grid">${Array.from({length:6},(_,i)=>{const ph=P.photos[i];return ph?`<div class="tile">${ph.src?`<img src="${ph.src}" alt="Profile photo ${i+1}">`:avatar(ME)}<button class="x" data-rm="${i}" aria-label="Remove photo">×</button></div>`:`<label class="tile" for="pf" style="display:grid;place-items:center;cursor:pointer;font-size:28px;color:var(--co)">+</label>`}).join('')}</div>
<input type="file" id="pf" accept="image/*" multiple hidden>
<button class="btn ghost" id="samplePics">Add a sample photo</button>
<label class="lbl" for="pname">First name</label><input type="text" id="pname" value="${esc(P.name)}" placeholder="Your first name">
<label class="lbl" for="pbio">A prompt: My ideal first date is</label><textarea id="pbio" placeholder="Write something real">${esc(P.bio)}</textarea>
<label class="lbl" for="pcity">Location</label><input type="text" id="pcity" value="${esc(P.city)}">
<label class="lbl" for="pdist">Max distance: <b id="dv">${P.dist} miles</b></label><input type="range" id="pdist" min="1" max="100" value="${P.dist}" style="width:100%;accent-color:var(--co)">
<label class="lbl" for="pseek">Interested in</label><select id="pseek">${['Women','Men','Everyone'].map(o=>`<option ${o===P.seeking?'selected':''}>${o}</option>`).join('')}</select>
<span class="lbl">Age range</span><div class="row"><input type="text" inputmode="numeric" id="amin" value="${P.ageMin}" aria-label="Minimum age"><span>to</span><input type="text" inputmode="numeric" id="amax" value="${P.ageMax}" aria-label="Maximum age"></div>
<span class="lbl">Your type and interests</span>
<div class="chips">${['Gym','Coffee','Travel','Gaming','Outdoors','Music','Foodie','Books','Nightlife','Faith','Pets','Art','Tall','Ambitious','Funny'].map(c=>`<button data-chip="${c}" class="${P.likes.includes(c)?'on':''}">${c}</button>`).join('')}</div>
<p></p><button class="btn" id="finish" ${P.name.trim()&&P.photos.length?'':'disabled'}>Start matching</button>
${P.name.trim()&&P.photos.length?'':`<p style="font-size:13px;color:var(--mut);text-align:center;margin-top:6px">Add a photo and your name to continue.</p>`}`},

discover:()=>{if(S.viewTier==null||!canSee(S.viewTier))S.viewTier=S.tier;const vt=S.viewTier;const list=PEOPLE.filter(p=>p.t-1===vt&&!S.blocked.includes(p.n)&&!S.seen.includes(p.n));const p=list[0];
const bar=`<div class="tierbar">${TIERS.map((t,i)=>`<button data-vt="${i}" class="${i===vt?'on':''} ${canSee(i)?'':'lock'}">${canSee(i)?'':'<svg width="11" height="12" viewBox="0 0 11 12" style="margin-right:5px"><rect x="1" y="5" width="9" height="7" fill="currentColor"/><path d="M3 5V3.5a2.5 2.5 0 0 1 5 0V5" stroke="currentColor" fill="none" stroke-width="1.4"/></svg>'}${t}${i===S.tier?' · you':''}</button>`).join('')}</div>`;
const head=`<div class="row" style="justify-content:space-between"><h2 style="margin:0">Discover</h2><span class="badge">${PLANS[S.plan].n}</span></div>${bar}`;
if(!p)return head+`<div class="note" style="margin-top:20px"><h3>You've seen everyone in ${TIERS[vt]} near you</h3><p style="margin:0">Check back as new people join, or browse other tiers.</p></div>${S.plan==='elite'?'':`<button class="btn" id="upTiers">Browse other tiers</button><p></p>`}<button class="btn sec" id="again">See ${TIERS[vt]} again</button>`;
return head+`<p style="font-size:13px;color:var(--mut);margin:0 0 8px">Sample profiles · ${list.length} left in ${TIERS[vt]}</p>
<div class="card"><div class="pic">${avatar(p)}<button class="more" data-more="${esc(p.n)}" aria-label="Block or report ${esc(p.n)}"><svg viewBox="0 0 24 24" width="18" height="18"><circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/></svg></button><div class="ov"><h2>${esc(p.n)}, ${p.a}</h2><span>${esc(p.job)} · ${p.d} mi away</span><br><span class="badge" style="margin-top:6px">${TIERS[p.t-1]}</span></div></div>
<div class="prompt"><small>${esc(p.q)}</small><p>${esc(p.ans)}</p></div></div>
<div class="acts"><button class="no" id="pass">Pass</button><button class="yes" id="like">Like</button></div>`},

matches:()=>`<h2>Matches</h2>${S.matches.length?`<div class="list">${S.matches.map(n=>{const p=PEOPLE.find(x=>x.n===n);return `<div class="it">${avatar(p,56)}<div style="flex:1"><b>${esc(p.n)}</b><br><span style="font-size:14px;color:var(--mut)">You matched. Say hi!</span></div><button class="more" style="position:static;background:var(--co2);color:var(--ink)" data-more="${esc(p.n)}" aria-label="Block or report ${esc(p.n)}"><svg viewBox="0 0 24 24" width="18" height="18"><circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/></svg></button></div>`}).join('')}</div>`:`<p>No matches yet. Like a few people in Discover.</p>`}`,

vault:()=>`<h2>Private scan vault</h2><p style="font-size:14px;color:var(--mut)">Only you can see this. It's never shown on your profile.</p>
${S.keep!=='vault'?`<div class="note">You chose to delete scans after grading, so nothing is stored here. You can switch this on before your next scan.</div><button class="btn sec" id="vaultOn">Keep future scans in my vault</button>`:
`${S.vault.map(v=>`<h3 style="margin-top:16px">${esc(v.date)} · ${v.score.toFixed(1)}</h3><div class="vault">${POSES.slice(0,2).map(p=>`<div class="tile">${capHTML(p,v.caps[p.k])}<span>${p.n}</span></div>`).join('')}</div>`).join('')}
<div class="note">Scans: <b>${scansLeft()===Infinity?'Unlimited':scansLeft()+' left this month'}</b> on ${PLANS[S.plan].n}${scansLeft()===0?` · next free scan in ${nextFree()} days`:''}</div><button class="btn ghost" id="skip30" style="font-size:13px">Demo: skip ahead 30 days</button>
<button class="btn sec" id="rescan">New scan</button><p></p><button class="btn ghost" id="delVault" style="color:var(--bad)">Delete all vault scans</button>`}`,

me:()=>`<div class="row"><div style="width:84px;border-radius:50%;overflow:hidden;flex:none">${S.prof.photos[0]?.src?`<img src="${S.prof.photos[0].src}" style="width:84px;height:84px;object-fit:cover" alt="">`:avatar(ME,84)}</div><div><h2 style="margin:0">${esc(S.prof.name||'You')}</h2>${S.showTier&&S.tier!=null?`<span class="badge">${TIERS[S.tier]}</span>`:''}</div></div>
<span class="lbl">Privacy and scan data</span>
<label class="chk"><input type="checkbox" id="showTier2" ${S.showTier?'checked':''}><span>Show my tier badge on my profile</span></label>
<label class="chk"><input type="checkbox" id="hideScore" ${S.hideScore?'checked':''}><span>Hide my number score from me</span></label>
<span class="lbl">Membership</span><div class="note">Plan: <b>${PLANS[S.plan].n}</b> · Scans: <b>${scansLeft()===Infinity?'unlimited':scansLeft()+' left this month'}</b></div><button class="opt" id="managePlan">${S.plan==='free'?'Upgrade to Plus or Elite':'Change plan'}</button>${S.plan==='free'?'':'<button class="opt" id="cancelSub">Cancel subscription</button>'}<button class="opt" id="skip30">Demo: skip ahead 30 days</button>
<span class="lbl">Scan data</span><div class="note">Scan storage: <b>${S.keep==='vault'?'Private vault':'Deleted after grading'}</b></div>
<button class="opt" id="rescan2">Rescan my face</button>
<button class="opt" id="viewTerms">View terms I signed (${esc(S.sig||'not signed')})</button>
<button class="opt red" id="withdraw">Withdraw biometric consent and delete scan data</button>
<button class="opt red" id="delAcct">Delete my account</button>`
};

const navItems=[['discover','Discover','M12 21s-8-5-8-11a5 5 0 0 1 8-4 5 5 0 0 1 8 4c0 6-8 11-8 11z'],['matches','Matches','M4 5h16v11H8l-4 4z'],['vault','Vault','M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3'],['me','Profile','M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-5 5-7 8-7s7 2 8 7']];

function sheet(){if(!S.sheet)return '';const s=S.sheet;
 if(s.t==='menu')return `<div class="sheet" id="shbg"><div><h3>${esc(s.n)}</h3><button class="opt red" id="doBlock">Block ${esc(s.n)}</button><button class="opt red" id="doReport">Report ${esc(s.n)}</button><button class="opt" id="shx">Cancel</button></div></div>`;
 if(s.t==='report')return `<div class="sheet" id="shbg"><div><h3>Why are you reporting ${esc(s.n)}?</h3>${['Fake profile or catfish','Looks under 18','Harassment or hate','Inappropriate photos','Scam or spam','Something else'].map(r=>`<button class="opt" data-reason="${r}">${r}</button>`).join('')}<button class="opt" id="shx">Cancel</button></div></div>`;
 if(s.t==='pay'){const why={scans:`You've used your free scan for this month. Your next free scan is in ${nextFree()} days.`,tiers:`On Free you only see people in your own tier. Upgrade to browse other tiers' markets.`,manage:'Choose your plan.'}[s.r];
 return `<div class="sheet" id="shbg"><div><h2>Full Halo membership</h2><p style="color:var(--mut)">${why}</p>${['plus','elite'].map(k=>{const P=PLANS[k];return `<button class="plan opt ${s.pick===k?'on':''}" data-plan="${k}"><span class="price">${P.price}</span><b>${P.n}</b><ul>${k==='plus'?'<li>4 face scans a month</li><li>Browse the tiers one above and one below yours</li>':'<li>Unlimited face scans</li><li>Browse every tier</li><li>Compare scans over time in your vault</li>'}</ul></button>`}).join('')}
 <button class="btn" id="subscribe" ${S.plan===s.pick?'disabled':''}>${S.plan===s.pick?'Current plan':'Subscribe to '+PLANS[s.pick].n}</button><p style="font-size:13px;color:var(--mut);text-align:center;margin:8px 0">Demo only, no payment is taken. Real purchases would go through the App Store or Google Play.</p><button class="btn ghost" id="shx">Not now</button></div></div>`}
 if(s.t==='match')return `<div class="sheet" id="shbg"><div style="text-align:center"><h2 style="color:var(--co)">It's a match!</h2><p>You and ${esc(s.n)} liked each other.</p><button class="btn" id="shx">Keep swiping</button></div></div>`;
 if(s.t==='confirm')return `<div class="sheet" id="shbg"><div><h3>${esc(s.msg)}</h3><p style="color:var(--mut)">This can't be undone.</p><button class="btn" style="background:var(--bad)" id="yes">${esc(s.ok)}</button><p></p><button class="btn ghost" id="shx">Cancel</button></div></div>`;
 return ''}

function render(){
 const s=S.screen;app.innerHTML=V[s]()+sheet()+(S.toast?`<div class="toast">${esc(S.toast)}</div>`:'');
 const tabbed=['discover','matches','vault','me'].includes(s);nav.hidden=!tabbed;
 nav.innerHTML=navItems.map(([k,n,d])=>`<button data-tab="${k}" class="${S.tab===k?'on':''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="${d}"/></svg>${n}</button>`).join('');
 jump.innerHTML=SCREENS.map(([k,n])=>`<li><button data-jump="${k}" class="${k===s?'on':''}">${n}</button></li>`).join('');
 if(s==='scan'&&S.cam){const v=document.getElementById('cam');if(v&&v.srcObject!==S.cam){v.srcObject=S.cam;v.play?.().catch(()=>{})}}
 if(s==='result'&&S.hideScore){const b=app.querySelector('.ring b');if(b)b.textContent='Hidden'}
}

const DAY=864e5,now=()=>Date.now()+S.shift*DAY;
const PLANS={free:{n:'Free',price:'$0',scans:1,reach:0},plus:{n:'Plus',price:'$14.99/mo',scans:4,reach:1},elite:{n:'Elite',price:'$29.99/mo',scans:Infinity,reach:4}};
const recent=()=>S.scanLog.filter(t=>now()-t<30*DAY);
const scansLeft=()=>{const P=PLANS[S.plan];return P.scans===Infinity?Infinity:Math.max(0,P.scans-recent().length)};
const nextFree=()=>{const r=recent();return r.length?Math.ceil((Math.min(...r)+30*DAY-now())/DAY):0};
const canSee=t=>Math.abs(t-S.tier)<=PLANS[S.plan].reach;
const pay=r=>{S.sheet={t:'pay',r,pick:S.plan==='free'?'plus':S.plan==='plus'?'elite':'elite'};render()};
const tryScan=()=>{if(scansLeft()>0){S.caps={};S.pose=0;go('tips')}else pay('scans')};
function ensureScore(){if(S.score!=null)return;S.simulated=true;const r=()=>Math.random();S.score=Math.round((5.6+r()*2.6)*10)/10;
 S.sub=[['Symmetry',0],['Facial thirds balance',0],['Lower face proportion',0],['Eye spacing',0],['Nose to eye balance',0]].map(([n])=>[n,Math.min(9.8,Math.max(4,S.score+(r()-.5)*2))]);
 S.tier=S.score<5.5?0:S.score<6.5?1:S.score<7.3?2:S.score<8?3:4}
function fillDemo(){if(!S.scanLog.length)S.scanLog.push(now());if(age(S.dob)<18)S.dob='2000-05-14';S.scrolled=true;Object.keys(S.agree).forEach(k=>S.agree[k]=true);if(!S.sig)S.sig='Alex Sample';POSES.forEach(p=>{if(!S.caps[p.k])S.caps[p.k]={}});ensureScore();if(!S.prof.name)S.prof.name='Alex';if(!S.prof.photos.length)S.prof.photos.push({})}
const tierOf=v=>v<5.5?0:v<6.5?1:v<7.3?2:v<8?3:4;
function realScore(){const f=S.caps.front;if(!f?.lms)return false;
 const m=measure(f.lms,f.w,f.h),sm=S.caps.smile;if(sm?.lms)m['Symmetry']=(m['Symmetry']+measure(sm.lms,sm.w,sm.h)['Symmetry'])/2;
 const r=harmony([m]);S.score=r.score;S.sub=r.parts;S.tier=tierOf(r.score);S.simulated=false;return true}
function runRating(){S.step=0;stopCam();go('rate');const t=setInterval(()=>{S.step++;if(S.step>=5){clearInterval(t);S.score=null;if(!realScore())ensureScore();S.scanLog.push(now());if(S.keep==='vault')S.vault.unshift({date:today(),score:S.score,caps:{front:S.caps.front,smile:S.caps.smile}});S.caps={};go('result')}else render()},600)}

// ---- camera ----
let busy=false,loopOn=false,lastT=0,lastFace=null;
function stopCam(){if(S.cam){S.cam.getTracks().forEach(t=>t.stop());S.cam=null}S.camMsg='';S.hold=0}
async function camOn(){S.camErr='';S.camMsg='Starting camera…';
 try{S.cam=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:720},height:{ideal:960}},audio:false})}
 catch(e){S.camErr='Camera not available. Allow camera access in your browser settings, or upload a photo instead.';S.camMsg='';render();return}
 S.camMsg='Loading face model…';render();
 try{await loadModel()}catch(e){S.camMsg='Could not load the face model. Check your internet and try again.';render();return}
 S.camMsg='Looking for your face…';setMsg(S.camMsg);if(!loopOn){loopOn=true;requestAnimationFrame(loop)}}
const setMsg=m=>{S.camMsg=m;const el=document.getElementById('camMsg');if(el)el.textContent=m};
function loop(){if(S.screen!=='scan'||!S.cam){loopOn=false;return}requestAnimationFrame(loop);
 const v=document.getElementById('cam');if(!v||v.readyState<2||busy)return;const t=performance.now();if(t-lastT<90)return;lastT=t;busy=true;
 detectVideo(v).then(f=>{busy=false;onFaces(v,f||[])}).catch(()=>{busy=false})}
function checkPose(p,faces){if(!faces.length)return'Looking for your face…';if(faces.length>1)return'Make sure only you are in the frame';
 const q=pose(faces[0]);if(q.size<.2)return'Move a little closer';if(q.size>.8)return'Move back a little';
 if(Math.abs(q.cx-.5)>.16||Math.abs(q.cy-.5)>.2)return'Center your face in the outline';
 if(p.k==='front'||p.k==='smile'){if(Math.abs(q.yaw)>.15)return'Look straight at the camera'}
 if(p.k==='smile'&&S.caps.front?.lms){const mw=f=>Math.hypot(f[61].x-f[291].x,f[61].y-f[291].y)/Math.abs(f[454].x-f[234].x);if(mw(faces[0])<mw(S.caps.front.lms)*1.06)return'Give a natural smile'}
 if(p.k==='left'&&q.yaw<.35)return'Turn your head a bit more to your left';
 if(p.k==='right'&&q.yaw>-.35)return'Turn your head a bit more to your right';
 if(p.k==='up'){if(Math.abs(q.yaw)>.2)return'Face forward';const b=S.caps.front?.lms?pose(S.caps.front.lms).pitch:.5;if(Math.abs(q.pitch-b)<.035)return'Lift your chin a little'}
 return''}
function onFaces(v,faces){const p=POSES[S.pose];if(S.caps[p.k])return;lastFace=faces.length===1?faces[0]:null;const m=checkPose(p,faces),st=document.getElementById('stage');
 st?.classList.toggle('ok',!m);if(m){S.hold=0;setMsg(m);return}setMsg('Hold still…');S.hold=(S.hold||0)+1;if(S.hold>=5)capture(v,faces[0],true)}
function capture(v,face,auto){const w=v.videoWidth,h=v.videoHeight,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.translate(w,0);x.scale(-1,1);x.drawImage(v,0,0);
 const b=brightness(c);if(auto&&b<55){S.hold=0;setMsg('Too dark. Face a window or turn on a light.');return}
 S.caps[POSES[S.pose].k]={src:c.toDataURL('image/jpeg',.85),lms:face,w,h,bright:b,auto};S.hold=0;S.camMsg='';
 if(POSES.every(p=>S.caps[p.k]))stopCam();render()}
async function fromUpload(src){const img=new Image();img.src=src;await img.decode();
 let faces=[];try{faces=await detectImage(img)||[]}catch{toast('Could not load the face model. Check your internet.');return}
 if(faces.length!==1){toast(faces.length?'More than one face in that photo. Try another.':'No face found in that photo. Try another.');return}
 const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;c.getContext('2d').drawImage(img,0,0);
 S.caps[POSES[S.pose].k]={src,lms:faces[0],w:img.naturalWidth,h:img.naturalHeight,bright:brightness(c),auto:false};render()}
const readImg=(f,cb)=>{const r=new FileReader();r.onload=()=>cb(r.result);r.readAsDataURL(f)};

document.addEventListener('click',e=>{const el=e.target.closest('button,[data-jump]');if(!el)return;const id=el.id,d=el.dataset;
 if(d.jump==='paywall'){fillDemo();go('discover');pay('manage');return}
 if(d.jump){if(!['age','terms'].includes(d.jump))fillDemo();if(d.jump==='terms'&&age(S.dob)<18)S.dob='2000-05-14';if(['tips','scan'].includes(d.jump)){S.caps={};S.pose=0}if(d.jump==='rate'){runRating();return}go(d.jump);return}
 if(d.tab){go(d.tab);return}
 if(id==='ageGo')go('terms');
 else if(id==='termsGo')go('tips');
 else if(id==='startScan'){S.pose=0;loadModel().catch(()=>{});go('scan')}
 else if(id==='camOn')camOn();
 else if(id==='snap'){const v=document.getElementById('cam');if(lastFace&&v)capture(v,lastFace,false);else toast('No face found yet. Center your face in the outline.')}
 else if(id==='retake'){delete S.caps[POSES[S.pose].k];render();if(S.cam&&!loopOn){loopOn=true;requestAnimationFrame(loop)}}
 else if(id==='next'){if(S.pose<POSES.length-1){S.pose++;S.hold=0;render();if(S.cam&&!loopOn){loopOn=true;requestAnimationFrame(loop)}}else go('review')}
 else if(d.retake){S.pose=+d.retake;delete S.caps[POSES[S.pose].k];go('scan')}
 else if(id==='submit')runRating();
 else if(id==='toProfile')go('profile');
 else if(id==='samplePics'){if(S.prof.photos.length<6)S.prof.photos.push({});render()}
 else if(d.rm){S.prof.photos.splice(+d.rm,1);render()}
 else if(d.chip){const L=S.prof.likes,i=L.indexOf(d.chip);i<0?L.push(d.chip):L.splice(i,1);render()}
 else if(id==='finish')go('discover');
 else if(id==='pass'){S.seen.push(app.querySelector('[data-more]').dataset.more);render()}
 else if(d.vt!=null){const t=+d.vt;if(canSee(t)){S.viewTier=t;render()}else pay('tiers')}
 else if(id==='upTiers')pay('tiers');
 else if(id==='again'){S.seen=S.seen.filter(n=>PEOPLE.find(p=>p.n===n).t-1!==S.viewTier);render()}
 else if(d.plan){S.sheet.pick=d.plan;render()}
 else if(id==='subscribe'){S.plan=S.sheet.pick;S.sheet=null;toast(`You're on ${PLANS[S.plan].n} now (demo, no charge).`)}
 else if(id==='cancelSub'){S.plan='free';S.viewTier=S.tier;toast('Subscription cancelled. You are back on Free.')}
 else if(id==='skip30'){S.shift+=30;toast('Skipped ahead 30 days (demo).')}
 else if(id==='managePlan')pay('manage');
 else if(id==='like'){const n=app.querySelector('[data-more]').dataset.more;const p=PEOPLE.find(x=>x.n===n);S.seen.push(n);if(Math.random()<.6&&!S.matches.includes(p.n)){S.matches.push(p.n);S.sheet={t:'match',n:p.n}}render()}
 else if(d.more){S.sheet={t:'menu',n:d.more};render()}
 else if(id==='doBlock'){const n=S.sheet.n;S.blocked.push(n);S.matches=S.matches.filter(x=>x!==n);S.sheet=null;toast(`${n} is blocked. They won't see you or be shown to you again.`)}
 else if(id==='doReport'){S.sheet={t:'report',n:S.sheet.n};render()}
 else if(d.reason){const n=S.sheet.n;S.blocked.push(n);S.matches=S.matches.filter(x=>x!==n);S.sheet=null;toast(`Thanks. ${n} was reported and blocked. Our safety team will review it.`)}
 else if(id==='shx'){S.sheet=null;render()}
 else if(id==='vaultOn'){S.keep='vault';toast('Future scans will be kept in your private vault.')}
 else if(id==='rescan'||id==='rescan2')tryScan();
 else if(id==='delVault'){S.sheet={t:'confirm',msg:'Delete all scans in your vault?',ok:'Delete scans',act:()=>{S.vault=[];toast('All vault scans deleted.')}};render()}
 else if(id==='withdraw'){S.sheet={t:'confirm',msg:'Withdraw consent? Your scans and face data will be deleted and you will need to scan again to keep matching.',ok:'Withdraw and delete',act:()=>{S.vault=[];S.caps={};S.keep='delete';toast('Consent withdrawn. All scan data deleted.')}};render()}
 else if(id==='delAcct'){S.sheet={t:'confirm',msg:'Delete your account and all your data?',ok:'Delete account',act:()=>{location.hash='';location.reload()}};render()}
 else if(id==='yes'){const a=S.sheet.act;S.sheet=null;a()}
 else if(id==='viewTerms')go('terms');
});
document.addEventListener('click',e=>{if(e.target.id==='shbg'){S.sheet=null;render()}});
document.addEventListener('input',e=>{const t=e.target;
 if(t.id==='dob'){S.dob=t.value;render()}
 else if(t.id==='sig'){S.sig=t.value;const b=document.getElementById('termsGo');b.disabled=!allAgreed();let p=t.nextElementSibling;if(!p||!p.classList.contains('sig')){p=document.createElement('p');p.className='sig';p.style.margin='8px 0 0';t.after(p)}p.textContent=t.value}
 else if(t.id==='pname'){S.prof.name=t.value;document.getElementById('finish').disabled=!(t.value.trim()&&S.prof.photos.length)}
 else if(t.id==='pbio')S.prof.bio=t.value;
 else if(t.id==='pcity')S.prof.city=t.value;
 else if(t.id==='pdist'){S.prof.dist=+t.value;document.getElementById('dv').textContent=t.value+' miles'}
 else if(t.id==='amin')S.prof.ageMin=t.value;else if(t.id==='amax')S.prof.ageMax=t.value;
});
document.addEventListener('change',e=>{const t=e.target;
 if(t.dataset.ag){S.agree[t.dataset.ag]=t.checked;document.getElementById('termsGo').disabled=!allAgreed()}
 else if(t.name==='keep')S.keep=t.value;
 else if(t.id==='pseek')S.prof.seeking=t.value;
 else if(t.id==='showTier'||t.id==='showTier2'){S.showTier=t.checked;if(t.id==='showTier2')render()}
 else if(t.id==='hideScore')S.hideScore=t.checked;
 else if(t.id==='file'&&t.files[0])readImg(t.files[0],src=>fromUpload(src));
 else if(t.id==='pf')[...t.files].slice(0,6-S.prof.photos.length).forEach(f=>readImg(f,src=>{S.prof.photos.push({src});render()}));
});
app.addEventListener('scroll',e=>{const t=e.target;if(t.id==='terms'&&!S.scrolled&&t.scrollTop+t.clientHeight>=t.scrollHeight-8){S.scrolled=true;const top=t.scrollTop;render();document.getElementById('terms').scrollTop=top}},true);
render();
}
