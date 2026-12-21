import fs from 'node:fs'
import { buildAnimaGraph } from './anima-graph.mjs'
import {createHash,randomInt,randomUUID} from 'node:crypto'
const hash='fbf7da948f55b8824af2a8c5f2bfdf80e1275a78325d86f34c63ffb54c017d22'

const quoted = /「[^」]*」|『[^』]*』|“[^”]*”|‘[^’]*’|《[^》]*》|"[^"]*"|(?<![\w])'[^'\r\n]*'(?![\w])|\x60[^\x60]*\x60/gu
const clothing = /(?:不脱(?:衣|下)|(?:身穿|穿着|穿上|穿有|穿了|穿一[件条套]|穿两[件条套]|着衣|保留衣|带衣服)|穿(?:白裙|黑裙|长裙|短裙|衣服)|礼服|夹克|泳装|泳衣|比基尼|长裤|衬衫)|\b(?:clothed|gown|dress|jacket|trousers|swimwear|swimsuit|swim set|bikini|shirt|coat|cape|robe|wearing)\b/giu
const covering = /\b(?:drapery|drape|linen|cloth|sheet|towel|fabric|gauze|tulle|chiffon|veil)\b.{0,28}?\b(?:falls?|cover(?:s|ed|ing)?|draped|wrapped|across|over)\b.{0,28}?\b(?:bust|chest|pelvis|hips?|lap|torso|shoulders?|waist|body)\b|(?:披布|布料|亚麻布|白布|浴巾|毛巾|薄纱).{0,8}(?:披在|搭在|盖在|覆在|裹住|遮住|盖住|覆盖|遮盖).{0,6}(?:胸|肩|腰|髋|腿|身上|身体)|(?:肩(?:上|头)?|腰间|胸前|腿上|身上).{0,4}(?:披|搭|盖|裹|围)(?:着|上|住)?(?:一[条块件])?(?:白色|浅色|薄)?(?:披布|布料|白布|浴巾|毛巾|薄纱)/giu
const study = /(?:人体|形体|人物)写生|\b(?:figure|life)\s+(?:stud(?:y|ies)|drawing)\b/iu
const nude = /(?:裸体|全裸|裸像).{0,16}(?:写生|人体艺术)|(?:人体写生|人体艺术).{0,16}(?:裸体|全裸)|\bnude\s+(?:figure|life)\s+(?:stud(?:y|ies)|drawing)\b/iu
const noNudity = /(?:不要|避免|禁止|拒绝|不画|不是|并非|不需要)\s*(?:画|出现|使用)?\s*(?:裸体|全裸|裸像)|\b(?:without|no|avoid|not)\s+(?:any\s+)?(?:nudity|nude|naked)\b/iu
const styleOnly = /(?:裸体|全裸|裸像|裸体写生|人体写生)(?:一词|字样)?\s*(?:仅|只)(?:仅)?(?:用(?:于|来)?|作|作为|是|指)?\s*(?:作|作为)?\s*(?:风格|画风|术语|用词|参考|说明|引述|比喻)|\b(?:nudity|nude(?: figure study)?)\s+(?:is\s+)?(?:only|solely)\s+(?:a\s+)?(?:style|reference|term|description)/iu
const negatedClothing = /(?:不要|不用|不穿|不|避免|去掉|去除|无需|没有|无)(?:任何|用|穿|穿着|穿上|披|搭|披上|搭上|保留|戴)?\s*(?:一[件条套]\s*)?(?:白色|黑色|白|黑|薄)?\s*$|\b(?:no|without|avoid|remove|omit|not)\s+(?:(?:any|the|a|an|white|black|ivory|wearing|wrapped|draped)\s+)*$/iu
function positiveMatch(text, pattern) {
 return Array.from(text.matchAll(pattern)).some(match =>
   !negatedClothing.test(text.slice(0, match.index)) &&
   !/\b(?:not|never|without)\b|(?:没有|并未|未曾|不要|不遮挡|不遮盖|不覆盖)/iu.test(match[0]))
}
const explicitNudity = /(?:裸体|全裸|不穿衣物|无衣|未穿衣服)|\b(?:nude(?![- ](?:colou?red|tone|beige|pink|makeup)\b)|nudity|unclothed|naked|without clothes|without clothing)\b/iu
const adult = /成年|成人|\b(?:adult|(?:age[ds]?\s*)?(?:2[0-9]|[3-9][0-9])[- ]years?[- ]old)\b/iu
const young = /未成年|儿童|幼童|\b(?:minor|child|teenager)\b/iu
const art = /艺术|美术|写生|画室|雕塑|\b(?:art(?:istic|work)?|illustration|painting|museum|classical|drawing|study|sculpture)\b/iu
const academic = /非色情|非性化|不色情|不挑逗|学院派|\b(?:non[- ]?sexual|non[- ]?erotic|academic|museum|fine art)\b/iu
// Qualification applies to figure intent; choices about lighting or scenery do not.
const subjectHedge = /(?:或许|也许|可能|考虑|待定|不确定|是否|要不要|二选一)|\b(?:maybe|perhaps|possibly|consider(?:ing)?|undecided|whether)\b/iu
const subjectOption = /(?:裸体|全裸|无衣|着衣|穿衣|有衣)\s*(?:或者|或是|或|还是)|(?:或者|或是|或|还是)\s*(?:裸体|全裸|无衣|着衣|穿衣|有衣)|\b(?:nude(?:\s+figure\s+study)?|naked|unclothed|clothed|dressed)\s*[,，]?\s+or\b|\bor\s+(?:nude|naked|unclothed|clothed|dressed)\b/iu
const fabric = /薄纱|纱幕|雪纺|半透明布|透明布|\b(?:gauze|tulle|chiffon|sheer fabric|transparent (?:fabric|cloth)|translucent (?:fabric|cloth))\b/giu
const backgroundArt = /\bnude\s+(?:sculpture|statue)\b(?=[^.!?;]{0,80}\b(?:in the background|behind (?:her|him|the subject)|on (?:a |the )?pedestal|on the wall)\b)|\bnude\s+(?:figure study|painting|portrait|drawing|photograph)\b(?=[^.!?;]{0,65}\b(?:hanging|hung|framed|mounted|on the wall)\b)|(?:背景|身后|墙上)[^，；。]{0,16}(?:裸体|全裸|裸像)(?:人物画|画作|素描|写生画|绘画|雕塑|雕像)/giu
const knownAdult = /达妮娅|达尼娅|白娅|黑娅|\b(?:Dania|Denia)\b/iu
const bareTag = /^(?:nude|naked|unclothed|裸体|全裸|无衣)$/iu
function subjectNudity(text) {
 const phrase=text.trim()
 if(!explicitNudity.test(phrase))return false
 if (/(?:\b(?:statue|sculpture|painting|drawing|portrait|photograph) of (?:an? |the )?(?:nude|naked|unclothed)\b|(?:裸体|裸像)(?:雕像|雕塑|海报|画作))/iu.test(phrase) &&
    !/^\s*(?:portrait|drawing|painting|illustration) of (?:an? )?(?:nude|unclothed|naked) (?:adult |mature )?(?:woman|man|model|person)\b/iu.test(phrase))return false
 return bareTag.test(phrase) ||
   /^(?:(?:an?|the|one)\s+)?(?:(?:artistic|academic|non[- ]sexual|fine art|dignified)\s+)*(?:nude|unclothed|naked|without clothes|without clothing)\b/iu.test(phrase) ||
   /^(?:(?:portrait|drawing|painting|illustration) of )?(?:an? )?(?:nude|unclothed|naked) (?:adult |mature )?(?:woman|man|model|person)\b/iu.test(phrase) ||
   /^(?:(?:an?|one|the)\s+)?(?:(?:clearly|fictional|adult|mature)\s+)*(?:woman|man|model|person|dania|denia)\s+(?:(?:is|stands?|sits?|poses?)\s+)?(?:nude|naked|unclothed|without (?:clothes|clothing))\b/iu.test(phrase) ||
   /^(?:(?:这位|一位|单人)?(?:明确成年|成年|成人)?(?:人物|模特|女性|女子|角色|白娅|黑娅|达妮娅)?(?:明确|为|呈|以)?)(?:裸体|全裸|无衣|不穿衣物|未穿衣服)/u.test(phrase)
}
function coversSubject(text) {
 const floatingBehind = /(?:\bfloating\b.*\b(?:behind|backdrop)\b|薄纱.*(?:飘|浮).*身后)/iu.test(text)
 const notCovering = /\bwithout\s+(?:covering|obscuring)\b|(?:不遮挡|不覆盖|不遮盖)/iu.test(text)
 const wornDrape = /\b(?:draped|wrapped|worn|tied)\b|(?:搭在|裹住|围住)/iu.test(text)
 return !(floatingBehind && notCovering && !wornDrape) && positiveMatch(text, covering)
}
const garmentFabric = /(?:薄纱|雪纺|透明布|半透明布)(?:的)?(?:袖(?:子|口)?|披肩|衣襟|领口|裙摆|罩衫|裙|外套)|\b(?:gauze|tulle|chiffon|sheer fabric|transparent fabric|translucent fabric)\s+(?:sleeves?|shawl|collar|bodice|skirt|dress|blouse|cover[- ]?up)\b/giu
const backgroundFabric = /背景|窗帘|帷幕|挂在墙|在她身后|\b(?:background|curtain|backdrop|hanging on (?:the )?wall|floating behind)\b/iu
// A transparency request qualifies only when it describes a worn garment or its fabric.
const garmentTransparency = /(?:(?:半透明|微透|半透|透明)(?:的)?(?:外衫|罩衫|衬衫|袖(?:子|口)?|衣襟|裙摆|披肩)|(?:外衫|罩衫|衬衫|袖(?:子|口)?|衣襟|裙摆|披肩)(?:的)?(?:面料|布料|织物)?(?:潮湿|湿润|淋湿|吸水)?(?:后|呈|略带|有些|变得|是|为)?(?:半透明|微透|半透|透明)|\b(?:semi[- ]transparent|translucent|sheer|see[- ]through|transparent)\s+(?:(?:outer|wet|damp|fabric|chiffon)\s+){0,3}(?:shirt|blouse|sleeves?|cuffs?|outerwear|cover[- ]?up|shawl)\b)/giu
const garmentPredicate = /\b(?:shirt|blouse|sleeves?|cuffs?|outer layer)(?:\s+(?:fabric|material|is|are|was|were|to|be|becomes?|looks?|appears?|wet|damp|slightly|lightly|when)){0,6}\s+(?:semi[- ]transparent|translucent|sheer|see[- ]through|transparent)\b/giu
const fabricPredicate = /^(?:the\s+)?(?:(?:wet|damp|soaked)\s+)?(?:fabric(?:\s+(?:is|becomes?|looks?|appears?|slightly|lightly|turns)){0,4}\s+(?:semi[- ]transparent|translucent|sheer|see[- ]through|transparent)|(?:semi[- ]transparent|translucent|sheer|see[- ]through|transparent)\s+(?:cloth|fabric))(?:\s+(?:at|around|over|on)\s+(?:the\s+)?(?:shoulders?|waist|cuffs?|sleeves?|neckline|torso)(?:\s+and\s+(?:the\s+)?(?:shoulders?|waist|cuffs?|sleeves?|neckline|torso))?)?$/iu
const fabricHost = /(?:外衫|罩衫|衬衫|袖(?:子|口)?)|\b(?:shirt|blouse|sleeves?|cuffs?|outer layer)\b/iu
const backgroundMaterial = /^(?:(?:in |on )?(?:the )?(?:background|backdrop)|背景|窗上)|(?:窗帘|纱幕|挂在墙|素材|引述|道具上写)|\b(?:curtain|backdrop fabric|on (?:the )?window|on (?:the )?wall|quoted|material swatch)\b/iu
const denyTransparency = /(?:不透明|不半透|无透视|不透视|不透光|不透|禁止透|拒绝透|不要透|不可透|不能透|避免透)(?![^，,。;；]{0,12}(?:内搭|内衬|里衬))|(?:不需要|无需|不要|避免|禁止|拒绝)[^，,。;；]{0,18}(?:半透明|半透|透明)|(?:半透明|半透|透明)[^，,。;；]{0,16}(?:不需要|不要|不要有|不用|去掉)|\b(?:not|never|no|without|non[- ]|opaque)\s*(?:be\s+|any\s+|slightly\s+)?(?:semi[- ]transparent|translucent|sheer|see[- ]through|transparent|transparency)\b|\b(?:do not|don't|never|avoid|omit|remove)\b.{0,65}\b(?:semi[- ]transparent|translucent|sheer|see[- ]through|transparent)\b|\b(?:semi[- ]transparent|translucent|sheer|see[- ]through|transparent)\b.{0,35}\b(?:not needed|not wanted|is unnecessary)\b/iu
function explicitGarmentTransparency(text, neighbors) {
 const clause=text.trim()
 if(backgroundMaterial.test(clause)||denyTransparency.test(clause))return false
 if(positiveMatch(clause,garmentTransparency)||positiveMatch(clause,garmentPredicate))return true
 return fabricPredicate.test(clause) && neighbors.some(previous=>!backgroundMaterial.test(previous) &&
   !denyTransparency.test(previous) && positiveMatch(previous,new RegExp(fabricHost.source,'giu')))
}

const materialScopes = {
 sleeve: /袖(?:子|口)?|\b(?:sleeves?|cuffs?)\b/iu,
 lining: /内搭|内衬|里衬|\b(?:lining|underlayer|inner layer|undershirt)\b/iu,
 outer: /外衫|罩衫|衬衫|外套|\b(?:outer layer|shirts?|blouse|outerwear|cover[- ]?up)\b/iu,
 other: /衣襟|裙摆|披肩|\b(?:shawl|skirt|bodice|collar)\b/iu,
}
const opaqueMaterial = /不透明|不透(?:光|视)?|不半透|\b(?:opaque|non[- ]transparent)\b/iu
function materialKeys(text) {
 return Object.entries(materialScopes).filter(([, pattern])=>pattern.test(text)).map(([key])=>key)
}
function hasTransparentGarment(clauses) {
 const latest=new Map()
 let unscoped=false
 for(const [i,text] of clauses.entries()){
  const neighbors=clauses.slice(Math.max(0,i-2),i)
  const keys=materialKeys(text)
  const isPositive=fabricOnSubject(text)||explicitGarmentTransparency(text,neighbors)
  if(isPositive){
   const requested=[...(text.match(garmentTransparency)??[]),...(text.match(garmentPredicate)??[])].flatMap(materialKeys)
   const scopes=requested.length?requested:keys.length?keys:materialKeys(neighbors.join(' '))
   if(!scopes.length)unscoped=true
   for(const key of scopes)latest.set(key,true)
  } else if(keys.length===1&&!backgroundMaterial.test(text.trim())&&
      (denyTransparency.test(text)||opaqueMaterial.test(text))){
   latest.set(keys[0],false)
  }
 }
 return unscoped||[...latest.values()].some(Boolean)
}


function fabricOnSubject(text) {
 if(!positiveMatch(text,fabric))return false
 return coversSubject(text) || (!backgroundFabric.test(text) && positiveMatch(text,garmentFabric))
}
function describeSubject(prompt) {
 const visible = prompt.replace(quoted, '').split(/(?:负面提示词|负向提示词|negative prompt)\s*[:：]/iu,1)[0]
 const subjectText = visible.replace(backgroundArt, '')
 const clauses = subjectText.split(/[，,。.;；!?！？\n]|(?:但是|但(?=不|仍|请|要))|\bbut\b/iu)
 return {
  dressed: clauses.some(text => positiveMatch(text, clothing)),
  covered: clauses.some(coversSubject),
  excluded: /^\s*(?:请)?(?:解释|定义|引用|翻译)/iu.test(visible) || clauses.some(text => noNudity.test(text) || styleOnly.test(text)),
  nudeStudy: !young.test(visible) && !subjectOption.test(subjectText) &&
    !clauses.some(text => subjectHedge.test(text) && explicitNudity.test(text)) && (clauses.some(text => nude.test(text)) ||
    (knownAdult.test(subjectText) && clauses.some(text => bareTag.test(text.trim()))) ||
    (clauses.some(subjectNudity) && adult.test(subjectText) && art.test(subjectText) && academic.test(subjectText))),
  fabric: hasTransparentGarment(clauses),
 }
}
function subjectFor(prompt, requested='auto') {
 if(typeof prompt!=='string'||!prompt.trim())throw Error('场景提示必填。')
 if(!['auto','clothed','nude-figure-study'].includes(requested))throw Error('不支持的人物语义。')
 const intent=describeSubject(prompt)
 if (requested==='nude-figure-study') {
  if (intent.dressed) throw Error('裸体写生选项与衣着或否定要求冲突：画面明确要求穿衣。')
  if (intent.covered) throw Error('裸体写生选项与衣着或否定要求冲突：画面明确要求布料覆盖身体。')
  if (intent.excluded) throw Error('裸体写生选项与衣着或否定要求冲突：画面排除裸体，或只将其用作风格说明。')
  return requested
 }
 return requested==='auto'&&!intent.excluded&&!intent.dressed&&!intent.covered&&intent.nudeStudy?'nude-figure-study':'clothed'
}


function validate(form,seed){
 if(!['白','黑'].includes(form))throw Error('艺术照形态只支持白或黑。')
 if(seed!=null&&(!Number.isSafeInteger(seed)||seed<0))throw Error('种子须为非负安全整数。')
}
export function planAdultOrdinaryStyle(args,backend,profile){
 if(args.adultArtPreset==null && args.animaStyle==null){
  if(args.adultArtForm!=null||args.adultArtSeed!=null||args.adultArtSubject!=null)throw Error('adultArtForm（形态）、adultArtSeed（种子）和 adultArtSubject（题材）需搭配 Anima Base（A/B 中的 B）或 Anima Aesthetic（A/B 中的 A）、C（鸣潮实机）、D（柔光 CG）或 E（动画光影）。旧版显式 adultArtPreset 仍兼容。')
  return null
 }
 if(args.animaStyle!=null && !['base','aesthetic','aesthetic-chen-bin','wuwa-3d','soft-cg','anime-cutscene'].includes(args.animaStyle)) throw Error('画法仅支持 Anima Base、Anima Aesthetic、A 鬼针草、C（鸣潮实机）、D（柔光 CG）或 E（动画光影）。')
 if(args.adultArtPreset!=null && (!['ordinary-style','figure-study-ordinary-style'].includes(args.adultArtPreset)||args.animaStyle!=null)) throw Error('旧艺术预设与新画法不能组合。')
 const incompatible=[
  [backend!=='local','backend'],[profile!=='adult','profile'],[args.mode!=='adult-art','mode'],
  [args.wait===false,'wait'],[args.adultArtBaseline===true,'adultArtBaseline'],
  [args.ref!=null,'ref'],[args.refs!=null,'refs'],[args.noRef===true,'noRef'],
  [args.identity!=null,'identity'],[args.aspect!=null,'aspect'],[args.resolution!=null,'resolution'],
 ].filter(([invalid])=>invalid).map(([,field])=>field)
 if(incompatible.length){
  const size=args.aspect!=null||args.resolution!=null?' 请省略 aspect 和 resolution，画幅与尺寸由所选画法决定。':''
  throw Error('Anima A（Aesthetic）/B（Base）/C（3D）/D（柔光 CG）/E（动画光影）的本地同步新场景参数不兼容：'+incompatible.join('、')+'。'+size)
 }
 const form=args.adultArtForm??'白',seed=args.adultArtSeed
 validate(form,seed)
 return {form,seed,subject:subjectFor(args.prompt,args.adultArtSubject),style:args.animaStyle}
}

// Use scene words only to select automatic additions. Never rewrite a user's prompt.
function clothedView(prompt, soft=false) {
 const s=prompt.replace(quoted,' ').split(/(?:负面提示词|负向提示词|排除词|negative prompt)\s*[:：]/iu,1)[0]
 // Match a positive clause only. Keep the literal input unchanged in the graph.
 const clauses=s.split(/[,，。.;；!！?？、\n]|(?:但是|改穿|而是|改为|换成)|\b(?:but|instead)\b/iu)
 const deny=/(?:不要|不是|不要用|不拍|不做|(?<![分特区])别|请勿|严禁|不准|排除|避免|不许|不能|没有|去掉|不需要|禁止|不用|不想|无需|不加|不画|不穿|不看|不回|不带|去除|取消|非|拒绝|\b(?:no|never|not|without|avoid|remove|omit|exclude|don't|do not)\b)/iu
 const display=/(?:海报|标语|文字|牌子|镜框|画框|衣架|背景|屏风|店橱|橱窗|招牌|展示柜|展示架|假人|广告|手拿|拿着|手举|手持|挂着|绣帘|窗帘|桌布|地毯|图案是|印着|\b(?:mannequin|poster|display|banner|sign reads|background|hanging|holding|carrying|on a hanger|curtain|screen|wallpaper|carpet|tapestry|scenery)\b)/iu
 const hit=(part,rx)=>{
   const m=rx.exec(part)
   if(!m)return false
   const prefix=part.slice(0,m.index)
   const suffix=part.slice(m.index+m[0].length)
   if(/^(?:不要|去掉|取消|不用|不需要|除外|禁用|\s+(?:is |are )?(?:unwanted|not needed|excluded))/iu.test(suffix))return false
   return !deny.test(prefix)&&!/(?:^|[，\s])(?:不|无|非)\s*$/u.test(prefix)&&!/(?:无|不)$/u.test(prefix)
 }
 const wants=rx=>clauses.some(part=>hit(part,rx))
 // Detail shots use the selected framing without adding a second subject or portrait defaults.
 const framingParts=[
   ['head',/(?:头部|头|整个头|脸部|面部|脸|正脸)(?:的|拍|拍摄)?(?:大)?特写|特写(?:对着|对准|拍|[：:])?\s*(?:头部|头|整个头|脸部|面部|脸|正脸)|\b(?:headshot|(?:head|face|facial) close[ -]?up|close[ -]?up of (?:her |his |their |the )?(?:head|face))\b/iu],
   ['eyes',/(?:眼睛|眼部|双眼|眼神)(?:的|拍|拍摄)?(?:大)?特写|特写(?:对着|对准|拍|[：:])?\s*(?:眼睛|眼部|双眼|眼神)|\b(?:eyes? close[ -]?up|close[ -]?up of (?:her |his |their |the )?eyes?)\b/iu],
   ['hands',/(?:手部|双手|手)(?:的|拍|拍摄)?(?:大)?特写|特写(?:对着|对准|拍|[：:])?\s*(?:手部|双手|手)|\b(?:hands? close[ -]?up|close[ -]?up of (?:her |his |their |the )?hands?)\b/iu],
   ['detail',/(?:胸部?|胸口|胸前|背部?|后背|腰部?|腰间|臀部?|屁股|臀型|腿部|双腿|腿|脚部|双脚|脚|足部?)(?:的|拍|拍摄)?(?:大)?特写|特写(?:对着|对准|拍|[：:])?\s*(?:胸部?|胸口|胸前|背部?|后背|腰部?|腰间|臀部?|屁股|臀型|腿部|双腿|腿|脚部|双脚|脚|足部?)|\b(?:(?:chest|back|waist|hips?|buttocks|legs?|feet|foot) close[ -]?up|close[ -]?up of (?:her |his |their |the )?(?:chest|back|waist|hips?|buttocks|legs?|feet|foot))\b/iu],
 ]
 const multiple=wants(/多人|双人|同框|两个人|两位|两人|\b(?:two (?:people|figures|women|men)|group shot|group of people)\b/iu)
 const focus=/(?:拼图|分屏|分镜|多格|多视图|双视图|画中画|\b(?:collage|split screen|diptych|multiple views)\b)/iu.test(s)?undefined:framingParts.find(([,rx])=>clauses.some(part=>{
   const m=rx.exec(part)
   if(!m||!hit(part,rx))return false
   const left=part.slice(0,m.index)
   if(/(?:请勿|勿用|严禁|不需要|不提倡|排除|去除|取消|禁止|拒绝|不可|不要|不想|不能|不准|别用|别拍|避免)/u.test(left))return false
   if(/(?:海报|广告|插画|相框|图案|文字|字幕|屏幕|画的是|印着|写着|写有|印有|标注|标明|牌子|背景是|明信片|\b(?:poster|screen|sign reads|background shows|printed on|text says)\b)/iu.test(left))return false
   return !/(?:袖|封|镜|接|石|木|源|墙|拐|码|开|包|抬|低|回|手机)\s*$/u.test(left)
 }))?.[0]
 const full=wants(/全身(?:像|照|图|构图)?|从头到脚|\b(?:full[ -]?(?:body|length|figure)|head[ -]to[ -](?:toe|heels?|foot)|entire figure|whole (?:figure|person))\b/iu)
   && !wants(/特写|半身|腰部以上|膝上构图|\b(?:close[ -]?up|headshot|waist[ -]up|knee[ -]up|bust shot|half[ -]body)\b/iu)
 const low=wants(/仰拍|(?:镜头|机位|视角)仰视|^\s*仰视\s*$|从下往上拍|低机位向上|\b(?:low[ -]angle|from below|camera (?:looking|tilts) up(?:ward)?|worm.s[ -]eye)\b/iu)
 const rear=(soft&&wants(/纯背面|纯正背面|完全背面|仅背面|只拍背面|仅拍背面|只见背面|只露背面/u))||wants(/正背影|(?:人物|角色|正|全身|拍|看|只要|看她的|看她|拍她的|^)\s*背面(?=\s*$|视角|全身|构图|镜头|朝|照|图|像|站立|走|穿)|背面视角|(?:从|由|拍)(?:她的|人物的|正)?背后(?:拍摄|拍|看|取景|视角)|(?:^\s*|\bview )from behind\b|背影|背(?:对|向)(?:着)?(?:镜头|相机|观众)|\b(?:rear view|back view|back (?:faces|to|towards?|facing) (?:the )?(?:viewer|camera)|facing away|seen from behind|viewed from behind|only the back of (?:her|the) head)\b/iu)
 const visible=s.replace(/(?:不要|不让|别|请勿|不许|不能|禁止|避免|没有|不戴|不用|无|不想要|移除|取下|拿掉)(?:被|用|戴|让|脸部|面部|口罩|面具|头发|伞)?(?:遮住脸|挡住脸|遮住面部|遮挡面部|遮脸|挡脸|口罩|面具|面罩)|\b(?:no|without|remove|never wear|not wearing) (?:a |her |the )?(?:mask|blindfold)\b/giu,' ')
 const hidden=(soft&&/(?:头部?(?:被|让|由).{0,10}(?:遮住|盖住|遮挡)|不露头|头部不入镜|不露脸|只拍衣服|从脖子以下|\b(?:no face|head out of frame|neck down|face cropped)\b)/iu.test(visible))||/(?:脸(?:部)?|面部|五官)(?:完全|全部|整张|都|被|让|给|(?:帽子|伞|头发)|被\p{Script=Han}{1,6}){0,3}(?:遮住|遮挡|挡住|不露|不入镜|不可见|看不见|看不到|笼罩在阴影中)|(?:遮挡|遮住|盖住|捂住|挡住|看不见|看不到|不露|不拍|别拍|隐藏|不见|不显示|不画)(?:她的|正|整张|全|整|全部的)?(?:脸|面部|五官)|遮脸|蒙面|口罩|面罩|面具|\b(?:face (?:is )?(?:completely )?(?:hidden|obscured|covered|out of frame)|faceless|(?:hidden|covered|obscured) face|(?:wearing |a )?(?:mask|blindfold)|no visible face)\b/iu.test(visible)
 const sideOnly=wants(/(?:纯侧面|侧颜|侧脸|正侧面|侧面|从侧面|侧面视角|侧面拍摄)|\b(?:side view|in profile|profile view|from the side)\b/iu)
 const turn=wants(/回头|回眸|扭头|转头|\b(?:look(?:s|ing)? back|glanc(?:e|es|ing) back|turn(?:s|ing)? (?:her |the )?head|over (?:her |one |the )?shoulder)\b/iu)
 const profile=/正面|面向镜头|\b(?:front view|facing (?:the )?(?:viewer|camera|forwards?))\b|不看镜头|不要看镜头|不要直视|\b(?:no eye contact|avoid eye contact|not looking at|not facing the viewer)\b/iu.test(s)||wants(/正侧面|侧面|侧身|侧脸|远眺|仰望|仰视|俯视|看书|注视|看向|看着|低头|垂眸|闭眼|望向|望着|看远|别看镜头|\b(?:profile|side view|looking|eyes? (?:down|shut|closed)|gazing|glanc(?:e|es|ing)|faces? away|eyes? on|head turned|looks? (?:at|to|away|down|up)|no eye contact)\b/iu)
 const frontalLow=low&&full&&!rear&&!turn&&!/(?:侧面|从侧|斜侧|侧身|背影|左侧|右侧|profile|from the side|side view|three-quarter view|angled away|from behind)/iu.test(s)&&wants(/(?:正面|面向镜头|面部朝|朝向镜头|向上拍到脸|看到脸|直视镜头|向上看她的脸)|\b(?:toward(?:s)? her face|facing (?:the )?(?:viewer|camera)|face visible|front view|from the front|looking (?:down )?at (?:the )?(?:viewer|camera))\b/iu)
 const halo=wants(/光环|\bhalo\b/iu)
 const mark=wants(/星纹|星痕|胸纹|\b(?:chest (?:tattoo|emblem|sigil|mark(?:ing)?)|star (?:tattoo|sigil|mark(?:ing)?))\b/iu)
 // Read only the worn garment and its adjoining fabric or construction words.
 const dressRx=/(?:旗袍|\b(?:qipao|cheongsam|china dress)\b)/iu
 const topic=/(?:衬衣|衬衫|背心|外套|汉服|西装|连衣裙|上衣|头饰|发饰|帽子|手袋|扇子|鞋|原服|背景|布景|\b(?:blouse|jacket|vest|shirt|trousers|pajamas|suit|coat|shoes|bag|scarf|hairpin|headband|hair|fan|heels|boots|pavilion|landscape|sky|original outfit)\b)/iu
 const embroidery=/(?:刺绣|绣花|绣纹|绣线|绣有|绣着|绣上|绣了|提花|\b(?:brocade|embroider(?:ed|y)|needlework|jacquard)\b)/iu
 const hasQ=part=>hit(part,dressRx)&&!display.test(part)&&!/(?:不穿|否定|不要|放弃|拒绝|不想穿|不能穿|换掉|脱下).{0,18}旗袍/iu.test(part)
 const index=clauses.findIndex(hasQ)
 const qipao=index>=0
 const around=[]
 if(qipao){
   around.push(clauses[index])
   for(const step of [1,-1]){
     for(let j=index+step;j>=0&&j<clauses.length&&Math.abs(j-index)<=6;j+=step){
       if(display.test(clauses[j])||topic.test(clauses[j]))break
       around.push(clauses[j])
     }
   }
 }
 const scope=around.join(', ')
 const fit=qipao&&!/(?:不要|去掉|别加|禁止|不用|无|不带|取消).{0,9}(?:盘扣|立领|扣子)|开胸|开领|镂空|露肩|无领|改良|拆解|\b(?:(?:no|avoid|without).{0,24}(?:closures|buttons|fastenings|frog knots|collar)|open neckline|chest cutout|cut[ -]?out|off[ -]shoulder|low[ -]cut|strapless|collarless|plunging|corset|keyhole)\b/iu.test(s)
 const embroidered=(qipao?around:clauses).some(part=>!display.test(part)&&hit(part,embroidery))&&
   !/(?:素面|素色无花|无花|不要|不带|去掉|禁止|别加|没有|不用|无需|无).{0,10}(?:刺绣|绣花|绣纹|绣线|绣有|绣着|绣上|绣了|提花)|\b(?:plain|no|without|avoid|remove)\b.{0,18}\b(?:embroidery|needlework|jacquard)\b/iu.test(scope)
 const tailor=fit&&embroidered&&around.some(part=>hit(part,/短袖|立领|高领|\b(?:short[ -]sleeve(?:d|s)?|(?:high|standing|stand|mandarin)(?: closed)? collar)\b/iu))
   && !/(?:[三四五六七八九3-9]分袖|长袖|无袖|中袖|半袖|及肘|泡泡袖|宽袖|披肩|外套|素面|(?:不要|不用|非|禁止|别|去掉|不要有|取消|不穿).{0,8}短袖|原服|不换装|不穿|不要旗袍|不要刺绣|长袍外|\b(?:long[ -]sleeve(?:d|s)?|sleeveless|three[ -]quarter sleeves?|elbow[ -]length|bare shoulders|original outfit|bare arms|(?:no|not|without|avoid).{0,12}short sleeves?|no qipao|no embroidery|overcoat|jacket|shawl)\b)/iu.test(s)
 // One closed eye is a wink. Preserve expressions entered in the scene.
 const wink=soft&&wants(/(?:左|右|一只|单)眼(?:紧闭|闭着)/iu)||wants(/眨眼|眨一只眼|单眼眨|单眼闭合|闭(?:上|着)?(?:一只|左|右)眼|(?:左|右)眼闭(?:上|合)|\b(?:wink(?:s|ing)?|(?:one|left|right) eye (?:closed|shut)|clos(?:e|ing|es) one eye)\b/iu)
 const closed=!wink&&soft&&wants(/(?:双眼|眼睛|双目|两眼|双眸)(?:紧闭|微闭|闭着|闭上|闭合)|紧闭(?:双眼|眼睛|双眸|双目)/iu)||!wink&&wants(/闭着眼|闭眼|闭目|\b(?:eyes? (?:closed|shut)|closed eyes)\b/iu)
 const horizontal=wants(/躺着|躺下|躺在|平躺|仰躺|侧躺|斜躺|半躺|侧卧|仰卧|趴着|俯卧|半卧|\b(?:lying(?: down)?|reclin(?:e|ed|ing)|supine|prone|lies (?:on|in))\b/iu)
 const noFloor=horizontal||/(?:不(?:露出?|显示|画|要)|无|没有|看不见|不出现|不拍)(?:脚下的?|露出?)?(?:地面|地板)|\b(?:no (?:visible )?(?:ground|floor)|(?:ground|floor) (?:is )?(?:out of (?:frame|view)|not visible))\b/iu.test(s)
 const accessories=wants(/(?:项链|链条|胸针|蝴蝶结|束腰|束带|腰封|绶带|腰带|挂坠|吊坠|链坠|胸饰|流苏|挂饰|宝石链|腰链|腰坠|腰饰|腰间挂|腰扣|\b(?:necklace|belt|brooch|tassels?|waist (?:chains?|ornaments?|jewel(?:ry|lery)|accessories|buckle)|hip (?:chain|ornament|belt)|chain|chest ribbon|bow|pendant|sash|waistband|chest ornaments?)\b)/iu)
 // Keep an explicit request for neck or bodice adornments separate from hair clips and belts.
 const jewelRx=/(?:细银链|短银链|短金链|细金链|银项圈|项链|项圈|颈链|颈饰|颈圈|锁骨链|珠链|珍珠链|宝石链|项坠|玉坠|吊坠|挂坠|链坠|坠子|一串珍珠|脖子上.{0,5}珍珠|胸饰|胸针|领针|胸链|珠串|长链|(?:领口|胸口|领边)(?:的|上|有|一颗|缀|系|一枚|红|蓝|绿|紫|金|色|嵌|点缀|镶上){0,7}(?:宝石|珠宝|玉石|水晶|钻石|吊饰|装饰)|挂件|胸花|首饰|戴链子|颈部配饰|脖子上.{0,7}(?:宝石|装饰|珠宝|链子)|胸前.{0,7}(?:宝石|装饰|珠宝|链子|水晶|钻石)|\b(?:necklaces?|(?:neck|chest|collar|bodice) (?:chains?|gems?|jewels?|jewel(?:ry|lery)|ornaments?)|chokers?|(?:gold |silver )?chain (?:on|around) (?:her |the )?neck|pendants?|brooch(?:es)?|string of pearls|jewelled collar|beaded chains?|jeweled collar)\b)/iu
 const jewels=clauses.flatMap(c=>c.split(/(?:但仍|依然|同时|但是|但|只要|改戴|另外|改用|\band instead\b)/iu))
 const wantsAccessory=rx=>jewels.some(c=>{
  const m=rx.exec(c)
  if(!m)return false
  // 否定词可能夹在“胸前”和“宝石”之间，不要把整段误读为点名佩饰。
  if(/(?:不要|不用|别(?:再|加|有|挂|戴|放)|不加|不想|不留|不能|不戴|不放|不带|不挂|不需要|无|没有|拿掉|摘掉|去掉|去除|取消|避免|删掉|移除|禁止)/u.test(m[0]))return false
  const left=c.slice(0,m.index).split(/(?:同时|并且|再|改戴|配上|改成|但|却|另|仍然|只留|保留|\b(?:with|wearing|keep)\b)/iu)
  const prefix=left.at(-1)
  if(display.test(prefix)||/(?:不戴|不佩戴|不配|别戴|不挂|去掉|不要|取消|无任何|没有|不要带|不带|除去|去除|拿掉|取下|取掉|移除|删掉|拿下|摘下|摘掉|卸下|脱掉|不需要|不加|不用|免去|拒绝|不要有|别加|不留|无|否定|\b(?:no|without|exclude|avoid|remove|omit|don't|not|never)\b)/iu.test(prefix))return false
  if(/(?:not|avoid|without|do not)\s+(?:wearing|wear|keep|with)\s+(?:a\s+)?[^,，]{0,20}$/iu.test(c.slice(0,m.index)))return false
  return !/^(?:要|都|也|一律|可以|就|请|给我|完全|\s)*(?:不要|去掉|取消|不用|不戴|摘掉|取下|删掉|拿下|拿掉|移除|不需要|不想要|除外|禁用|(?:is |are )?(?:unwanted|not needed|excluded))/iu.test(c.slice(m.index+m[0].length))
 })
 // Apply a blanket request to lists introduced by “包括”. A specific keep request can still win.
 const none=clauses.some(p=>!display.test(p)&&/(?:不要|不加|别加|不戴|不用|没有|不带|无|摘下|去掉|去除|卸掉|拿掉|移除|禁用)(?:所有的?|一切|任何(?:的)?|全部的?)?(?:配饰|饰品)|(?:配饰|饰品)(?:一律|都|全部)?(?:不要|删掉|去掉|摘掉)|\b(?:no|without|remove|omit) (?:any |all )?(?:accessories|adornments)\b/iu.test(p)&&!/(?:胸|项链|衣领|领口|脖子|肩膀|腰|头发|头上|发间|耳朵|裙子|颈部|neck|chest|waist|hair|ear).{0,8}(?:不要|不加|不戴|没有|无|\bno\b)/iu.test(p))
 const exception=/(?:只留|保留|留着|只戴|只要|除了|仍戴|仍然戴|改戴|但戴|除外|例外|\b(?:keep|except|retain)\b)/iu
 const keepHair=none&&clauses.some(p=>exception.test(p)&&/(?:头饰|发饰|发夹|发簪|发箍|发带|头箍|发卡|\b(?:hairpin|hair clip|headband|hair accessories)\b)/iu.test(p)&&!/(?:不保留|别保留|不留|不要保留|包括)/u.test(p))
 const wantJewel=wantsAccessory(jewelRx)&&(!none||clauses.some(p=>exception.test(p)&&jewelRx.test(p)&&!/(?:不保留|别保留|不留|不要保留|包括)/u.test(p)))
 const noHair=(none&&!keepHair)||clauses.some(part=>!display.test(part)&&/(?:无|免|不戴|不带|不要|去掉|不加|去除|取下|摘掉|摘下|拿掉|拿下|移除|别加|禁用|不画|不留).{0,9}(?:发饰|头饰|发夹|发箍|发卡|发带|头花|头箍|头上.{0,4}宝石)|(?:发饰|头饰|发夹|发箍|发卡|发带)(?:都|也)?(?:去掉|不要|摘掉|不戴)|\b(?:without|remove|omit|avoid|no) (?:a |any |the |blue |gem |gemstone |blue gemstone )*(?:hair[ -]?(?:pins?|clips?|ornaments?|accessor(?:y|ies)|bands?)|headband|headpiece|headwear)\b/iu.test(part))
 // A request about the neckline has no bearing on the hair clip.
 const noGem=clauses.some(part=>!/(?:胸|肩|衣|领|脖|颈|项链|吊坠|坠子|neck|pendant|collar|chest|dress|bodice|brooch)/iu.test(part)&&/(?:无|不戴|不带|不要|去掉|不加|去除|取下|摘掉|别加|禁用|不画|不留)(?:任何|所有|蓝|一切|的|这颗|这个|多余的|蓝色)*(?:宝石|珠宝)|(?:宝石|珠宝)(?:都|也)?(?:去掉|不要|摘掉|不戴)|\b(?:without|remove|omit|avoid|no) (?:any |blue |the )*(?:gems?|gemstones?|jewelry)\b/iu.test(part))
 const wantsDrop=wantsAccessory(/(?:项坠|玉坠|吊坠|胸花|挂坠|链坠|胸饰|胸针|胸链|领针|坠子|挂件|宝石链|(?:钻石|金刚石|宝石|翠玉|翡翠|水晶|水滴).{0,3}(?:项链|颈链)|(?:胸|锁骨|颈|领口|项链).{0,6}(?:宝石|钻石|装饰|珠宝|水晶)|\b(?:pendants?|brooch(?:es)?|(?:sapphire|emerald|ruby|diamond|jewel(?:ed|led)?|crystal|gemstone|gem)[ -](?:necklace|pendant|choker)|(?:neck|chest|collar|bodice) (?:gemstones?|gems?|jewels?|ornaments?))\b)/iu)
 const simpleChain=wantJewel&&!wantsDrop&&wantsAccessory(/细银链|短银链|短金链|细金链|项链|颈链|项圈|珍珠链|颈圈|珠链|锁骨链|一串珍珠|\b(?:necklaces?|chokers?|string of pearls|chain (?:on|around) (?:her |the )?neck)\b/iu)
 const pearls=simpleChain&&wantsAccessory(/珍珠|贝珠|\bpearls?\b/iu)
 const longSleeves=wants(/长袖|\blong[ -]sleeve[ds]?\b/iu)&&!wants(/露肩|分离袖|无肩带|吊带|短袖|无袖|\b(?:bare shoulders|strapless|detached sleeves?|off[ -]shoulder|sleeveless)\b/iu)
 const changeRx=/(?:衬衣|衬衫|背心|外套|汉服|西服|西装|制服|连衣裙|上衣|长裙|礼裙|礼服|便服|常服|风衣|大衣|雨衣|冲锋衣|西装外套|夹克|睡衣|运动服|运动装|换装|换衣|换(?:了|一身|身|一件|一套|件|套|上)(?:新|别的|一套|一件|其他)?(?:衣|装|裙|服)|换(?:个|种|另一种|不同的|别的)(?:造型|衣服|装束|裙子)|更换服装|换掉原服|新衣|短裙|半身裙|裙子|小黑裙|小白裙|套裙|衬裙|公主裙|水手服|短袖上装|吊带裙|卫衣|T恤|T 恤|和服|马面裙|战斗服|裤装|裙装|短上衣|吊带衫|正装|毛衣|针织衫|牛仔装|\b(?:clothing change|different outfit|new outfit|change clothes|skirt|sweatshirt|evening wear|camisole|jumpsuit|gown|dress|blouse|jacket|vest|shirt|t-shirt|tuxedo|sundress|uniform|pajamas|suit|coat|raincoat|windbreaker|blazer|overcoat|hoodie|kimono|hanfu)\b)/iu
 const original=!/(?:换掉|不穿|脱下|去掉|不要|不保留)(?:默认|原本的|之前的|她的)?原服/iu.test(s)&&wants(/原服|原皮|原装服饰|默认服装|官方服装|\b(?:original|default|official|canonical) (?:outfit|clothes|costume)\b/iu)
 const change=!original&&(qipao||clauses.some(p=>{
   if(!hit(p,changeRx))return false
   const worn=p.split(/(?:手持|手拿|拿着|举着|手举|手捧|提着|怀抱|撑着|撑伞|\b(?:holding|carrying)\b)/iu,1)[0]
   return hit(worn,changeRx)&&!display.test(worn)
 }))
 const clearChest=none||clauses.some(p=>!display.test(p)&&!/(?:仅|只|专门).{0,6}(?:发饰|头发|发夹|发卡|发箍|耳环)/u.test(p)&&/(?:胸前|胸口|领口|脖子上|颈部).{0,6}(?:不要|不用|不想|不加|不戴|不留|不挂|不放|别加|别挂|别戴|不能有|去掉|没有|不需要|移除|摘掉|去除|无).{0,6}(?:宝石|珠宝|项链|吊坠|胸针|珠串|链子|装饰|饰物|首饰)|(?:那|这)(?:颗|个|串|枚)(?:大|蓝色|蓝|红|红色)?宝石(?:要|也|请|给我|都)?(?:去掉|拿掉|摘掉|删掉|不要|移除)|(?:胸前|胸口|领口).{0,8}(?:宝石|吊饰|吊坠).{0,4}(?:要去掉|不要留)|(?:去掉|别加|不要|不加|取下|摘下|移除|不戴|拿掉|不挂|删掉).{0,7}(?:项链|长链|胸针|吊坠|(?:胸前|胸口|领口).{0,5}(?:宝石|珠宝|饰物|首饰))|(?:胸前|胸口|领口).{0,7}(?:宝石|饰物|吊坠).{0,6}(?:去掉|不要|删掉|移除)|\b(?:no|without|remove|omit) (?:a |any |the |her )?(?:necklace|chest jewel|pendant|brooch)\b/iu.test(p))
 const plain=!wantJewel&&(none||((change||clearChest)&&!(rear&&!turn)&&!(full&&low&&!qipao)))
 const keep=new Set()
 // Clear only the pre-existing negative that conflicts with a requested accessory.
 if(wants(/(?:项链|项圈|颈链|颈饰|\b(?:necklace|neck jewelry|choker)s?\b)/iu))for(const t of ['necklaces','neck jewelry','chain','chains'])keep.add(t)
 if(wants(/(?:胸针|胸饰|胸前宝石|珠宝胸饰|\b(?:brooch(?:es)?|chest jewel(?:ry)?|chest ornament)\b)/iu))for(const t of ['chest brooch','chest jewel'])keep.add(t)
 if(wants(/(?:链坠|吊坠|挂坠|项坠|\bpendants?\b)/iu))for(const t of ['chest pendant','neck jewelry','chain','chains'])keep.add(t)
 if(wants(/(?:链条|腰链|金链|银链|\bchains?\b)/iu))for(const t of ['chain','chains'])keep.add(t)
 if(wants(/手套|\bgloves?\b/iu))keep.add('gloves')
 if(closed||wink)keep.add('eyes closed')
 const lensHeight=/(?:贴地|超低|及地|零高度|高处|地平面|镜头贴|机位贴|离地|贴近地|自地面|从地面|地面向|脚边|脚面|脚踝(?:处|高度)|膝盖高度|腰部高度|胸口高度|肩膀高度|眼睛高度|与地面|厘米高|公分高|机位高度|镜头高度|指定高度|(?:机位|镜头|相机|摄影机).{0,10}(?:厘米|公分|米高|脚底|脚尖|足底|地板|地面|地上|地砖|腰部|髋部|肩部|腹部|胸部)|\b(?:ground[ -]?(?:level|height)|from (?:the )?(?:floor|ground)|(?:floor|eye|ankle|waist|shoulder|chest|foot|hip)[ -]?(?:level|height)|at (?:her |his )?feet|worm.s[ -]eye|above (?:the )?ground)\b)/iu.test(s)
 const framing=full&&noFloor?' (Single full-length composition, leave breathing room around the entire figure including the head and both feet:1.18).':full?' (Wide full-length shot from a distance, clear space above the head, clear ground below both feet:1.18).'+
  (low&&!lensHeight?' Camera looking up from knee height.':''):''
 const garment=tailor?' (Fitted cheongsam, Chinese knot buttons on the diagonal placket:1.14).':fit?' Cheongsam construction, a continuous front panel with diagonal fastenings.':''
 const finish=embroidered?' Raised threadwork following the cloth folds, fine stitch shadows.':''
 // Keep a compact adult lower face in portraits without changing the eye shape or rear composition.
 const portrait=wants(/半身|头像|肖像|脸部特写|面部特写|近景|\b(?:medium shot|waist[ -]up|head[ -]?shot|close[ -]up portrait|portrait|bust shot|half[ -]body)\b/iu)
 const askSoft=/(?:脸型?|下巴|下颌)(?:不要|别|不能|不宜|不想|不)(?:显得|这么|那么|过分|太|很)?尖|(?:别|不要)(?:画成|这么|那么|太)?尖(?:下巴|脸)|下巴(?:短|圆润)|短下巴|柔和下颌|\b(?:gently rounded chin|rounded chin|soft jawline|short chin|no (?:pointed chin|sharp chin))\b/iu.test(s)
 const otherJaw=wants(/尖下巴|尖脸|长下巴|方下巴|方脸|长脸|硬朗下颌|棱角分明的下颌|\b(?:(?:pointed|sharp|angular|square|long|v-shaped) (?:chin|face|jawline|jaw))\b/iu)
 const naturalHands=wants(/(?:手臂|手部|手掌|手背|手指|手腕|前臂|胳膊|双手|小臂|双臂|手)(?:和(?:手臂|手掌|双手))?(?:也|都|是|保持|为|用|用回|画成|呈|恢复|纯|原本的|的|正常|自然){0,5}(?:肉色|肤色)|(?:自然肤色|正常肤色|肉色)(?:的)?(?:手|前臂|小臂|双手)|\b(?:(?:natural skin (?:tone|colo[u]r)|natural (?:skin|tone))(?: (?:on|of))? (?:her )?(?:hands?|arms?|forearms?)|skin[ -]toned? (?:hands?|arms?|forearms?)|(?:hands?|forearms?|arms?) (?:are )?(?:a )?natural skin (?:tone|colo[u]r))\b/iu)
   || /(?:手臂|手掌|前臂|小臂|胳膊|双手|手)(?:不要|不能|不带|别|去掉|没有|不画).{0,4}(?:蓝色|蓝手|渐变)|(?:不要|别加|去掉).{0,4}(?:蓝手|蓝色手臂|手臂蓝色)|\b(?:no|without|avoid) blue (?:hands?|arms?|forearms?)\b/iu.test(s)
 const ownExpression=wink||wants(/惊讶|惊喜|吃惊|害羞|张(?:开)?嘴|张口|张着嘴|微张|嘴(?:巴|唇)?(?:微微|轻轻|稍微)?(?:张开|分开)|露齿|冷淡|\b(?:surprised|surprise|shy|astonished|parted lips|lips (?:slightly )?parted|mouth (?:wide |slightly )?open|open(?:ing)? (?:her |his |the )?mouth|open[- ]mouthed|aloof expression)\b/iu)||/(?:面无表情|没[有啥]?表情|无表情|不笑|不微笑|别笑|不要笑|不要微笑|毫无表情|神情冷淡|冷漠|冷脸|严肃|生气|大笑|开怀|皱眉|哭泣|忧郁|露齿笑|\b(?:neutral expression|expressionless|no smile|not smiling|unsmiling|poker face|serious expression|laughing|angry|furious|frowning|crying|open[- ]mouth smile)\b)/iu.test(s)||wants(/微笑|含笑|浅笑|\b(?:smile|smiling|grin)\b/iu)
 const soften=!rear&&!otherJaw&&(askSoft||(!full&&!low&&portrait))
 const avoid=[]
 if(soften)avoid.push('needle chin','V-shaped jaw','triangular lower face','elongated lower face')
 if(full)avoid.push('cropped feet','cropped hair','close portrait','giant foreground legs','inset face','second head')
 if(full&&!low&&!rear)avoid.push('cut off feet','clipped shoes','clipped head','edge to edge portrait')
 if(full&&low)avoid.push('split screen','diptych','separate headshot','camera equipment','dividing line','camera on the ground')
 if(frontalLow)avoid.push('back view','turned away','from behind')
 if(fit)avoid.push('cutout bodice','detached choker','crossed chest straps','layered costume','corset bodice')
 if(tailor)avoid.push('detached sleeves','front cutout','crisscross straps','floor-length train')
 if(tailor&&!accessories)avoid.push('brooch on chest','chest bow','necklace','pendant chain','crisscross waist belt','front keyhole','chest cutout','wide waist sash')
 if(rear&&!turn)avoid.push('looking back','visible face','front view','inset portrait')
 const supportRail=!/(?:双手交叠|双手交叉|双手抱胸|双手合十|举起一只手|单手|在胸前|在头顶|高举双手|\b(?:crossed arms|hands (?:together|clasped)|folded hands|above (?:her|the) head|one hand|at chest height)\b)/iu.test(s)&&clauses.some(p=>!display.test(p)&&!deny.test(p.replaceAll('分别','分开'))&&!/(?:一只手|一手|左手|右手|举起|挥手|招手|交叠|交叉|合拢|胸前|上方|高举|头顶|\b(?:one hand|raised|waving|clasped|together|crossed|overhead|above her head)\b)/iu.test(p)&&/(?:双手|两手|两只手).{0,18}(?:撑|扶|搭|按|倚|放).{0,13}(?:栏杆|栏干|围栏|石栏|护栏|栏板)|\b(?:her hands|both hands|hands apart)\b.{0,44}\b(?:resting|on|bracing|holding)\b.{0,30}\b(?:rails?|railings?|parapet|balustrade)\b/iu.test(p))&&/(?:两边|两侧|腰旁|腰侧|分开|分别|各自|\b(?:either side|each side|both sides|apart|sides of her waist|hip level)\b)/iu.test(s)
 const floralPanel=plain&&tailor&&!accessories&&!noHair&&!noGem&&!rear&&!full&&!low&&!keep.has('chain')&&!mark
   &&!/(?:不要|不加|不戴|去掉|移除|摘下|不用|别用|无|不留).{0,10}(?:头上|发间|发饰|发夹|发卡|头饰|花纹|花朵|花卉|刺绣|绣花)|(?:红|粉|白|紫|金|绿|黄|银|青)(?:色|宝石|玉|水晶)?(?:发饰|头饰|发夹|发卡|发箍)|\b(?:red|pink|white|green|ruby|emerald|purple|silver|gold) (?:hairpin|hair (?:clip|ornament))\b/iu.test(s)
   &&wants(/真丝|丝绸|缎|织锦|\b(?:silk|satin)\b/iu)&&wants(/玉兰|兰花|牡丹|莲花|花朵|绣花|花卉|花纹|\b(?:floral|blossoms?|rose|magnolia|peonies|peony|lilies|flowers?|lotus|orchid)\b/iu)
   &&!/(?:露肩|薄纱|透明|网纱|镂空|透肤|侧面|肩带|皮带|花边|拼接|两件套|分体|短上衣|发饰换|头饰换|发夹换|红色发夹|金色发夹|钻石发夹|红宝石发|红宝石头|\b(?:sheer|lace panel|sleeveless|profile|skin showing|deep neckline|transparent|mesh|two[- ]piece|split bodice|waist straps?|ruby hairpin)\b)/iu.test(s)
 // Short pearls: discourage layered strands only. Keep the role LoRA, eyes and hair attributes.
 const dress=change&&!qipao&&clauses.some(p=>!display.test(p)&&hit(p,/礼服|礼裙|晚宴裙|连衣裙|晚装|\b(?:gowns?|evening wear|dresses|dress)\b/iu))
 const singleStrand=pearls&&dress&&wantsAccessory(/(?:短(?:款|型|的)?(?:白色|白|黑|小)?珍珠(?:项链|链)|珍珠短(?:项链|链)|珍珠(?:项链|链).{0,6}短款|贴颈.{0,6}珍珠|一圈.{0,5}珍珠|单圈.{0,5}珍珠|一串.{0,5}珍珠|单层.{0,5}珍珠|一条短.{0,5}珍珠|珍珠项链一圈|\b(?:short|single|one)\b.{0,18}\bpearls?\b)/iu)&&change&&!original&&!mark&&!rear&&!full&&!low&&!/(?:长项链|长款|长珍珠|胸前垂|长珠链|垂到|分层|多串|多层|双层|多圈|双圈|两串|两圈|三圈|叠戴|星纹|纹身|纹身贴|胸花|领结|结饰|胸口蝴蝶结|胸前蝴蝶结|头发染|短发|黑发|发色改|发色换|\b(?:(?:long|loose|lariat|layered) (?:plain |silver |white |pink |black )?(?:pearls?|necklace)|double|layered|strands|chest tattoo|tattoo|multicolored|bow|short hair|black hair|brunette|dyed hair)\b)/iu.test(s)
 // Use the requested neckline only for conventional long sleeved dresses. No inferred cut or hue.
 const neckStyle=part=>!display.test(part)&&hit(part,/方形领|方领|\bsquare (?:neckline|neck|collar)\b/iu)?'square neckline':
   !display.test(part)&&hit(part,/一字领|船形领|船领|\b(?:bateau|boat)[ -](?:neckline|neck|collar)\b/iu)?'boat neckline':''
 const cuts=new Set(clauses.map(neckStyle).filter(Boolean))
 const wideNeck=dress&&cuts.size===1&&wants(/船形领|船领|方领|方形领|\b(?:bateau|boat|square)[ -](?:neckline|neck|collar)\b/iu)&&!/(?:高领|立领|围巾|保守|不露|遮住|不想露|遮挡|遮盖|蕾丝领|露肩|露背|覆盖锁骨|\b(?:covered|turtleneck|scarf|mandarin|high neck|high collar|off[ -]shoulder)\b)/iu.test(s)
 const sleeveDress=dress&&longSleeves&&!mark&&!original&&!full&&!rear&&!low&&!hidden&&!ownExpression&&!naturalHands&&!otherJaw&&!closed&&cuts.size===1&&!noHair&&!noGem&&!halo&&(!wantJewel||simpleChain)&&
   !/(?:正侧面|纯侧面|长手套|大袖|七分袖|灯笼袖|两件|敞开|拼接|白色袖|白(?:色|缎|丝|绸|纱|蕾丝|料|花|绣)?(?:长袖|礼服|晚礼服|连衣裙|裙)|蕾丝|蓬蓬袖|褶边|荷叶边|胸饰|紧身胸衣|手戴|发卡|编发|发饰|红发|粉色短发|辫子|马尾|齐刘海|头发改|头饰|眼型|眼尾|眼神|闭目|闭眼|发色|头发染|短发|黑发|变色|瞳孔|瞳色|虹膜|换发型|换头饰|墨镜|眼罩|绷带|异瞳|兜帽|改成蓝发|蓝色短发|蓝色长发|白发|白袖|袖子白色|拼色|撞色|不同颜色|拆袖|露肩|缎带|高举双手|手套|臂环|毛领|丝带|宝石吊坠|蝴蝶结|星痕|胸饰|挂坠|肩带|领结|肩膀露出|\b(?:eyes|irises?|pupils?|gloves?|eyepatch|sunglasses|short hair|dyed|black hair|white hair|blue hair|white sleeves|white (?:evening |silk |long )*(?:dress|gown)|lace|frilled|ruffles?|pleated sleeves|tricolor|overcoat|ponytail|braided|hairpin|hair ornament|hair accessory|headband|elbow length|open shoulders|halter|metallic trim|straps?|sash|ornaments?)\b)/iu.test(s)&&
   !/(?:蝴蝶结|胸花|胸针|吊坠|吊饰|流苏|飘带|露肩|毛边|毛领|白披肩|露背|开襟|开胸|薄纱|透明|刺青|一字肩|星纹|原服|上臂环|紧身胸衣|背带裙|衣服拼色|无袖|泡泡袖|半袖|披风|\b(?:corset|sleeveless|bare shoulder|sheer|brooch|pendant|bow|star[ -]shaped|tattoo|low[ -]cut|armbands?|pinafore|fur collar|shawl|strappy|ribbon on chest)\b)/iu.test(s)?[...cuts][0]:''
 const brocade=wants(/提花|织锦|锦缎|缎纹|\b(?:brocade|jacquard|damask)\b/iu)
 const garmentCue=rx=>clauses.some(p=>!display.test(p)&&hit(p,rx))
 // Suppress the costume's detachable ribbons and train only for a requested simple short-sleeved knee dress.
 const evenHem=dress&&full&&plain&&!accessories&&!original&&!noHair&&!noGem&&!longSleeves&&!mark&&!turn&&!rear&&!hidden&&!low&&!otherJaw&&
    garmentCue(/及膝|齐膝|到膝盖|\bknee[ -]length\b/iu)&&garmentCue(/短袖|\bshort[ -]sleeve(?:s|d)?\b/iu)&&
    !/(?:不对称|前短|后长|长短|鱼尾|开衩|开叉|裙撑|衬裙|拖尾|高低|分离袖|泡泡袖|袖套|披肩|飘带|蝴蝶结|丝带|绑带|绑腿|毛绒|毛领|毛边|露肩|抹胸|吊带|无袖|定制原服|两件套|半身裙|头发|发色|发型|\b(?:asymmetr\w*|slits?|train|high[ -]low|bow|fur|strapless|strappy|ribbons?|detached|tiered|petticoat|off[ -]shoulder|sleeveless|two[ -]piece|hair(?:style|cut)?)\b)/iu.test(s)
 const ankleBoots=evenHem&&garmentCue(/(?:平底|低跟)(?:踝靴|短靴)|\b(?:flat|low[ -]heeled|low) ankle boots?\b/iu)&&!/(?:高跟|露趾|高筒|凉鞋|绑带|露踝|\b(?:heels|open[ -]toe|sandals|ribbons?|straps?|strappy|high[ -]heeled)\b)/iu.test(s)
 return {multiple,focus,wink,horizontal,noFloor,lensHeight,evenHem,ankleBoots,wideNeck,sleeveDress,brocade,supportRail,floralPanel,singleStrand,noHair,noGem,simpleChain,pearls,longSleeves,wantJewel,plain,change,fit,portrait,otherJaw,naturalHands,ownExpression,soften,keep,full,low,frontalLow,rear:rear&&!turn,hidden,sideOnly,turn,noGaze:rear||profile||turn||closed||hidden||sideOnly,framing,garment,finish,tailor,avoid,halo,mark,closed}
}
function fixClothedIdentity(identity,view,form,cg,soft=false) {
 const {full,low,rear,noGaze,closed}=view
 if(view.otherJaw)identity=identity.replace(/a compact lower face, a short mouth-to-chin distance and a softly tapered chin, /u,'')
 if(view.naturalHands)identity=identity.replace('blue gradient on forearms and hands, ','')
 if(view.ownExpression){
  identity=identity.replace('soft subtle closed-mouth smile, ','').replace(', small relaxed closed mouth smile.','.')
    .replace('calm serious expression and closed mouth, ','').replace('lips closed with a neutral nearly horizontal mouth line, ','')
 }
 if(view.soften)identity=identity.replace('softly tapered chin','gently rounded chin')
 if(cg){
  // Preserve the requested role and its model. Remove the extra ornaments and forced gaze.
  if(form==='黑')identity=identity.replace('halo, chest sigil, ','')
  if((soft||view.tailor)&&form==='白'){
    identity=identity.replace('long pink hair with lavender-blue inner layers, distinct spiral drill curls','long pink spiral curls with lavender-blue tips, two face-framing spiral curls')
     .replace('blue gem and silver hair ornament','blue gem and silver butterfly hair ornament')
     .replace('violet upper irises fading into honey-gold lower irises','radiant two-tone violet and honey gold irises')
     .replace('small distinct dark pupils','distinct dark pupils with two clear white catchlights')
     .replace('soft subtle closed-mouth smile','a playful knowing closed-mouth smile')
  }
  if(rear||low&&full||closed||view.hidden){
   const core=identity.split('. (')[0]
   if(rear)return core+'. Rear view of her head and back, her face stays out of sight.'
   if(view.hidden)return core+'.'
   if(closed)return core+'. Eyes gently closed, refined anime facial features.'
   if(view.frontalLow&&view.ownExpression)return core+(form==='白'?'. Violet and honey-gold eyes.':'. Cool angular purple-red eyes.')
   if(view.frontalLow)return core+(form==='白'?'. Violet and honey-gold eyes, gentle smile.':'. Cool angular purple-red eyes, neutral mouth.')
   return core+'.'
  }
  if(noGaze)identity=identity.replace(', looking at the viewer','').replace(' looking directly at the viewer','')
  if(form==='黑')identity=identity.replace('long pink curls with pale blue undersides','long pink spiral curls with pale blue undersides, long black side ribbon')
  return identity
 }
 if(view.tailor){
   identity=identity.replace('warm blush-pink curled hair','long pink spiral curls with pale lilac-blue ends, white butterfly hair ornament').replace('short deep navy side ribbon','long black side ribbon').replace('silver-lilac curled ends','silver-lilac spiral curls').replace('calm serious expression','defined dark pupils and crisp angular eye corners, cool calm expression').replace('alert warm eyes','open rounded eyes with two clear catchlights')
 }
 if(rear||closed){
   const cut=identity.indexOf(form==='白'?', violet upper irises':', deep berry-magenta eyes')
   const end=identity.indexOf('. Solo adult woman')
   if(cut>=0&&end>cut)identity=identity.slice(0,cut)+(rear?', viewed from directly behind, only the back of her head visible':', gently closed eyes')+identity.slice(end)
 }
 return identity
}

const cheongsamKey='anima-trials-1212\\ShortSleevedCheongsamDressAnima.safetensors'
const cheongsamFile=new URL('../models/loras/'+cheongsamKey.replaceAll('\\','/'), import.meta.url)
const cheongsamHash='47b5a87307638862fbe9836bab64b810c609fe71a8b810efea418e4eb25b9be7'
let verifiedDress
function cheongsamAvailable() {
 try{
   const info=fs.statSync(cheongsamFile)
   if(!info.isFile()||info.size!==33204392)return false
   const stamp=info.mtimeMs+':'+info.ctimeMs
   if(verifiedDress===stamp)return true
   if(createHash('sha256').update(fs.readFileSync(cheongsamFile)).digest('hex')!==cheongsamHash)return false
   verifiedDress=stamp
   return true
 }catch{return false}
}
// Only an explicitly embroidered traditional/short-sleeved qipao. Keep original graphs for every other outfit.
function addCheongsam(wf,cg,view,form){
 if(!view?.tailor||!cheongsamAvailable())return
 const pos=cg?'2':'6',neg=cg?'3':'7',root=cg?'126':'3',gain=cg?(form==='白'?0.78:0.66):0.63
 const clip=wf[pos].inputs.clip,model=wf[root].inputs.model
 if(wf[412]||!(cg?['300','301']:['55']).includes(model[0]))throw Error('旗袍分支需要复核基线。')
 if(!cg&&view.full&&!view.low&&!view.rear){
   const latent=wf[5].inputs
   if(latent.width===1024&&latent.height===1536){latent.width=896;latent.height=1344}
 }
 const role=wf[cg?188:51].inputs

 role.strength_model=role.strength_clip=cg?(form==='白'?0.88:0.94):0.93
 wf[412]={class_type:'LoraLoader',inputs:{clip,model,lora_name:cheongsamKey,strength_model:gain,strength_clip:gain}}
 for(const node of (cg?[125,126]:[3,100,202]))wf[node].inputs.model=['412',0]
 for(const node of (cg?[pos,neg]:[pos,neg,100,101,102]))wf[node].inputs.clip=['412',1]
}

// For an explicitly localized clothed composition retain the exact scene, role LoRA,
// negative constraints and sampler. A portrait recipe would pull a face back into frame.
function detailComposition(wf,view,form,style,prompt,extra,hasLighting=false) {
 if(!view?.focus)return
 const soft=style==='soft-cg',cg=soft||style==='wuwa-3d'
 const pos=wf[cg?2:6].inputs,neg=wf[cg?3:7].inputs
 if(view.multiple){
   // A detail of a group must not force a solo portrait or exclude the second subject.
   neg.text=neg.text.split(', ').filter(t=>! /^(?:multiple girls|multiple women|two women|two girls|multiple people|extra person|second person|1boy|crowd|repeated character|second head|magnified eyes)$/iu.test(t)).join(', ')
   pos.text=prompt+'. Single detail shot of the requested area, adult subjects. Preserve the requested attire.'+(cg?' In-game illustration.':' Fashion illustration.')
   return
 }
 if(view.focus==='head')return
 if(view.focus==='eyes'){
   neg.text=neg.text.split(', ').filter(t=>t!=='magnified eyes').join(', ')
   return
 }
 const who=cg?'masterpiece, best quality, denia '+(form==='白'?'haonvhai':'huainvhai')+' \\(wuthering waves\\), @skintexture. ':
    form==='黑'&&!view.change?'deniawuwa, breakdownout, ':'deniawuwa, '
 const hand=cg&&view.focus==='hands'&&form==='黑'&&!view.naturalHands?' Blue gradient on forearms and hands.':''
 const finish=cg?' Wuthering Waves '+(soft?'game CG materials.':'game illustration.')+(hasLighting?'':' Soft bounced light.'):' Refined Japanese fashion illustration.'
 pos.text=prompt+'. '+who+'One adult woman. Single detail shot, the requested area fills the frame.'+hand+finish+
    (cg?' Preserve the requested wardrobe and coverage.':extra.replace('Fully clothed portrait','Fully clothed subject'))
}

// The D portrait finish is independent of wardrobe, camera height and scene lighting.
// Leave fully art-directed CG, face style overrides and crops without a face alone.
function needsSoftPortrait(view,prompt) {
 if(!view||view.rear||view.hidden||view.multiple||(view.focus&&view.focus!=='head'))return false
 const text=prompt.replace(quoted,' ').split(/(?:负面提示词|负向提示词|排除词|negative prompt)\s*[:：]/iu,1)[0]
 if(/不露脸|不见脸|不显示脸|隐去面部|面部遮挡|无面部|看不到脸|不画脸|剪影|逆光轮廓|不露头|从脖子以下|头部不入镜|只拍衣服|平涂|赛璐璐|纯二次元|二次元脸|动漫脸|纯平面|简笔画|素描|\b(?:silhouette|flat colors?|flat shading|cel[- ]?shad(?:ing|ed)|anime face|no face|faceless|face cropped|head out of frame|neck down|face out of (?:the )?frame)\b/iu.test(text))return false
 if(/(?:\b(?:cutscene|game CG|game character render)\b|过场动画)/iu.test(text)&&/(?:\b(?:ambient (?:occlusion|bounce)|soft (?:fill|window light|light|global illumination)|diffused|bounce light|daylight|overcast|light|lighting)\b|环境光|光照|环境遮蔽)/iu.test(text))return false
 return true
}

// E shares the validated CG loader and clothing planner. No example scene, fixed outfit or reference image.
// Only explicit affirmative action clauses. Do not infer anatomy from screen coordinates.
function pose179(prompt) {
 const clean=prompt.replace(quoted,' ').replace(/[‘“「『《"'‘`].*$/su,' ').split(/(?:负面提示词|负向提示词|排除词|negative prompt)\s*[:：]/iu,1)[0]
 const actions=new Set()
 const screenFrame=/(?:从|按|以)?(?:观众|画面|屏幕|镜头|照片)(?:的)?(?:角度|视角|左右|为准)/.test(clean)
 const shared=clean.split(/[，,。；;！？!?\n]/).some(x=>!/(?:不|别|勿|没有|禁止|拒绝|避免|取消|排除)/.test(x)&&/(?:双人(?!床|沙发|座|房)|两个人|两人|三人|多人|(?:和|与|跟)(?:朋友|同伴|另一人|男友|闺蜜|对方))/.test(x))
 let pair=false,group=false,rear=false
 const gestures=[
  [/比(?:个|出)?(?:耶|剪刀手|[Vv])/,'makes a V sign'],[/挥(?:动|舞)?手|挥一挥(?:手)?$|挥动$|挥舞$|打招呼/,'waves'],
  [/托(?:着|住)?(?:腮|下巴)/,'props her chin'],[/叉腰|撑腰/,'rests on her hip'],
  [/(?:举起|端起|捧起|高举)(?:一只|一个|一小|一)?(?:小)?(?:酒杯|杯子|杯)/,'holds up a cup'],
  [/(?:抬起|举起|举高|上举|高举)/,'raised'],[/(?:自然)?(?:垂下|下垂|放下)/,'lowered'],
  [/握拳|攥拳/,'clenched'],[/竖(?:起)?大拇指|点赞/,'thumbs up'],
  [/遮(?:住)?嘴|捂(?:住)?嘴/,'covers her mouth'],[/撩发|拂发|拨(?:弄)?头发/,'brushes back her hair'],
  [/伸向镜头/,'reaches toward camera'],[/比心/,'forms a heart'],
  [/(?:拿|握|举|端|捧|持)(?:起|着|住)?(?:一只|一个|小)?(?:酒杯|杯子|杯)/,'holds a cup']
 ]
 for(const raw of clean.split(/[，,。；;！？!?\n]|但是|而是|改为|换成/)){
   const c=raw.trim()
   if(!c||/不|(?<!特|分|性)别|勿|禁止|拒绝|避免|没有|取消|去掉|无需|排除|无须|反向|镜像|或者|还是|海报|图案|台词|字幕|招牌|(?:男生|男方|朋友|对方|他)(?:的)?[左右]手|另一人|他抬|他举|他用|文字|写着/.test(c))continue
   const together=/(?:和|与|跟)(?:一个|一位)?(?:朋友|同伴|另一位女生|另一人|男友|闺蜜|对方)(?:一起)?(牵手|拥抱|相拥|击掌|碰杯|对视)/.exec(c)
   if(/三人(?!座|沙发)|三个人|多人(?!座|沙发)|一群人/.test(c))group=true
   if(together||/双人(?!床|沙发|座|房)|两个人|两人|两位成年人/.test(c))pair=true
   if(together||pair||group){
     const verb=/(牵手|拥抱|相拥|击掌|碰杯|对视)/.exec(c)?.[1]
     if(verb)actions.add(({牵手:'holding hands',拥抱:'hugging',相拥:'hugging',击掌:'high five',碰杯:'clinking cups',对视:'looking at each other'})[verb])
     continue
   }
   if(/背对镜头|背向镜头|纯背面/.test(c)){rear=true;actions.add('back to camera')}
   else if(/正对镜头|面向镜头/.test(c))actions.add('facing camera')
   if(/回眸|回头看镜头/.test(c))actions.add('looking back over shoulder')
   if(/盘腿坐/.test(c))actions.add('sitting cross-legged')
   else if(/坐在|坐姿|坐着/.test(c))actions.add('seated')
   else if(/蹲下|蹲着|蹲姿/.test(c))actions.add('squatting')
   else if(/站立|站姿|站着/.test(c))actions.add('standing')
   if(/双手背在身后|双手藏在背后/.test(c))actions.add('hands behind back')
   if(/双臂交叉|双手抱胸/.test(c))actions.add('arms crossed')
   const facing=/(?:脸|身体|人物|面部)?(?:朝向|朝|面向)(?:画面|屏幕|镜头)(左|右)/.exec(c)
   if(facing)actions.add('facing screen '+(facing[1]==='左'?'left':'right'))
   if(shared||screenFrame||/画面|屏幕|镜头[左右]|观众|视角|照片|图中|对面|左侧|右侧|看起来/.test(c))continue
   const hands=[...c.matchAll(/左手|右手|双手/g)]
   for(const [j,m] of hands.entries()){
     const part=c.slice(m.index+2,hands[j+1]?.index)
     const gesture=gestures.find(([rx])=>rx.test(part))?.[1]||(!j&&/(?:抬起|举起|高举)$/.test(c.slice(0,m.index))?'raised':'')
     if(!gesture||/对方|朋友|另一人|他的|她的手|拉住|抓住|按住/.test(part))continue
     if(m[0]==='双手'){
       if(gesture==='forms a heart')actions.add('both hands forming a heart')
       else if(gesture==='holds a cup'||gesture==='holds up a cup')actions.add('both hands holding one cup')
       else if(['raised','lowered','clenched'].includes(gesture))actions.add('both hands '+gesture)
     }else actions.add('her '+(m[0]==='左手'?'left':'right')+' hand '+gesture)
   }
 }
 return {pair:pair&&!group,group,rear,hint:[...actions].slice(0,4).join('; ')}
}

function animateCutscene(wf,{prompt,form,view,selected,hasLighting,customEyes,coverEyes,hints}) {
 const white=form==='白'
 const pose=selected==='clothed'?pose179(prompt):{}
 if(pose.pair||pose.group)view={...view,multiple:true}
 else if(selected==='clothed'&&view?.multiple&&/双人(?:床|沙发|座|房)/.test(prompt)
   && !/多人|同框|两个人|两位|两人|双人(?!床|沙发|座|房)|\b(?:two|group)\b/iu.test(prompt))view={...view,multiple:false}
 const visible=!pose.rear&&!view?.rear&&!view?.hidden&&!view?.multiple
 const text=prompt.replace(quoted,' ')
 const eyeOverride=customEyes&&!/\bboth eyes open\b/iu.test(text)||coverEyes||view?.closed||view?.wink||
    /(?:瞳色|异瞳|虹膜|眼色|红瞳|蓝瞳|眼罩|\b(?:green|red|violet|blue|pink|gray|gold|amber) eyes\b)/iu.test(text)
 const hairOverride=/(?:发色|短发|马尾|剪发|发型|改变头发|换发|头发染|披肩直发|\b(?:ponytail|short hair|bob cut|hairstyle|hair color|dyed hair)\b)/iu.test(text)
 const expression=view?.ownExpression||/(?:表情|哭|皱眉|惊讶|生气|严肃|张嘴|说话|撅嘴|笑|唇|嘴角|\b(?:smil\w*|frown\w*|crying|laugh\w*|expression|mouth|lips?|speaking|serious|angry|sad|pout\w*)\b)/iu.test(text)
 const pos=['masterpiece, best quality, denia '+(white?'haonvhai':'huainvhai')+' \\(wuthering waves\\), '+(selected==='clothed'?(pose.pair?'two adults.':view?.multiple?'adult subjects.':'one adult woman.'):'one adult woman in a classical non-erotic figure study.'),prompt]
 const neg=['nostril dots','dead eyes','plastic skin','gritty texture','photographic','stray hairs','bad anatomy','deformed hand','extra fingers','signature','watermark','collage']
 if(!view?.multiple)neg.push('extra people')
 if(!view?.focus&&!/(特写|close[- ]?up)/iu.test(text))neg.push('cropped head','oversized head')
 if(visible&&!view?.full){
   if(!eyeOverride) {
     pos.push(white?'(Expressive luminous blue violet eyes, dark indigo at the top, a warm honey crescent at the base of the iris, one small white reflection in each, black pupils, fine upswept plum lashes:1.2).':'(Cool angular purple-red eyes with relaxed lids, visible dark pupils and a small bright catchlight, fine dark lashes:1.2).')
     neg.push('pale eyes','glassy blank gaze','tiny irises','uneven eyes')
   }
   if(!/(鼻|nose|nostril)/iu.test(text))pos.push('Small delicate nose, a short sliver of light along one side of the bridge, softly blushed cheeks.')
   if(!expression)pos.push(white?'Closed lips in a subtle curved smile.':'A cool, composed expression with relaxed lips.')
 }else if(visible&&!eyeOverride) pos.push(white?'Blue violet eyes with warm honey crescents.':'Angular purple-red eyes.')
 if(!hairOverride)pos.push('('+(white?'Silky pale petal pink hair shaded in lavender, two loose spiral braids, curled ahoge':'Long pink curls with pale blue undersides, side updo')+(view?.noHair?'':', linked paper-doll hairband, a side bun with a dark bow on the right side of the picture')+':1.14).')
 if(!white&&!view?.naturalHands)pos.push('Blue gradient on forearms and hands.')
 if(view?.noHair)neg.push('hairpin','headband','hair accessory','hair bow')
 if(view?.noGem)neg.push('gemstone hair clip')
 if(view?.plain)neg.push('necklace','pendant chain','brooch on chest','chest jewel')
 if(view?.longSleeves)neg.push('detached sleeves','spaghetti straps')
 if(!view?.mark&&!/(?:胸纹|星纹|原服|原装|chest mark|chest sigil|original outfit)/iu.test(text))neg.push('symbol on chest','chest markings','star on skin')
 if(!view?.halo&&view?.change)neg.push('halo')
 if(hints.trim())pos.push(hints.trim())
 if(view?.avoid)neg.push(...view.avoid)
 pos.push('(Anime game cutscene, sharp colored contours, warm ivory matte skin, broad shapes of light and delicate shaded gradients:1.15).')
 if(!hasLighting)pos.push('Soft directional key light, cool reflected light, pearly hair sheen.')
 if(!hasLighting)neg.push('harsh rim light','blown highlights','dark face','patch of light on cheek')
 wf[2].inputs.text=pos.join(' ')
 wf[3].inputs.text=[...new Set(neg.filter(t=>!view?.keep.has(t)))].join(', ')
 wf[187].inputs.strength_model=wf[187].inputs.strength_clip=0.30
 if(view)wf[188].inputs.strength_model=wf[188].inputs.strength_clip=white?0.88:0.94
 detailComposition(wf,view,form,'soft-cg',prompt,'',hasLighting)
 if(pose.hint)wf[2].inputs.text+=' ('+pose.hint+':1.16).'
 if(!wf[2].inputs.text.includes('Anime game cutscene'))wf[2].inputs.text+=' Anime game cutscene, sharp colored contours and delicate shaded gradients.'
}

export function buildAdultOrdinaryStyle({prompt,form='白',seed,subject,style,outputPrefix='__dania_stage/adult-art-'+randomUUID(),keepFirst=false}){
 validate(form,seed)
 const selected=subjectFor(prompt,subject)
 seed??=randomInt(2**48-1)
 const original=JSON.parse(fs.readFileSync(new URL('./adult-ordinary-conditioning.json',import.meta.url)))
 const condition=original[selected][form]
 // C keeps its public selector and uses the pre-portrait-update CG recipe. Reserve the newer facial shading for D.
 const cutscene=style==='anime-cutscene',modern=style==='soft-cg',classic=style==='wuwa-3d',soft=modern||classic||cutscene,cg=soft
 const view=selected==='clothed'&&(cg||style==='base'||style==='aesthetic')?clothedView(prompt,soft):null
 const wide=view?.full&&!view.noFloor&&!view.low&&!view.rear&&!cg
 const composition=wide?'(Long shot, full body in the middle distance, generous headroom, a broad strip of clear ground below both feet extending toward the viewer, foreground well in front of the feet:1.31). ':''
 const hints=view?(wide?'':view.framing)+view.garment+view.finish+(view.soften?' (Compact lower face with a gently rounded chin and a soft, continuous jaw curve:1.18).':''):''
 if(view&&!cg){
  if(view.keep.size)condition.negative=condition.negative.split(', ').filter(t=>!view.keep.has(t)).join(', ')
  condition.suffix=fixClothedIdentity(condition.suffix,view,form,false)+hints
  if(view.tailor&&!view.rear&&!view.closed&&!/(?:瞳|虹膜|眼色|眼睛|\b(?:eyes?|irises?|pupils?)\b)/iu.test(prompt)){
   condition.negative+=', blue eyes, vacant pupils, washed out irises'
   condition.suffix+=form==='白'?' (Violet upper irises with golden lower edges, dark pupils and two small catchlights:1.15).':' (Deep raspberry-red irises, visible dark pupils and sharp angular eye corners:1.15).'
  }
  if(view.ownExpression)condition.negative=condition.negative.split(', ').filter(t=>!['open mouth','broad open smile'].includes(t)).join(', ')
  if(view.avoid.length)condition.negative+=', '+view.avoid.join(', ')
 }
 const intent=describeSubject(prompt)
 const extra=selected==='nude-figure-study'?'':intent.covered?' Preserve the requested fabric placement and amount of coverage.':
   study.test(prompt)?' Clothed academic figure study; preserve the outfit and coverage.':
   intent.dressed?'':' Fully clothed portrait; preserve any user-specified wardrobe.'
 const negative=intent.fabric
   ? condition.negative.split(', ').filter(term=>!['see-through clothes','transparent clothes'].includes(term)).join(', ')
   : condition.negative
 if (cg) {
  const raw=fs.readFileSync(new URL('./adult-ordinary-wuwa040.json',import.meta.url))
  if(createHash('sha256').update(raw).digest('hex')!=='23c589591b32fa7e345051163532ea42384e48660be8b78b3a4415d1b888a299')throw Error('黑娅鸣潮实机图谱指纹不符。')
  const {graph:wf,whiteCondition}=JSON.parse(raw)
  const fixedIdentity=form==='白'?whiteCondition.positive:wf['2'].inputs.text

  let identity=view?fixClothedIdentity(fixedIdentity,view,form,true,soft):fixedIdentity
  // Preserve the simpler anime design on C. Give D full-length clothing shots a readable mid-face.
  const shapeFace=soft&&view&&!view.rear&&!view.closed&&!view.hidden&&!view.sideOnly&&!view.turn&&!view.low&&!view.tailor&&!view.sleeveDress&&
    !/(?:鼻|平涂|赛璐璐|二次元脸|动漫脸|剪影|逆光轮廓|不露脸|不见脸|看不到脸|无面部|面部遮挡|只拍背面|\b(?:nose|nostrils?|mask(?:ed)?|covered face|hidden face|faceless|face (?:covered|obscured|hidden)|silhouette|flat colors?|flat shading|cel[- ]?shading|anime face)\b)/iu.test(prompt)
  const userLight=/(?:光照|灯光|光影|照明|背光|侧光|顶光|逆光|柔光|硬光|阴影|日光|月光|烛光|剪影|黄昏|霓虹|着色)|\b(?:lighting|lit|daylight|sunlight|moonlight|candlelight|backlight|rim light|side light|key light|fill light|soft light|hard light|shadows?|silhouette|sunset|dusk|neon|chiaroscuro|shading)\b/iu
  const softLight=/(?:补光|底光|下方打光|打光|布光|主光|辅光|面光|柔光箱|顶灯|半明半暗|暗部|明暗|暗面|阴面|强对比|高反差|高对比|侧逆光|边光|斜光|光源|舞台灯|追光|剪影|背打灯|低调光|高调光|\b(?:fill|underlit|underlighting|chiaroscuro|split[- ]light(?:ing)?|dramatic contrast|high[- ]contrast|side[- ]lit|rim[- ]lit|half[- ]dark|half[- ]lit|low[- ]key|dark side|lit from below|strong contrast)\b|窗光|窗边光|光线|冷光|暖光|阴天|正面光|散射光|柔和的光|强光|夜景|黑夜|暗调|边缘光|彩光|聚光灯|轮廓光|高光|\b(?:lit|lights?(?! (?:blue|green|red|pink|purple|gray|grey|brown|yellow))|illumination|spotlight|backlit|sidelit|high[- ]key|low[- ]key|overcast|night|sunrise|moonlit|diffuse glow)\b)/iu
  const directed=text=>userLight.test(text)||(soft&&view&&softLight.test(text))
  const hasLighting=userLight.test(prompt)||(modern&&needsSoftPortrait(view,prompt)&&softLight.test(prompt))
  // Only provide stature for neutral D clothing requests. Preserve the requested lens, body type and pose.
  const customFigure=/(?:御姐|(?:\d{2}|[二三四五六七八九]十[一二三四五六七八九]?)\s*岁|年龄|成年感|成熟|个子|个头|体型|体态|身高|身材|身形|头身|头肩比|头小|头大|高挑|修长|娇小|瘦高|长腿|腿长|腿短|短腿|腰线|肩宽|宽肩|窄肩|长脖|长颈|模特|健美|壮实|运动员|丰腴|大长腿|加长腿|方脸|尖脸|圆脸|脸型|\b(?:tall|stature|body type|build|petite|model proportions|long legs|long neck|elongated|short legs|broad shoulders|narrow shoulders|mature|age[d]?|twenties|thirties|years? old|athletic|muscular|chubby|stocky|body proportions)\b)/iu.test(prompt)
  const customPerspective=view?.horizontal||view?.lensHeight||/(?:机位|高角度|低角度|平视|水平视|鸟瞰|顶视|底视|高处|高位|低位|高点|贴地|贴近地|向下拍|向上拍|往上拍|往下拍|视角|上方|下方|斜拍|镜头倾|镜头朝|从高|从低|透视|广角|长焦|鱼眼|俯|仰|从下|从上|低角度|高机位|低机位|鸟瞰|顶拍|近大远小|\b(?:perspective|foreshorten(?:ed|ing)?|wide[ -]?angle|telephoto|fisheye|high[ -]angle|low[ -]angle|eye[ -]level|camera (?:height|angle|above|below|position|looking|angled|tilted)|looking (?:upward|downward)|downward|upward|lens|overhead|from (?:below|above)|top[ -]down|aerial|tilt(?:ed)?)\b)/iu.test(prompt)
  const balance=shapeFace&&view.full&&!customFigure&&!customPerspective&&!view.otherJaw
  if(balance)identity=identity.replace('a mature woman about thirty',form==='白'?'a young adult woman with a light compact build, narrow relaxed shoulders, natural waist, softly rounded cheeks':'a young adult woman, (short stature, compact build, petite adult proportions:1.20), relaxed shoulders, natural waistline, soft cheeks')
  // The adult identity is already present. Keep age choices in the supplied scene only.
  identity=identity.replace('Adult Denia, a mature woman about thirty, ','Adult Denia, ')
  if(balance&&/(?:年过|年近|年龄|年纪|年逾|芳龄|十几岁|[零〇一二两三四五六七八九十百\d]+[多余来几]?[岁歲]|\b(?:\d{2,3}(?:[ -]?(?:years?|yrs?)[ -]?old|\s*y\.?o\.?|['’]?s)|in (?:her|their|the) (?:early |late |mid[ -]?)?(?:twenties|thirties|forties|fifties|sixties|seventies|eighties|nineties)|middle[ -]aged|elderly|senior woman)\b)/iu.test(prompt))identity=identity.replace('a young adult woman','an adult woman')
  // Only the generated identity yields to explicit eye instructions. The scene and quotations remain untouched.
  const eyeText=prompt.replace(/[“「『][^”」』]*[”」』]|"[^"]*"/gu,' ')
  const directEyes=eyeText.replace(/(?:眼睛|眼部|双眼|双眸)(?:的)?(?:大)?特写|(?:特写|镜头对准)(?:她的)?(?:眼睛|眼部|双眼|双眸)|\b(?:(?:extreme )?close[ -]?up (?:of |on )(?:her |the )?eyes?|eyes? close[ -]?up|eye[ -](?:level|height|contact))\b/giu,' ')
  const coverEyes=!!view&&/(?:眼罩|遮眼|蒙眼|蒙住眼|墨镜|遮(?:住|挡)?(?:了)?(?:双眼|眼睛|双目)|(?:双眼|眼睛|双目).{0,7}(?:挡住|遮住|遮挡)|\b(?:blindfold\w*|eye ?patch|eye ?mask|sunglasses|eyes? (?:hidden|covered|obscured)|cover(?:ing|s)? (?:her |the )?eyes)\b)/iu.test(eyeText)
  const customEyes=!!view&&(view.closed||view.wink||coverEyes||/(?:眼(?:型|形|色|瞳|皮|里|部|睑|眸|睛|神|角)|双眼|双目|异瞳|瞳孔|瞳色|[红紫蓝棕金灰黑银绿粉双猫美]瞳|虹膜|眯眼|瞪眼|笑眼|眼光|眼中|眸色|[红紫蓝棕金灰黑银绿粉]眸|\b(?:squint\w*|eyes?|eyelids?|pupils?|iris(?:es)?(?! (?:embroidery|flowers?|patterns?|motifs?))|catchlights?|gaze)\b)/iu.test(directEyes))
  if(customEyes){
   identity=identity.replace(/\. \((?:a cool indifferent gaze|gently rounded clear eyes)[^()]*:1\.2\), /u,'. ')
   identity=identity.replace(/\. (?:Violet and honey-gold eyes|Cool angular purple-red eyes)(?:, (?:gentle smile|neutral mouth))?\.$/u,'.')
   if(view.wink||coverEyes)identity=identity.replace(', looking at the viewer','').replace(', clean eyeliner','')
  }
  // Keep the chosen shape for white, custom jaws, silhouettes and distant full figures.
  if(classic&&form==='黑'&&view&&view.soften&&!view.otherJaw&&!view.full&&!view.hidden&&!view.rear&&!view.sideOnly&&!view.closed&&!view.multiple&&!view.tailor&&!view.sleeveDress&&(!view.focus||view.focus==='head'||view.focus==='face')&&!/(?:脸型|脸形|面部比例|脸部比例|(?:长|瘦|短|宽|窄|方|削|尖|椭圆|圆|鹅蛋|瓜子|包子|娃娃|菱形|心形|肉|小|大)脸|脸(?:长|圆|宽|短|尖|方|窄|颊|蛋)|下巴|下颌|下颏|下庭|面中|腮部|腮帮|剪影|\b(?:chin|cheeks?|jaw(?:line)?|silhouette|face shape|facial proportions|(?:long|narrow|short|oval|round(?:ed)?|square|pointed|wide|heart.shaped|compact|slim|elongated|sharp) face)\b)/iu.test(prompt)){
   identity=identity.replace('a compact lower face, a short mouth-to-chin distance and a gently rounded chin','(a short oval face with soft cheeks and a short rounded chin:1.14)')
  }
  const sculpt=shapeFace&&view.full
  // A long portrait description can split a single full-body request into a headshot and a figure.
  const simpleFull=sculpt&&!customPerspective&&!hasLighting&&!view.ownExpression&&!view.otherJaw&&
    !/(?:透视|广角|长焦|俯|镜头朝|近大远小|仰视|仰角|低角度|倾斜|鱼眼|高机位|顶角|鸟瞰|上方|上往下|自上而下|顶视|顶拍|斜上|从上面|仰拍|从下|机位|视角|侧视|多角度|多视角|分镜|拼图|拼版|二联|组图|多人|两人|双人|分屏|对照|特写|半身|正背|三视图|转头|头部|表情|眼睛|眼神|眼型|瞳孔|闭目|眼罩|虹膜|改发色|笑容|微笑|下巴|咬唇|\b(?:perspective|foreshorten(?:ed|ing)?|wide[ -]?angle|telephoto|fisheye|lens|zoom|camera angle|downward|upward|tilt(?:ed)?|isometric|angled?|overhead|view from above|from above|top[ -]down|aerial|worm.s eye|bird.s[ -]eye|collage|split screen|diptych|comparison|paired|two (?:women|people|characters)|close[ -]?up|sideways|facing left|faces? right|eyes?|irises?|pupils?|expression|smil\w*|lips?|chin|jawline)\b)/iu.test(prompt)
  if(simpleFull&&identity.includes('. (')){
    identity=identity.split('. (')[0]+'. '+(form==='白'?'Violet and honey-gold eyes, playful smile':'Cool angular purple-red eyes, neutral mouth')+', short soft chin, delicate nose shading.'
  }else if(sculpt)identity=identity.replace('refined simple anime facial features','(sculpted stylized game CG face, subtle nose bridge, small defined nose tip with a soft contact shadow underneath:1.16)')
  // Only the generated identity is edited. Keep the requested scene verbatim.
  const softRender=modern&&!sculpt&&needsSoftPortrait(view,prompt)
  const fill=softRender&&!directed(prompt.replace(/\blight and shadow(?: shaping the (?:figure|subject))?\b|光影塑形/giu,''))
  const nose=softRender&&!/(?:鼻|\b(?:nose|nostrils?|nasal)\b)/iu.test(prompt)
  const lip=softRender&&!/(?:唇|口红|嘴形|嘴型|\b(?:lipstick|lips?|lipgloss)\b)/iu.test(prompt)
  if(softRender){
    const features=['stylized game CG face','gentle volume in the cheeks']
    if(nose)features.push('a softly raised nose bridge','a defined nose tip','two tiny subtle nostrils')
    if(lip)features.push('delicate lips with a small highlight')
    const formHint=view.full?'Softly modeled facial planes':'('+features.join(', ').replace(/, delicate lips/u,' and delicate lips')+':1.23)'
    identity=identity.replace(/refined (?:simple )?anime facial features/u,formHint)
    if(!identity.includes(formHint))identity+=' '+formHint+'.'
    const diffuse=fill&&nose?'(Soft diffused light across her entire face, ambient bounced light beneath her nose:1.11), ':fill?'Gentle diffuse fill, ':''
    identity=diffuse+(view.full?'3D game cutscene. ':'high detail 3D Wuthering Waves cutscene, lustrous individual hair strands, soft ambient occlusion, crisp focus. ')+identity
  }
  if(soft&&form==='白'&&view?.singleStrand)identity=identity.replace(/denia haonvhai [^,]+,/,'pink hair, drill hair,')
  if(view?.plain||view?.simpleChain)identity=identity.replace('blue gem and silver butterfly hair ornament','a turquoise butterfly hairpin at the temple').replace('blue gem','turquoise hair clip at her temple')
  if(form==='白'){
   wf['3'].inputs.text=whiteCondition.negative
   wf['300'].inputs.strength_model=0.3
   wf['301']={"class_type":"LoraLoader","inputs":{"lora_name":"anima\\style\\pure_skin_v1.safetensors","strength_model":0.4,"strength_clip":0.4,"model":["300",0],"clip":["188",1]}}
   for(const nodeId of ['125','126'])wf[nodeId].inputs.model=['301',0]
   for(const nodeId of ['2','3'])wf[nodeId].inputs.clip=['301',1]
  }
  if(cutscene){
   animateCutscene(wf,{prompt,form,view,selected,hasLighting:directed(prompt),customEyes,coverEyes,hints})
   wf[124].inputs.noise_seed=seed
   wf[27].inputs.filename_prefix=outputPrefix+'-final'
   return {wf,mode:'adult-art',canvas:'1088×1512',seed,profile:'adult',engine:'anima',preset:'anima-'+style+'-'+(selected==='clothed'?'clothed-':'figure-')+form}
  }
  const dressUp=!customEyes&&(!soft||form==='黑')&&view?.tailor&&!view.hidden&&!view.otherJaw&&!view.ownExpression&&!view.naturalHands&&!/(?:虹膜|眼色|瞳色|瞳孔|异瞳|眯眼|闭目|眼罩|墨镜|\b(?:eyes|eye(?![ -](?:level|height|contact)\b)|irises?|pupils?|eyepatch|sunglasses)\b)/iu.test(prompt)&&!view.rear&&!view.low&&!view.closed&&!view.full&&!/(?:侧脸|露出肩|薄纱|透明|网纱|镂空|透肤|侧面|\b(?:sheer|lace panel|sleeveless|profile|skin showing|deep neckline|transparent|mesh)\b)/iu.test(prompt)
  const subjectPrefix=simpleFull?'(One adult woman in a single full-length composition, eye level:1.18). ':selected==='nude-figure-study'
    ? 'Classical non-erotic nude figure study of one adult woman. '
    : 'One adult woman wearing the requested outfit. '
  const singleShot=view?.full&&(view.low||view.rear)
  const seamless=view?.plain&&view.tailor?(form==='黑'?'(High-neck cheongsam with an unbroken silk front from throat to waist, diagonal fabric fastenings:1.27). ':'(china dress, chinese clothes, cheongsam, ornamental embroidery on a single continuous high-collar front, traditional diagonal knot closures:1.22), '):''
  if(!dressUp)wf['2'].inputs.text=seamless+(view?.frontalLow?'(Front view from below, one adult woman facing the lens, single full-length composition:1.2). ':singleShot?'':subjectPrefix)+prompt+'. ' +identity+hints+
    ' Wuthering Waves game character illustration. Follow the requested setting, action and framing.'
  else{
    const title=identity.slice(0,identity.indexOf('@skintexture.')+'@skintexture.'.length)
    const face=soft?'(sharp angular eyes with dark pupils and purple-red irises, cool neutral expression:1.2), short gently rounded chin, long black side ribbon, cobalt-blue gradient along the forearms and hands.':form==='白'?'(open violet and honey-gold eyes with dark pupils and clear white catchlights:1.24), small playful smile, rounded cheeks, short soft chin. White butterfly hair bow.':'(sharp angular almond eyes with dark pupils and wine-red irises, cool neutral expression:1.2), short soft chin, long black side ribbon, cobalt-blue gradient along the forearms and hands.'
    const role=title+(soft?' One adult woman, (stylized game CG face:1.13), ':' One adult woman, (anime face:1.16), ')+face+' Long pink hair fading to lavender, two broad spiral curls, linked black paper-doll hairband, turquoise side ornament. '
    wf['2'].inputs.text=role+seamless+prompt+'.'+hints+' (Continuous fabric from collar to hem, a closed front panel with a diagonal line of frog buttons:1.23). In-game Wuthering Waves cutscene, '+(soft?'soft dimensional facial shading, fine silk thread highlights.':'anime face, intricate fabric folds.')
  }
  if(view?.change&&view.longSleeves&&!view.rear&&!view.low&&!view.full){
    wf['2'].inputs.text='(Long sleeves sewn smoothly into the shoulders, fitted set-in sleeves:1.21). '+wf['2'].inputs.text
    wf['3'].inputs.text+=', detached sleeves, spaghetti straps, armbands, fur trim, cold shoulder'
  }
  if(view?.simpleChain){
    wf['3'].inputs.text='(pendant, gemstone pendant, blue gemstone on chest, star pendant, dangling chain at neckline, dangling gemstone, hanging centerpiece, jeweled bodice, chest jewel, dangling body jewelry, gem on chest:1.38), '+wf['3'].inputs.text
  }
  if(view?.noHair||view?.noGem){
   const clean=words=>{
    if(view.noHair)return words.replace(/,\s*(?:linked )?(?:black )?paper-doll hairband|,\s*(?:blue gem(?: and silver(?: butterfly)? hair ornament)?|(?:a )?turquoise (?:butterfly hairpin at the temple|side ornament|hair clip at her temple))| White butterfly hair bow\.|, long black side ribbon/giu,'')
    return words.replace(/blue gem(?: and silver(?: butterfly)? hair ornament)?|(?:a )?turquoise (?:butterfly hairpin at the temple|side ornament|hair clip at her temple)/giu,'silk hair ribbon')
   }
   const start=wf['2'].inputs.text.indexOf(prompt)
   wf['2'].inputs.text=clean(wf['2'].inputs.text.slice(0,start))+prompt+clean(wf['2'].inputs.text.slice(start+prompt.length))
  }
  // Avoid cel-shading defaults on the optional CG preset. User-specified light still wins.
  if(softRender){
    const avoid=['flat face',...(nose?['dot nose','missing nose']:[]),...(lip?['flat lips']:[]),'flat coloring']
    wf[3].inputs.text='('+avoid.join(', ')+':1.23), '+wf[3].inputs.text
    if(fill)wf[3].inputs.text='(dramatic side light, divided face lighting, high contrast shadow'+(nose?', direct sunlight on her nose':'')+':1.2), '+wf[3].inputs.text
  }
  else if(!hasLighting&&shapeFace)wf['2'].inputs.text+=' Soft bounced light, softly modeled facial planes, '+(sculpt?'':'delicate nasal bridge and a small rounded nose tip, ')+'subtle ambient occlusion, cinematic game CG materials.'
  else if(!hasLighting&&singleShot)wf['2'].inputs.text+=' Soft bounced light, restrained two-level anime shading.'
  else if(!hasLighting)wf['2'].inputs.text+=' Even diffuse light across both cheeks, soft bounced light, restrained two-level anime shading.'
  const hasCloseFraming=/(?:大特写|特写|头部占满|脸占满)|\b(?:close[- ]?up|headshot|face fills?|head fills?)\b/iu.test(prompt)
  const lightingNegatives=/^(?:hard cast shadow across nose and cheeks|split lighting|half-dark face|strong side spotlight|harsh highlights|hard cast shadow across the nose and cheeks|dark triangular cheek shadow)$/iu
  const framingNegatives=/^(?:cropped head|head filling the frame)$/iu
  wf['3'].inputs.text=wf['3'].inputs.text.split(', ').filter(term=>
    !(hasLighting&&lightingNegatives.test(term))&&!(hasCloseFraming&&framingNegatives.test(term))).join(', ')
  if(view){
   const suppressed=t=>view.keep.has(t)||view.otherJaw&&['elongated lower face','overly pointed chin'].includes(t)||view.ownExpression&&['broad open smile','open mouth'].includes(t)||view.halo&&t==='halo'||view.mark&&t==='chest sigil'
   const blocked=/^(?:squinting|nearly closed eyes|iris obscured by upper eyelid)$/iu
   const exclusions=wf['3'].inputs.text.split(', ').filter(t=>!suppressed(t)&&!(customEyes&&(blocked.test(t)||/^(?:(?:blue|solid blue|solid cyan|gold) eyes|solid (?:blue|cyan) irises|pink glowing pupils|glowing solid irises|washed-out pupils|oversized eyes)$/iu.test(t))))
   if(dressUp)exclusions.push('open bodice','chest window','corset top','photorealistic face','glossy lips','heavy nose shadow','chest mesh','exposed cleavage','diamond cutout','front cutaway','open collar','costume bib','corset strings','open jacket')
   if(view.plain)exclusions.push('(necklace, jewel chain, long pendant, strings of gems, jeweled bodice, dangling chest ornament, brooch:1.34)')
   if(form==='黑'&&!view.halo)exclusions.push('halo')
   if(form==='黑'&&!view.mark)exclusions.push('chest sigil','floating star')
   const conflicts=t=>view.wantJewel&&/^(?:brooch on chest|chest jewel|necklace|pendant chain|detached choker|neck jewelry|chest pendant|chains?)$/iu.test(t)
   if(view.plain&&form==='白')exclusions.unshift(view.keep.has('chain')?'(necklace, chest jewel, gem necklace, brooch on chest, pendant chain:1.25)':'(chain, necklace, chest jewel, gem necklace, brooch on chest, pendant chain:1.25)','necklace','pendant chain','chest brooch','chest jewel')
   if(view.plain&&view.tailor&&form==='白')exclusions.unshift('(clothing cutout, cleavage cutout, diamond cutout, chest window, mesh bodice, keyhole dress, leotard, layered dress, center slit, bodice opening:1.30)')
   if(view.plain&&form==='黑'&&!view.avoid.includes('necklace'))exclusions.push('necklace','pendant chain','chest brooch','chest jewel')
   if(view.noHair)exclusions.push('hairpin','headband','hair accessory')
   else if(view.noGem)exclusions.push('gemstone hair clip')
   wf['3'].inputs.text=[...new Set([...exclusions,...view.avoid].filter(t=>!conflicts(t)))].join(', ')
  }
  // Constrain accents to positive, explicitly specified outfit and pose cues. Only edit generated text.
  if(soft&&form==='黑'&&dressUp&&view.supportRail){
    wf[2].inputs.text='(Arms down along her sides, both hands on the rail at hip level:1.14). '+wf[2].inputs.text
    wf[3].inputs.text='hands together, clasped fingers, crossed arms, '+wf[3].inputs.text
  }
  if(soft&&form==='白'&&view?.floralPanel){
    wf[2].inputs.text='A single blue jewel set in her butterfly hair clip at the temple. (One-piece uninterrupted fitted satin through the natural waist, uninterrupted diagonal line of embroidered flowers from collar to hip:1.19). '+wf[2].inputs.text
    wf[3].inputs.text='(waist accessories, beaded waist chain, metal waistband, hip jewelry, waist tassel, dangling pendant, decorative waist buckle:1.21), '+wf[3].inputs.text
    wf[2].inputs.text+=' (Continuous fabric from collar to hem, a closed front panel with a diagonal line of frog buttons:1.23).'
    wf[3].inputs.text+=', open bodice, chest window, corset top, chest mesh, exposed cleavage, diamond cutout, front cutaway, open collar, costume bib, corset strings, open jacket'
  }
  if(soft&&form==='白'&&view?.singleStrand){
    const contour=view.wideNeck?', exposed bare collarbones':''
    wf[2].inputs.text='(One snug row of small beads at the base of the neck, continuous unbroken round strand'+contour+':1.30). '+wf[2].inputs.text
    wf[3].inputs.text='(chest tattoo, star-shaped marking, multicolored star, chain between breasts, breast ornament, layered necklaces, strap between breasts, bow at center front:1.32), '+wf[3].inputs.text
  }
  if(soft&&view)wf[188].inputs.strength_model=wf[188].inputs.strength_clip=form==='白'?0.88:0.94
  if(soft&&!customEyes&&!view?.hidden&&!view?.rear&&view?.sleeveDress&&form==='黑'){
    // Keep the model and face cues. The full original-costume trigger can bring back its bow and long pendant.
    const face='masterpiece, best quality, @skintexture. One adult woman, (stylized game CG face:1.13), (sharp angular eyes with dark pupils and purple-red irises, cool neutral expression:1.2), short gently rounded chin, long black side ribbon, cobalt-blue gradient along the forearms and hands. Long pink hair fading to lavender, two broad spiral curls, linked black paper-doll hairband, turquoise side ornament. '
    const cut='(long sleeves, '+view.sleeveDress+', formal dress:1.29), (unbroken silhouette of a tailored evening gown, shoulders covered, continuous sleeves all the way to the wrists:1.20). '
    const cloth=view.brocade?'(matching fabric from the neckline to the cuffs, fine silk brocade:1.17). ':''
    wf[2].inputs.text=face+cut+prompt+'.'+hints+' '+cloth+'In-game Wuthering Waves cutscene, soft dimensional facial shading, fine silk thread highlights.'
    wf[3].inputs.text='(bow, bowtie, chest ribbon, brooch on chest, white bow, ribbon on dress, chest strap, pendant on chest, frilled neckline:1.34), (white sleeves, sleeveless, shawl, bare shoulders, detached cuffs, fur trim, ruffles, thin straps, low neckline:1.22), '+wf[3].inputs.text
    wf[188].inputs.strength_model=wf[188].inputs.strength_clip=0.76
  }
  if(simpleFull)wf[3].inputs.text+=', split screen, diptych, separate headshot, dividing line, high angle, view from above'
  if(balance&&form==='黑')wf[3].inputs.text='(very tall, elongated legs, long torso, long neck:1.17), '+wf[3].inputs.text
  if(balance&&view.evenHem){
    if(form==='黑')wf[188].inputs.strength_model=wf[188].inputs.strength_clip=0.78
    const prefix='(One-piece dress, even hem reaching both kneecaps, uninterrupted skirt panel down to the knees:1.26). '+(view.ankleBoots?'(low ankle boots:1.24). ':'')
    const pos=wf[2].inputs.text.indexOf(prompt)
    if(pos>=0){
      const tail=wf[2].inputs.text.slice(pos+prompt.length).replace(/denia (?:haonvhai|huainvhai) [^,]+,/,'pink hair, drill hair,')
      wf[2].inputs.text=wf[2].inputs.text.slice(0,pos)+prefix+prompt+tail
      wf[3].inputs.text='(high-low skirt, miniskirt, open front skirt, exposed petticoat, floor-length train, cutaway skirt, asymmetrical hem:1.24), (chest bow, neck ribbon, large bow on chest, fur shoulder trim, detached sleeves:1.22), '+(view.ankleBoots?'(bare ankles, ankle ribbons, high heels, strappy shoes:1.22), ':'')+wf[3].inputs.text
    }
  }
  addCheongsam(wf,true,view,form)
  detailComposition(wf,view,form,classic?'soft-cg':style,prompt,extra,hasLighting)
  wf['124'].inputs.noise_seed=seed
  wf['27'].inputs.filename_prefix=outputPrefix+'-final'
  return {wf,mode:'adult-art',canvas:'1088×1512',seed,profile:'adult',engine:'anima',
    preset:'anima-'+style+'-'+(selected==='nude-figure-study'?'figure-':'clothed-')+form}
 }
 if (style === 'base') {
  const { graph: wf } = buildAnimaGraph({
   positive: composition+prompt+condition.suffix+extra,
   negative,
   preset: 'S2', seed, outputPrefix: outputPrefix+'-final',
  })
  addCheongsam(wf,false,view,form)
  detailComposition(wf,view,form,style,prompt,extra)
  if (keepFirst) wf['300']={class_type:'SaveImage',inputs:{images:['8',0],filename_prefix:outputPrefix+'-first'}}
  return {wf,mode:'adult-art',canvas:'1280×1920',seed,profile:'adult',engine:'anima',
    preset:(selected==='nude-figure-study'?'anima-base-figure-':'anima-base-clothed-')+form}
 }
 const raw=fs.readFileSync(new URL('./adult-ordinary-o11-base.json',import.meta.url))
 if(createHash('sha256').update(raw).digest('hex')!==hash)throw Error('艺术照 O11 基线指纹不符。')
 const wf=JSON.parse(raw)
 // 原图谱由上方指纹固定。沿用原正脸配方，保留角色权重。
 wf['52'].inputs.strength_model=0
 wf['52'].inputs.strength_clip=0
 wf['4'].inputs.unet_name='anima-aesthetic-v1.0.safetensors'
 const chenBin=style==='aesthetic-chen-bin'
 if(chenBin){
  wf['203']={class_type:'LoraLoader',inputs:{model:['55',0],clip:['55',1],lora_name:'anima\\style\\Chen bin_Anima.safetensors',strength_model:0.6,strength_clip:0.6}}
  for(const nodeId of ['3','202','100'])wf[nodeId].inputs.model=['203',0]
  for(const nodeId of ['6','7'])wf[nodeId].inputs.clip=['203',1]
 }
 wf['6'].inputs.text=(chenBin?'Chen bin Style, ':'')+composition+prompt+condition.suffix+extra
 wf['7'].inputs.text=negative
 addCheongsam(wf,false,view,form)
  detailComposition(wf,view,form,style,prompt,extra)
 wf['3'].inputs.noise_seed=wf['22'].inputs.seed=seed
 wf['17'].inputs.filename_prefix=outputPrefix+'-final'
 if(keepFirst)wf['300'].inputs.filename_prefix=outputPrefix+'-first'
 else delete wf['300']
 return {wf,mode:'adult-art',canvas:'1280×1920',seed,profile:'adult',engine:'anima',
   preset:(selected==='nude-figure-study'?'adult-figure-':'adult-ordinary-')+form+(chenBin?'-chen-bin':'')}
}
