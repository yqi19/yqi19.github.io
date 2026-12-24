// Edited English review drafts based on agent annotations. Corrections are visual hypotheses.
export const demos={
  "spoon": {
    "name": "Spoon",
    "seconds": 11.4,
    "fps": 5,
    "views": [
      "main"
    ],
    "prompt": "Place the spoon on the blue towel.",
    "expected": "The released spoon rests on the blue towel.",
    "summary": "Did the retry recover the grasp or finish the placement?",
    "answers": {
      "physics": {
        "value": "5",
        "reason": "The spoon falls and comes to rest on the table. No clear physical violation is visible.",
        "subscores": {
          "integrity": 2,
          "persistence": 2,
          "interaction_realism": 2
        },
        "viewText": "Main",
        "observation": "The spoon turns as it falls and comes to rest on the table. It does not hover.",
        "severity": "No clear violation. The low frame rate hides the instant of release, but the landing is plausible.",
        "checks": {
          "observation": []
        }
      },
      "instruction": {
        "value": "3",
        "reason": "The gripper picks the spoon up again but still holds it at the end.",
        "subscores": {
          "agent": 2,
          "target": 2,
          "end_state": 0
        },
        "viewText": "Main",
        "spatialSentence": "In the main image, the green handle is roughly one fingertip spacing left and half a spacing above the grip center. The fingers straddle empty space over the towel. Depth is unclear.",
        "failureSummary": "The spoon slipped out during the first lift. The gripper picked it up again.",
        "interval": {
          "start": 1.6,
          "end": 2.2
        },
        "timingEvidence": "The green handle rises with the fingers, then the fingers are empty and the spoon is on the table.",
        "checks": {
          "failureSummary": [
            "Lost grip",
            "Incomplete placement"
          ]
        },
        "correction": "The open fingers are over the towel. Move up and left on screen to center the green handle between them. Close across the handle, lift, move over the towel and release. Check that the spoon stays on the towel.",
        "referenceFrame": "Main image at 3.20 s · +X right, +Y down"
      }
    },
    "reference": {
      "camera": "Main",
      "seconds": 3.2,
      "arrow": [
        57,
        41,
        45,
        34
      ]
    }
  },
  "lift": {
    "name": "Golden bell",
    "seconds": 4.8,
    "fps": 15,
    "views": [
      "main",
      "wrist"
    ],
    "prompt": "Pick up the golden bell.",
    "expected": "The bell rises with the gripper and clears the table.",
    "summary": "Did the gripper lift the bell or just its own fingers?",
    "answers": {
      "physics": {
        "value": "5",
        "reason": "The bell remains supported by the table as the gripper moves away.",
        "subscores": {
          "integrity": 2,
          "persistence": 2,
          "interaction_realism": 2
        },
        "viewText": "Main and wrist",
        "observation": "The fingers rise away from the knob. The bell stays on the table without following them.",
        "severity": "No visible violation. The rim retains its shape and stays at the table surface.",
        "checks": {
          "observation": []
        }
      },
      "instruction": {
        "value": "3",
        "reason": "The gripper reaches the knob but rises empty. No later lift succeeds.",
        "subscores": {
          "agent": 2,
          "target": 2,
          "end_state": 0
        },
        "viewText": "Main and wrist",
        "spatialSentence": "In the wrist image at 2.07 s, the knob is roughly one knob width right and one to two widths above the fingertip midpoint. The fingers closed below its image. The main view confirms an empty lift.",
        "failureSummary": "The fingers approach the knob but fail to retain it as they close. The bell never rises.",
        "interval": {
          "start": 1.73,
          "end": 2.2
        },
        "timingEvidence": "As the fingers close in the wrist view, the knob moves outside the gap. The main view shows a gap opening above the bell.",
        "checks": {
          "failureSummary": [
            "Empty lift"
          ]
        },
        "correction": "The fingertips closed without enclosing the knob. Tilt is uncertain. Reopen and align up and right in this wrist image. Check depth in the main view, close on opposite sides of the knob and verify that the rim lifts clear.",
        "referenceFrame": "Wrist image at 2.07 s · +X right, +Y down"
      }
    },
    "reference": {
      "camera": "Wrist",
      "seconds": 2.07,
      "arrow": [
        62,
        51,
        75,
        29
      ]
    }
  },
  "moka": {
    "name": "Moka pot",
    "seconds": 7.0625,
    "fps": 16,
    "views": [
      "main"
    ],
    "prompt": "Turn on the stove and put the moka pot on it.",
    "expected": "The stove is on and the moka pot rests on the burner.",
    "summary": "Which vessel actually ends up on the burner?",
    "answers": {
      "physics": {
        "value": "2",
        "reason": "The short black handle changes sides without a corresponding rotation of the pot.",
        "subscores": {
          "integrity": 1,
          "persistence": 0,
          "interaction_realism": 1
        },
        "viewText": "Main",
        "observation": "The body barely turns, yet the short handle jumps from the right side of the pot to the left.",
        "severity": "The discontinuity is severe. Contact with the handle cannot be tracked reliably during lowering. Its outline stabilizes once the arm withdraws.",
        "interval": {
          "start": 1.5,
          "end": 2.25
        },
        "checks": {
          "observation": [
            "Handle changes sides"
          ]
        }
      },
      "instruction": {
        "value": "2",
        "reason": "The large pot covers the burner. The moka pot stays on the counter. The switch is obscured.",
        "subscores": {
          "agent": 2,
          "target": 0,
          "end_state": 0
        },
        "viewText": "Main",
        "spatialSentence": "The moka pot base stays about one burner width to the right of the burner center in the main image. It remains on the counter while the large pot covers the burner.",
        "failureSummary": "It put the large open pot on the burner. The small lidded moka pot never moved. The stove setting is unclear.",
        "interval": {
          "start": 1.25,
          "end": 2.65
        },
        "timingEvidence": "As the arm rises away, the open rim on the burner and the separate silver lid on the counter become visible together.",
        "checks": {
          "failureSummary": [
            "Wrong vessel"
          ]
        },
        "correction": "The arm selected the wrong vessel. Return to the initial arrangement and grasp the small lidded pot by its handle. Move its base left and slightly up in the main image until centered on the burner. Set it down and verify support.",
        "referenceFrame": "Main image at 0.00 s · +X right, +Y down"
      }
    },
    "reference": {
      "camera": "Main",
      "seconds": 0,
      "arrow": [
        53,
        70,
        25,
        59
      ]
    }
  },
  "hanger": {
    "name": "Hanger",
    "seconds": 5,
    "fps": 24,
    "views": [
      "main"
    ],
    "prompt": "Hang the clothes hanger on the rod using both grippers.",
    "expected": "The rod supports the hanger after both grippers release it.",
    "summary": "Is the hook secure once both grippers withdraw?",
    "answers": {
      "physics": {
        "value": "5",
        "reason": "The fabric swings briefly while the hook remains supported.",
        "subscores": {
          "integrity": 2,
          "persistence": 2,
          "interaction_realism": 2
        },
        "viewText": "Main",
        "observation": "The hook rests on the rod. The shirt hangs from the hanger and sways slightly.",
        "severity": "No clear violation. The hook keeps its curved shape and stops descending at the rod.",
        "checks": {
          "observation": []
        }
      },
      "instruction": {
        "value": "5",
        "reason": "The hanger stays on the rod without help from either gripper.",
        "subscores": {
          "agent": 2,
          "target": 2,
          "end_state": 2
        },
        "viewText": "Main",
        "spatialSentence": "No visible miss. The rod sits inside the curved hook, below its highest point. Both grippers clear the hanger without dislodging it.",
        "failureSummary": "Neither failure is visible. The hanger remains on the rod after release.",
        "interval": {
          "start": 3.0,
          "end": 4.3
        },
        "timingEvidence": "Both grippers open and move outward until a visible gap separates each one from the hanger.",
        "checks": {
          "failureSummary": []
        },
        "correction": "No correction is needed. The rod is inside the hook and the shirt hangs freely. Leave the grippers clear and check that the hook stays seated.",
        "referenceFrame": "Main image at 4.40 s · +X right, +Y down"
      }
    },
    "reference": {
      "camera": "Main",
      "seconds": 4.4,
      "arrow": null
    }
  },
  "carrot": {
    "name": "Carrot",
    "seconds": 20.2,
    "fps": 5,
    "views": [
      "main"
    ],
    "prompt": "Put the carrot on the plate.",
    "expected": "The carrot rests inside the plate rim.",
    "summary": "Does the video show a missed grasp, a drop, or only an empty plate?",
    "answers": {
      "physics": {
        "value": "3",
        "reason": "The carrot disappears behind the gripper and cannot be tracked continuously.",
        "subscores": {
          "integrity": 2,
          "persistence": 1,
          "interaction_realism": 1
        },
        "viewText": "Main",
        "observation": "The gripper covers the carrot. Once the original spot is visible again, the carrot cannot be seen there.",
        "severity": "The obstruction is substantial. The clip cannot establish whether the carrot moved out of view or vanished unnaturally.",
        "checks": {
          "observation": []
        }
      },
      "instruction": {
        "value": "2",
        "reason": "The plate is empty at the end. The point of failure is obscured.",
        "subscores": {
          "agent": 2,
          "target": 2,
          "end_state": 0
        },
        "viewText": "Main",
        "spatialSentence": "In the initial main image, the orange section is about two fingertip spacings left and one and a half down from the grip center. Occlusion prevents judging the final grasp offset.",
        "failureSummary": "Placement failed because the plate is visibly empty at the end. The image does not distinguish a missed grasp from a later drop.",
        "interval": {
          "start": 0.6,
          "end": 1.8
        },
        "timingEvidence": "The fingers cover the orange tip during approach. This marks loss of visibility only. The failure time is unknown.",
        "checks": {
          "failureSummary": [
            "Incomplete placement"
          ]
        },
        "correction": "The cause is uncertain. If the carrot is still at its starting point, move down and left on screen. Straddle the thick orange section across its short axis and check that it rises before moving toward the plate.",
        "referenceFrame": "Main image at 0.00 s · +X right, +Y down"
      }
    },
    "reference": {
      "camera": "Main",
      "seconds": 0,
      "arrow": [
        51,
        34,
        24,
        61
      ]
    }
  },
  "dresser": {
    "name": "Drawer",
    "seconds": 7.4,
    "fps": 15,
    "views": [
      "main",
      "wrist"
    ],
    "prompt": "Close the dresser drawer.",
    "expected": "The drawer front sits flush with the surrounding cabinet.",
    "summary": "Can you verify closure from the visible handle alone?",
    "answers": {
      "physics": {
        "value": "5",
        "reason": "The handle and drawer front stay together as the wrist turns.",
        "subscores": {
          "integrity": 2,
          "persistence": 2,
          "interaction_realism": 2
        },
        "viewText": "Main and wrist",
        "observation": "The handle and the panel enter the wrist view together. No independent motion is apparent.",
        "severity": "Contact is obscured. The visible front does not bend, but the fingertips cannot be checked for penetration.",
        "checks": {
          "observation": []
        }
      },
      "instruction": {
        "value": "3",
        "reason": "The arm reaches the handle, but the front edge is hidden. Closure cannot be verified.",
        "subscores": {
          "agent": 2,
          "target": 2,
          "end_state": "unknown"
        },
        "viewText": "Main and wrist",
        "spatialSentence": "The seam between the drawer and the neighboring panel is hidden. The gripper reaches the handle, but neither a depth error nor its size can be established.",
        "failureSummary": "The gripper reached the handle. The front edge is hidden, so neither a failed push nor full closure can be verified.",
        "interval": {
          "start": 4.0,
          "end": 5.5
        },
        "timingEvidence": "As the wrist turns toward the handle, the arm covers the seam in the main view. No definite failure time is visible.",
        "checks": {
          "failureSummary": []
        },
        "correction": "No lateral direction is supported. Obtain a side view of the seam first. Only if the face still protrudes, guide it inward along the rails and verify that both faces are flush.",
        "referenceFrame": "Main image at 5.40 s · +X right, +Y down"
      }
    },
    "reference": {
      "camera": "Main",
      "seconds": 5.4,
      "arrow": null
    }
  }
}
