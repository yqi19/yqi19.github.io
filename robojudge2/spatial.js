// Keep earlier spatial notes readable when exporting older, completed pilot records.
export function spatialText(a){
 if(a?.spatialSentence!=null)return a.spatialSentence
 return a?.spatialReason||a?.segments?.map(d=>d.note).filter(Boolean).join(' ')||''
}
export const spatialReady=a=>!!spatialText(a).trim()
