import CodeEditor from '../CodeEditor';

const sampleLuaCode = `function ThieuLam() 
\tlocal tbOpt = {
\t\t{"Méng Long HuyÒn Ti Ph¸t ®¸i",ThieuLamQuyen},
\t\t{"Tø Kh«ng Hé ph¸p Yªu ®¸i",ThieuLamDao},
\t\t{"Phôc Ma ¤ Kim NhuyÔn §iÒu",ThieuLambong},
\t\t{"KÕt Thóc §èi Tho¹i",No},
\t}
\tCreateNewSayEx("<color=green>Ng­¬i muèn chän m«n ph¸i nµo?<color>", tbOpt)
end

function ThieuLamQuyen() 
\tlocal nSilverCount = CalcEquiproomItemCount(6,1,6489,1)
\tif nSilverCount<1 then
\t\tSay("x­a råi diÔm~!")
\t\treturn 0;
\tend 
\tItemIndex = AddGoldItem(0,3)
\tITEM_SetExpiredTime(ItemIndex, 7200);
\tSyncItem(ItemIndex); 
\tConsumeEquiproomItem(1,6,1,6489,-1)
end`;

export default function CodeEditorExample() {
  const handleContentChange = (content: string) => {
    console.log('Code changed, length:', content.length);
  };

  return (
    <div className="h-96">
      <CodeEditor
        content={sampleLuaCode}
        onContentChange={handleContentChange}
        language="lua"
        filename="thieulam_npc.lua"
        highlightLines={[12, 13]} // Highlight error lines
      />
    </div>
  );
}