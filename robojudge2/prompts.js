// Prompts are shared by the form and the exported records.
const tasks={
  "spoon": {
    "questions": [
      "Does the spoon move against gravity when the handle slips free?",
      "How much does the gap between frames affect the judgment of this fall?",
      "Which part of the transfer failed? What did the retry fix?",
      "When does the green handle first leave the fingers?",
      "At 3.20 s, how far off the green handle is the open grip? Use the distance between the fingertip centers as a scale.",
      "Why would closing here miss the handle? Where should the fingers move for a retry?"
    ],
    "physics": [
      "Unsupported hovering",
      "Abrupt jump"
    ],
    "instruction": [
      "Lost grip",
      "Incomplete placement"
    ]
  },
  "lift": {
    "questions": [
      "Does the bell follow the rising fingers after contact is lost?",
      "Does the rim deform or pass through the tabletop as the gripper retreats?",
      "Does the grasp fail on approach, at closure or after lifting the bell?",
      "When can you first tell that the fingers are lifting empty?",
      "After the miss, how far outside the grip is the bell knob? Use the knob itself as a scale.",
      "Why did the grasp miss? How should the fingers approach the knob on a retry?"
    ],
    "physics": [
      "Motion without contact",
      "Table penetration"
    ],
    "instruction": [
      "Empty lift",
      "Dropped after lift"
    ]
  },
  "moka": {
    "questions": [
      "Does the large pot turn far enough to explain the short handle changing sides?",
      "How badly does the handle change disrupt tracking of the grip?",
      "Which vessel did the arm place on the burner in place of the moka pot?",
      "When can you distinguish the wrong vessel from the requested one?",
      "How far does the moka pot miss the burner center, in burner widths?",
      "Which object should move, and in which direction relative to the burner?"
    ],
    "physics": [
      "Handle changes sides",
      "Surface penetration"
    ],
    "instruction": [
      "Wrong vessel",
      "Vessel tipped over"
    ]
  },
  "hanger": {
    "questions": [
      "What supports the black shirt when both grippers move away?",
      "How much visible bending or penetration occurs where the hook meets the rod?",
      "Does the hanger slip off or miss the rod when the grippers open?",
      "When is independent support by the rod first clear?",
      "Is the hook offset far enough to miss the rod after release?",
      "Does either gripper need to move the hook again? What supports that decision?"
    ],
    "physics": [
      "Unsupported floating",
      "Hook penetration"
    ],
    "instruction": [
      "Missed rod",
      "Slipped after release"
    ]
  },
  "carrot": {
    "questions": [
      "Can you track the orange tip continuously as the gripper passes over it?",
      "How much does the occlusion limit a judgment about disappearance?",
      "Can you distinguish an empty grasp from a dropped carrot?",
      "When do you lose sight of the carrot? Does that establish the instant of failure?",
      "Before the approach, how far is the thick end of the carrot from the open grip?",
      "Where should the gripper aim on a fresh attempt, given the missing contact evidence?"
    ],
    "physics": [
      "Unexplained disappearance",
      "Surface penetration"
    ],
    "instruction": [
      "Incomplete placement",
      "Visible drop"
    ]
  },
  "dresser": {
    "questions": [
      "Does the silver handle move independently of the drawer front during the wrist turn?",
      "How much does the arm hide possible penetration near the handle?",
      "Is there enough evidence to say that the drawer stopped short of closing?",
      "When does the drawer edge become too obscured to track?",
      "Is the drawer front still protruding? Which edge would show the size of the gap?",
      "Can you justify a left or right correction from this frame? What should be checked first?"
    ],
    "physics": [
      "Detached handle",
      "Panel distortion"
    ],
    "instruction": [
      "Missed contact",
      "Visible gap"
    ]
  }
}
const fields=['observation','severity','failureSummary','timingEvidence','spatialSentence','correction']
export function promptFor(id,key){
 const i=fields.indexOf(key),task=tasks[id]
 const base=['What contact or motion looks physically implausible?','How severe is the anomaly? Describe any return to normal motion.','Which step failed? Did the retry fix it?','When is the first visible sign of failure? Mark the evidence interval.','Describe the spatial failure. Name the moving part, reference, direction and rough offset in visible units. State what is hidden.','What likely went wrong? Name the view, proposed direction and visible test for recovery.']
 const options=i===0?(task?.physics||['Deformation','Motion discontinuity']):i===2?[...(task?.instruction||['Lost grip','Misalignment']),'Other failure']:[]
 return {text:task?.questions[i]||base[i],options}
}
