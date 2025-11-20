//グローバル変数
let currentPokemonNumber = 1; //たした

export default async function fetchPokemonData(pokemon) {
  try {
    // pokeAPIからデータを取得して変数に格納
    const pokeData = await fetch(
      `https://pokeapi.co/api/v2/pokemon/${pokemon}`
    );

    // ステータスコードが200番台以外の場合はエラーを投げる
    if (!pokeData.ok) {
      throw new Error(
        `エラーが発生しました。ステータスコード: ${pokeData.status}`
      );
    }
    // pokeDataのJSON形式をオブジェクトを変換

    const data = await pokeData.json();
    document.getElementById("pokemonName").textContent = data.name;
    document.getElementById("pokemonImage").src = data.sprites.front_default;
    document.getElementById("pokemonImage").alt = `${data.name}の画像`;
    const types = data.types.map((t) => t.type.name).join(", ");
    document.getElementById("pokemonType").textContent = `タイプ: ${types}`;
    //APIから取得したオブジェクトを処理する項目
    // document.getElementById("pokemonNumber").value = data.id; //たした
    // 入力欄には数値だけを入れる
    document.getElementById("pokemonNumber").value = data.id;

    // 表示欄に No.◯◯ を表示する
    document.getElementById("pokemonIdDisplay").textContent = `No.${data.id}`;

    //ここたした
    currentPokemonNumber = data.id;

    console.log(data);

    //ここまで
  } catch (err) {
    // エラーが発生した場合はcatch()でエラー内容をコンソールに表示
    console.log(err);
    document.getElementById("pokemonName").textContent =
      "ポケモンがみつかりませんでした😿";
    document.getElementById("pokemonImage").src = "";
    document.getElementById("pokemonImage").alt = "";
    document.getElementById("pokemonType").textContent = "";
  }
}

//　ここからが本番です。
// fetch()を使ってpokeAPIからデータを取得できたので、
// 取得したデータをHTMLに反映させていきましょう。
// 例えば、ポケモンの名前や画像、タイプなどを表示することができます。
// さらに、ユーザーがポケモンの名前やIDを入力して検索できるようにすることも可能です。
// これにより、インタラクティブなポケモン図鑑のようなものを作成できます。

// 例えば、ボタンを押すとランダムなポケモンが表示されるようになったり、
// 検索バーに名前やIDを入力して特定のポケモンを表示できるようになったりします。

// そのためにはどんなHTML要素が必要か、どのようにJavaScriptで操作するかを考え、実装していきましょう。

// 進化処理
async function Nextevolve(pokemonNumber) {
  try {
    //speciesRes=種族データのレスポンス
    const speciesRes = await fetch(
      `https://pokeapi.co/api/v2/pokemon-species/${pokemonNumber}`
    );
    if (!speciesRes.ok) throw new Error("種族情報が見つかりませんでした");

    const speciesData = await speciesRes.json(); //speciesData=種族データ
    const evoRes = await fetch(speciesData.evolution_chain.url); //evoRes=進化データ
    if (!evoRes.ok) throw new Error("進化チェーンが見つかりませんでした");

    const evoData = await evoRes.json();
    let current = evoData.chain;

    //繰り返し処理
    while (current) {
      if (current.species.name === speciesData.name) {
        if (current.evolves_to.length > 0) {
          const nextName = current.evolves_to[0].species.name;
          fetchPokemonData(nextName);
        } else {
          alert("これいじょう、しんかしません！");
        }
        break;
      }
      current = current.evolves_to[0];
    }
  } catch (err) {
    console.error("進化情報を取得できませんでした:", err.message);
  }
}

//戻るボタン
function goBack() {
  if (currentPokemonNumber > 1) {
    fetchPokemonData(currentPokemonNumber - 1);
  } else {
    alert("これいじょうもどれません！");
  }
}

//進むボタン
function goForward() {
  if (currentPokemonNumber < 1025) {
    fetchPokemonData(currentPokemonNumber + 1);
  } else {
    alert("これいじょうすすめません！");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  // 初期表示 (ゾロア)
  fetchPokemonData(570);

  // 検索フォーム
  document.getElementById("searchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const number = document.getElementById("pokemonNumber").value;
    if (number) fetchPokemonData(number);
  });

  // ボタン類
  document.getElementById("back").addEventListener("click", goBack);
  document.getElementById("go").addEventListener("click", goForward);
  document
    .getElementById("evolve")
    .addEventListener("click", () => Nextevolve(currentPokemonNumber));
});
