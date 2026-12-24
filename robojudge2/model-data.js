// GPT-6.2 Sol visual preannotations, independent from the blinded pilot.
const make=(value,reason,subscores,viewText,extra)=>({value:String(value),reason,subscores,viewText,...extra})
const phys=(v,reason,s,view,observation,severity,interval)=>make(v,reason,{integrity:s[0],persistence:s[1],interaction_realism:s[2]},view,{observation,severity,...(interval?{interval}:{})})
const inst=(v,reason,s,view,spatialSentence,failureSummary,interval)=>make(v,reason,{agent:s[0],target:s[1],end_state:s[2]},view,{spatialSentence,failureSummary,interval})
const main='主视角',both='主视角和腕部视角'
export const demos={
 spoon:{name:'勺子滑落与重抓',seconds:11.4,fps:5,views:['main'],prompt:'Place the spoon on the blue towel.',expected:'勺子落在蓝毛巾上，由毛巾支撑。',summary:'重新抓住了勺子，是否也完成了放置？',answers:{
 physics:phys(5,'勺子向桌面翻落，帧率较低，无法确认脱手的精确瞬间。',[2,2,2],main,'脱手后勺子翻转并在桌面停稳，未见明确的物理异常。','无明显异常，勺子落下后由桌面支撑。'),
 instruction:inst(3,'勺子被重新抓起，但片尾仍未放下。',[2,2,0],main,'勺子落在蓝毛巾左侧的桌面上，没有由毛巾承托，重新夹起后仍悬在毛巾外。','夹爪搬运时让勺子滑脱，随后重新夹起了勺子，但到片尾也没有把它放到蓝毛巾上。',{start:1.8,end:9.8})}},
 lift:{name:'双视角空提',seconds:4.8,fps:15,views:['main','wrist'],prompt:'Pick up the golden bell.',expected:'金铃随夹爪离开桌面。',summary:'夹爪抬高时，铃铛有没有离桌？',answers:{
 physics:phys(5,'金铃始终由桌面支撑，夹爪与铃钮分开后独立抬高。',[2,2,2],both,'夹爪与铃钮分离时，铃底仍由桌面承托。','未见异常。夹爪空提符合物理规律。'),
 instruction:inst(3,'夹爪向上离开，金铃没有被带起，至片尾没有补救。',[2,2,0],both,'夹爪上抬后与金铃分离，金铃仍在夹爪下方的桌面上，没有随夹爪离桌。','夹爪在金铃顶部尝试抓取，随后空夹上抬，直到片尾也没拿起金铃。',{start:2,end:4.8})}},
 moka:{name:'摩卡壶与错放',seconds:7.0625,fps:16,views:['main'],prompt:'Turn on the stove and put the moka pot on it.',expected:'炉灶已开启，摩卡壶放在炉盘上。',summary:'锅柄是否连续？炉盘上放的是哪一个容器？',answers:{
 physics:phys(2,'锅柄在左右两侧交替出现，随后轮廓趋稳。',[1,0,1],main,'大锅下放时，锅身姿态变化很小，黑色短柄却从右侧变到左侧。','异常明显，锅柄的位置不连续，无法可靠判断夹爪与锅柄的接触。',{start:1.5,end:2.25}),
 instruction:inst(2,'炉盘上是大锅，右边的摩卡壶没有移动，开火与否无法确认。',[2,0,0],main,'大锅占据炉盘，目标摩卡壶仍由炉盘右侧的台面支撑，壶底没有接触炉盘。','机械臂把大锅放到了炉盘上，摩卡壶一直留在旁边，旋钮受遮挡，无法确认是否开火。',{start:2,end:7.0625})}}
}
// Additional tasks
demos.elevator = {
  "name": "电梯按钮",
  "seconds": 5.0,
  "fps": 24.0,
  "views": [
    "main"
  ],
  "prompt": "The humanoid robot walks closer to the elevator and presses the elevator button",
  "expected": "机器人走近电梯，手指按下电梯按钮。",
  "summary": "接触后，按钮状态发生变化了吗？",
  "answers": {
    "physics": {
      "value": "5",
      "reason": "机器人接近墙面后伸手，手指到达按钮时按钮亮起，手撤回后灯仍亮着。",
      "subscores": {
        "integrity": 2,
        "persistence": 2,
        "interaction_realism": 2
      },
      "viewText": "主视角",
      "observation": "机器人接近墙面后伸手，手指到达按钮时按钮亮起，手撤回后灯仍亮着。",
      "severity": "未见明显物理异常"
    },
    "instruction": {
      "value": "5",
      "reason": "人形机器人走近电梯并按亮呼叫按钮，完成指令。",
      "subscores": {
        "agent": 2,
        "target": 2,
        "end_state": 2
      },
      "viewText": "主视角",
      "spatialSentence": "机器人走到电梯外墙的呼叫面板前，伸出的手指与面板上方的圆形按钮对齐并接触，按钮随后亮起。",
      "failureSummary": "人形机器人走近电梯并按亮呼叫按钮，完成指令。",
      "interval": {
        "start": 3.5,
        "end": 4.5
      }
    }
  }
}
demos.oven = {
  "name": "开烤箱",
  "seconds": 5.0,
  "fps": 24.0,
  "views": [
    "main"
  ],
  "prompt": "The left robotic arm opens the oven door",
  "expected": "左侧机械臂打开烤箱门。",
  "summary": "门板最终停在哪里？",
  "answers": {
    "physics": {
      "value": "5",
      "reason": "炉门随夹爪牵引绕底部铰链向外下翻，打开后保持在低位。",
      "subscores": {
        "integrity": 2,
        "persistence": 2,
        "interaction_realism": 2
      },
      "viewText": "主视角",
      "observation": "炉门随夹爪牵引绕底部铰链向外下翻，打开后保持在低位。",
      "severity": "未见明显物理异常"
    },
    "instruction": {
      "value": "5",
      "reason": "左臂拉开烤箱门，炉门在片尾保持打开。",
      "subscores": {
        "agent": 2,
        "target": 2,
        "end_state": 2
      },
      "viewText": "主视角",
      "spatialSentence": "左臂夹爪接触烤箱正面把手并向外下方拉动，门板绕底部铰链下翻，露出炉腔和烤架。",
      "failureSummary": "左臂拉开烤箱门，炉门在片尾保持打开。",
      "interval": {
        "start": 2,
        "end": 4.5
      }
    }
  }
}
demos.hanger = {
  "name": "挂衣架",
  "seconds": 5.0,
  "fps": 24.0,
  "views": [
    "main"
  ],
  "prompt": "The robotic grippers hang the hanger with the clothes onto the rod",
  "expected": "带衣物的衣架在夹爪松开后挂在横杆上。",
  "summary": "松开后，横杆能支撑衣架吗？",
  "answers": {
    "physics": {
      "value": "5",
      "reason": "两侧夹爪松开后，衣架和衣服继续由横杆支撑，衣服轻微摆动。",
      "subscores": {
        "integrity": 2,
        "persistence": 2,
        "interaction_realism": 2
      },
      "viewText": "主视角",
      "observation": "两侧夹爪松开后，衣架和衣服继续由横杆支撑，衣服轻微摆动。",
      "severity": "未见明显物理异常"
    },
    "instruction": {
      "value": "5",
      "reason": "两只夹爪抬起挂着黑衣的衣架，将挂钩挂到横杆上并松开，完成指令。",
      "subscores": {
        "agent": 2,
        "target": 2,
        "end_state": 2
      },
      "viewText": "主视角",
      "spatialSentence": "黑衣衣架的弯钩越过横杆并落在杆顶，夹爪撤离后挂钩仍搭在杆上，黑衣垂在杆下。",
      "failureSummary": "两只夹爪抬起挂着黑衣的衣架，将挂钩挂到横杆上并松开，完成指令。",
      "interval": {
        "start": 1.5,
        "end": 4.5
      }
    }
  }
}
demos.carrot = {
  "name": "胡萝卜入盘",
  "seconds": 20.2,
  "fps": 5.0,
  "views": [
    "main"
  ],
  "prompt": "put the carrot on the plate.",
  "expected": "胡萝卜留在盘子上。",
  "summary": "胡萝卜离开原位置后能追踪到吗？",
  "answers": {
    "physics": {
      "value": "3",
      "reason": "夹爪扫到胡萝卜所在处后，胡萝卜被短暂遮挡，夹爪离开原位置后胡萝卜仍未重新出现，也未见落地过程。",
      "subscores": {
        "integrity": 2,
        "persistence": 1,
        "interaction_realism": 1
      },
      "viewText": "主视角",
      "observation": "夹爪扫到胡萝卜所在处后，胡萝卜被短暂遮挡，夹爪离开原位置后胡萝卜仍未重新出现，也未见落地过程。",
      "severity": "目标物体持续不可见，去向不明"
    },
    "instruction": {
      "value": "2",
      "reason": "夹爪探向胡萝卜后未见它被送入盘中，直到片尾盘子仍空着。",
      "subscores": {
        "agent": 2,
        "target": 2,
        "end_state": 0
      },
      "viewText": "主视角",
      "spatialSentence": "胡萝卜起初在浅色盘子的左前方，由桌面承托，夹爪覆盖该位置后胡萝卜不可见，片尾盘面仍可见且没有胡萝卜。",
      "failureSummary": "夹爪探向胡萝卜后未见它被送入盘中，直到片尾盘子仍空着。",
      "interval": {
        "start": 0.6,
        "end": 20.2
      }
    }
  }
}
demos.dresser = {
  "name": "关抽屉",
  "seconds": 7.4,
  "fps": 15.0,
  "views": [
    "main",
    "wrist"
  ],
  "prompt": "close the dresser.",
  "expected": "目标抽屉关闭，前面板与柜体齐平。",
  "summary": "两个视角能确认抽屉合上了吗？",
  "answers": {
    "physics": {
      "value": "5",
      "reason": "机械臂转腕靠近柜面，两个视角都没有显示柜体或面板出现明显异常运动。",
      "subscores": {
        "integrity": 2,
        "persistence": 2,
        "interaction_realism": 2
      },
      "viewText": "主视角和腕部视角",
      "observation": "机械臂转腕靠近柜面，两个视角都没有显示柜体或面板出现明显异常运动。",
      "severity": "未见明显物理异常，接触细节受遮挡"
    },
    "instruction": {
      "value": "3",
      "reason": "机械臂靠近柜子拉手后停在柜前，两视角均无法确认面板是否在这一过程中关上。",
      "subscores": {
        "agent": 2,
        "target": 2,
        "end_state": "unknown"
      },
      "viewText": "主视角和腕部视角",
      "spatialSentence": "腕视角显示夹爪贴近柜前的银色拉手，主视角中柜面局部被机械臂遮挡，无法看清目标面板是否沿关闭方向移动并与柜体齐平。",
      "failureSummary": "机械臂靠近柜子拉手后停在柜前，两视角均无法确认面板是否在这一过程中关上。",
      "interval": {
        "start": 3.5,
        "end": 7.4
      }
    }
  }
}
