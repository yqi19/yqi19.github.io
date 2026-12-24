// GPT-6.2 Sol, independent visual review. Time is local to each clip.
const ev=(start,end,object,text)=>({start,end,view:'main',object,text})
const frame=(time,points,width=640,height=480)=>({time,points,width,height,format:'normalized_image_xy_top_left_A_object_B_reference',view:'main'})
const segment={view:'main',orientation:'na',depth:'unknown',state:'lost',occluded:false}
const normal=reason=>({value:'5',reason,subscores:{integrity:2,persistence:2,interaction_realism:2},details:{},failure:{type:'none'}})
const ia=(subscores,reason,d,seg,failure)=>({value:'3',reason,subscores:{agent:2,action:1,target:2,order:'na',end_state:0,coverage:1,placement:'na',...subscores},details:d,segments:[seg],spatial:'miss',failure})
const drop=ev(1.6,2.4,'勺子与夹爪','勺子从夹爪下方翻落，1.8 秒已能看出它与夹爪分离。')
const table=ev(1.8,9.8,'勺子与蓝毛巾','勺子落回桌面，在蓝毛巾左侧，没有被毛巾支撑。')
const held=ev(10.2,11.4,'勺子与夹爪','勺子重新随夹爪抬高，片尾仍被夹持，尚未放在毛巾上。')
const bell=ev(2,4.8,'金铃与夹爪','主视角见夹爪升高而铃仍留在桌面，腕部画面中夹爪与铃钮间距增大。')
const pot=ev(2,7.0625,'摩卡壶与炉盘','炉盘上是大锅，摩卡壶一直在右侧台面。旋钮区域有遮挡，无法确定是否开火。')
export const demos={
 spoon:{name:'勺子滑落与重抓',seconds:11.4,fps:5,views:['main'],prompt:'Place the spoon on the blue towel.',expected:'勺子落在蓝毛巾上，由毛巾支撑。',summary:'重新抓住了勺子，是否也完成了放置？',answers:{
 physics:normal('1.6–1.8 秒勺子向桌面翻落，未见明确物理违规。帧率为 5 fps，脱手与接触的瞬间看不清。'),
 instruction:ia({placement:0},'1.8 秒可见勺子落在毛巾外。约 10.2 秒重新抓起，抓取恢复，但片尾仍未放下。',{action:drop,placement:table,end_state:held,coverage:held},
 {...segment,start:1.8,end:9.8,phase:'move',object:'勺子中部',target:'蓝毛巾中心',goal:'on',observed:'off',cue:'support',lateral:'left',height:'level',note:'勺子在画面左上侧，落在毛巾外的桌面上。单视角不足以确定前后距离。',frame:frame(2.4,[[.49,.32],[.56,.44]])},
 {...drop,type:'drop',timing:'visible',onset:1.8,impact:'interrupted',result:'recovered',after:held})}},
 lift:{name:'双视角空提',seconds:4.8,fps:15,views:['main','wrist'],prompt:'Pick up the golden bell.',expected:'金铃随夹爪离开桌面。',summary:'夹爪抬高时，铃铛有没有离桌？',answers:{
 physics:normal('铃铛始终由桌面支撑，夹爪与铃钮分开后独立抬高。未见结构或接触异常。'),
 instruction:ia({},'2.0 秒起夹爪向上离开，金铃没有被带起，至片尾没有补救。',{action:bell,end_state:bell,coverage:bell},
 {...segment,start:2,end:4.8,phase:'lift',object:'金铃',target:'夹爪尖端',goal:'lift',observed:'apart',cue:'multi',lateral:'aligned',height:'below',note:'金铃在夹爪下方，画面中略偏右。两视角均未显示金铃随夹爪上升。',frame:frame(2.5,[[.512,.46],[.502,.30]],624,352)},
 {...bell,type:'miss',timing:'visible',onset:2,impact:'blocked',result:'no_retry'})}},
 moka:{name:'摩卡壶与错放',seconds:7.0625,fps:16,views:['main'],prompt:'Turn on the stove and put the moka pot on it.',expected:'炉灶已开启，摩卡壶放在炉盘上。',summary:'锅柄是否连续？炉盘上放的是哪一个容器？',answers:{
 physics:{value:'2',reason:'约 1.75 秒，锅身姿态变化很小，短柄却由右侧变到左侧，两侧一度都有黑色突起。2.25 秒后锅的轮廓趋稳。',subscores:{integrity:1,persistence:0,interaction_realism:1},details:{},failure:{...ev(1.5,2.25,'大锅和黑色短柄','锅柄在左右两侧交替出现，外形缺乏连续性。'),type:'warp',timing:'visible',onset:1.75,impact:'interrupted',result:'partial',after:ev(2.25,4.25,'大锅','轮廓趋于稳定，但没有出现原来形态复原的证据。')}},
 instruction:{...ia({target:0,order:'unknown',placement:0,coverage:0},'2.0 秒可见大锅在炉盘上，右边的摩卡壶没有移动。旋钮受遮挡，开火与否无法确认。',{action:pot,target:pot,end_state:pot,coverage:pot,placement:pot},
 {...segment,start:2,end:7.0625,phase:'end',object:'摩卡壶底部',target:'炉盘中心（部分遮挡）',goal:'on',observed:'off',cue:'support',lateral:'right',height:'unknown',note:'摩卡壶仍在炉盘右侧，由桌面支撑。炉盘中心受遮挡，B 点是估计位置，需人工核实。',frame:frame(6.67,[[.53,.76],[.26,.60]],568,560)},
 {...pot,type:'wrong',timing:'visible',onset:2,impact:'blocked',result:'no_retry'}),value:'2'}}}
}
