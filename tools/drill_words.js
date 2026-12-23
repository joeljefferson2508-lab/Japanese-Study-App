// Checks that the English of every practice sentence mentions the people, places and things in its Japanese, which
// catches frames whose <parts> are numbered in the wrong order. Run after drills_build.js: node tools/drill_words.js
global.window = global; require(__dirname + '/../data/drills.js');
const W = { 先生: /teacher|doctor|professor/i, 学生: /student/i, 友達: /friend/i, 子供: /child|kid/i, 田中さん: /Tanaka/, 山田さん: /Yamada/, 学校: /school/i, 図書館: /library/i, 公園: /park/i, 駅: /station/i, 銀行: /bank/i, 肉: /meat/i, 魚: /fish/i, 野菜: /vegetable/i, りんご: /apple/i, 昨日: /yesterday/i, 明日: /tomorrow/i, 今日: /today|this|tonight/i, 毎日: /every ?day|daily/i, 車: /car|drive/i, バス: /bus/i, 電車: /train/i, 財布: /wallet/i, 映画: /movie|film/i, 音楽: /music/i, 本: /book/i, 猫: /cat/i, 犬: /dog/i, 弟: /brother/i, 妹: /sister/i, 母: /mother|mom/i, 父: /father|dad|doctor/i, 部長: /manager|boss|head/i, 会社: /company|work|office|firm/i, 日本語: /Japanese/, 英語: /English/, 漢字: /kanji|character/i, 宿題: /homework/i, 薬: /medicine|pill/i, 傘: /umbrella/i, 雪: /snow/i, 雨: /rain/i, 窓: /window/i, ドア: /door/i, 電気: /light|electric/i, 手紙: /letter/i, 写真: /photo|picture/i, 電話: /call|phone/i, 山: /mountain|climb/i, 海: /sea|ocean|beach/i, 料理: /cook|dish|food/i, 店: /shop|store|restaurant|place|café/i, 荷物: /bag|luggage|package|parcel|things/i, 約束: /promise|appointment|agreed|plan/i, 仕事: /job|work/i, 部屋: /room/i, 家: /home|house/i, 靴: /shoe/i };
const plain = s => s.replace(/\{([^|}]+)\|[^}]+\}/g, '$1').replace(/[[\]]/g, ''); let bad = 0;
for (const id in window.DRILLS) for (const e of window.DRILLS[id].e) {
  let s = plain(e[0]); const miss = [];
  for (const w of Object.keys(W).sort((a, b) => b.length - a.length)) { const own = s.replace(/お?山田|日本人?|本当|本物|本棚|一本|二本|三本|何本|本ある|家族|大家|作家|画家|音楽家|料理人|電車|日本語|大学生|留学生|駐車|自転車|魚屋|本屋|閉店|店員|店長|商店|会社員|山道|山本|お店の人/g, x => x === w ? x : '＿'); if (own.includes(w) && !W[w].test(e[1])) miss.push(w); if (own.includes(w)) s = s.split(w).join('＿'); }
  if (miss.length && (e[5] || process.argv.includes('-a'))) { bad++; console.log(`${id}: ${plain(e[0])} | ${e[1]} (${miss.join(' ')})`); }
}
console.log(bad + ' to look at.');
