#!/usr/bin/env python3
"""Generates /index.html (the game picker) from the GAMES table below.
Static output; GitHub Pages serves it as-is. Run: python3 picker/tools/build_index.py"""
import json, html, os, subprocess
from datetime import datetime
from zoneinfo import ZoneInfo
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TZ = ZoneInfo('America/New_York')
PICKER_VERSION = '20261130b'

def git_meta(game_id):
    """Commit count and last-updated date (America/New_York) for a game folder."""
    n = int(subprocess.check_output(
        ['git', 'rev-list', '--count', 'HEAD', '--', game_id], cwd=ROOT).decode().strip())
    raw = subprocess.check_output(
        ['git', 'log', '-1', '--format=%cI', '--', game_id], cwd=ROOT).decode().strip()
    dt = datetime.fromisoformat(raw).astimezone(TZ)
    return n, dt.strftime('%Y-%m-%d')


# id, href, new, rows, focus(object-position), EN, JA
GAMES = [
 dict(id='strand-dancer', new=True, cat='act', pos='50% 50%',
  en=('Strand Pro Dancer','Longboard dancing arcade','Carve, cross-step and pop down the beach path from Venice to Santa Monica. Chain dance lines, kicktail tricks and manuals into big combos, fill the Special meter and beat six goals in a two-minute run, or free skate out onto the pier.'),
  ja=('ストランド・プロダンサー','ロングボードダンス・アーケード','ベニスからサンタモニカへ、海沿いの道をカーブ、クロスステップ、ポップで駆け抜けよう。ダンスライン、テール技、マニュアルをつないで大コンボ。2分で6つの目標に挑戦するか、桟橋まで自由に滑ろう。')),
 dict(id='merry-christmas', new=True, cat='puz', pos='50% 50%',
  en=('Merry Christmas!','Holiday presents to shake and unwrap','The whole gang sings and dances around the tree, then everyone brings you a present. Shake your phone to hear what is inside, then tap or swipe to unwrap it.'),
  ja=('メリークリスマス！','ふって開けるクリスマスプレゼント','みんながツリーのまわりで歌っておどったあと、ひとりずつプレゼントを持ってきてくれます。スマホをふって中の音を聞いて、タップかスワイプで開けよう。')),
 dict(id='outer-space-jam', new=True, cat='act', pos='50% 45%',
  en=('Outer Space Jam','Chilled synthwave rail shooter','A relaxed Panzer Dragoon-style rail shooter under a neon synthwave sky. Hold to lock onto several enemies, release a volley of curved homing lasers, charge Nova, and cruise through stages or Endless Jam. Turn on AR Sky Camera to use the real night sky behind you as the background, with gyro aiming when you allow it.'),
  ja=('アウタースペースジャム','のんびりシンセウェイヴ・レールシューター','ネオンのシンセウェイヴの空を飛ぶ、ゆったりしたパンツァードラグーン風レールシューター。長押しで複数の敵をロックオンし、はなすと曲がるホーミングレーザーを一斉発射。ノヴァをためて、ステージやエンドレスジャムを飛ぼう。ARスカイカメラをオンにすると、本物の夜空が背景になり、許可すればジャイロで照準を動かせます。')),
 dict(id='tactics-advance', new=True, cat='adv', pos='50% 50%',
  en=('Honeyvale Tactics Advance','Tactical job-system RPG','A pixel-art tactical RPG on isometric battlefields. Take clan missions at the pub, deploy Pinco, Biscuit, Mr Bean, Asmon, Kaise and friends, obey the Arbiter Laws for bonus Arbiter Points, learn jobs and abilities with AP, shop for gear, and let Auto-Battle fight for you at 1x, 2x or 3x speed.'),
  ja=('ハニーヴェイル タクティクス アドバンス','ジョブシステム戦術RPG','ドット絵のアイソメトリック戦術RPG。パブでクランのミッションを受け、ピンコ、ビスケット、ミスター・ビーン、アズモン、カイセたちを出撃させよう。アービターのロウを守ってアービターポイントをため、APでジョブとアビリティを覚え、ショップで装備をそろえ、オートバトルで1倍・2倍・3倍速の戦いを楽しもう。')),
 dict(id='lanza-vii', new=True, cat='adv', pos='50% 50%',
  en=('LANZA VII: Reactor One','PS1-style first mission JRPG','A low-poly PS1-era JRPG demo of the first mission: ride the train into Sector 1 Station with Asmon, Pinco and Pooh, fight through the reactor gate, halls and catwalks, battle with ATB gauges, Magic, Items and flashing Limit Breaks, toggle WAIT/ACTIVE and 1x/2x speed, set the bomb, defeat the giant Guard Scorpion, and escape before the 3-minute countdown hits zero.'),
  ja=('LANZA VII：壱号炉','PS1風ファーストミッションRPG','ローポリのPS1時代風JRPGで、最初のミッションをプレイ。アズモン、ピンコ、プーと列車で壱番街駅へ乗りこみ、リアクターのゲートや通路、キャットウォークを進もう。ATBゲージ、まほう、アイテム、点滅するリミット技で戦い、ウェイト/アクティブや1倍/2倍速を切りかえ、爆弾をセットして巨大なガードスコーピオンを倒し、3分のカウントダウンがゼロになる前に脱出しよう。')),
 dict(id='chrono-lanza', new=True, cat='adv', pos='50% 45%',
  en=('Chrono Lanza','16-bit time-travel RPG','A crisp 16-bit SNES-style first chapter: explore the sunlit Honeyvale Grand Fair, try the Test of Strength bell and Soda Chug, meet Kaise, and ride Pooh\'s Telepod through a swirling time gate to 600 AD. Fight seamless on-map battles in Trucewood Forest and the cathedral, unleash Cyclone, Flame Toss and Dual Techs like Fire Whirl and X-Strike, toggle 1x/2x speed or AUTO, and face the Iron Chancellor to rescue Kaise.'),
  ja=('クロノ・ランザ','16ビット時空旅行RPG','くっきりした16ビットSNES風の第1章。日差しのハニーヴェイル大博覧会を歩き、ちからくらべの鐘とソーダ早飲みに挑戦し、カイセと出会い、プーのテレポッドから時のゲートへ。600年のトルースウッドの森と大聖堂でマップ上そのままのバトルを戦い、サイクロンやフレイムトス、ファイアワールやクロススラッシュなどの連携技をくり出し、1倍/2倍速やAUTOを切りかえて、アイアン・チャンセラーを倒しカイセを救い出そう。')),
 dict(id='card-fighters', new=True, cat='adv', pos='50% 45%',
  en=('LANZA Card Fighters','Arcade card clash RPG','Modern 2D arcade-illustrated take on Neo Geo Pocket card dueling! Collect 108 LANZA vs NEON fighter and Action cards starring Pinco, Pooh, Mr Bean, Asmon, Kaise, Mogu Mogu, Dark Kermit, Mr Pooping and Bronny, conquer 6 arcade venues for Venue Coins, pull 5-SP United Attacks with anime cut-ins, open Booster Packs, trade dupes at the Card Trader, and watch the animated Anime OP Intro.'),
  ja=('LANZA カードファイターズ','アーケードカード対戦RPG','名作携帯機カード対戦を現代の2Dアニメ画風で完全再現！ピンコ、プー、ミスター・ビーン、アズモン、カイセ、モグモグ、ダーク・カーミット、プーピング、ブロニーら全108種のLANZA vs NEONカードを集め、6つの会場でコインを獲得し、5SP合体攻撃カットインやショップ、カードトレーダー、アニメOPを楽しもう。')),
 dict(id='aegis-cross', new=True, cat='adv', pos='50% 45%',
  en=('Aegis Cross','Fantasy card hunt RPG','Hunt glowing silhouettes with a touch sniper scope across four fantasy biomes, collect 45 painted Guardians featuring Paladin Pinco, Golden Sovereign Pooh, Emerald Knight Mr Bean, Ashblade Asmon, Kaise, Bronny, Pooping, Kermit and Mogu Mogu, fuse cards to unlock skills, boost stats with Magic Stones, and battle in Quests and the Grand Coliseum.'),
  ja=('イージス・クロス','ファンタジー狩猟カードRPG','4つの幻想フィールドでスナイパースコープを操り60秒ハント！聖騎士ピンコ、黄金王プー、翠玉騎士ミスター・ビーン、灰刃アズモン、カイセ、ブロニー、プーピング、カーミット、モグモグなど全45体のガーディアンを集め、合成と魔石で育成し、クエストと大コロシアムを制覇しよう。')),
 dict(id='mommybean', new=True, cat='puz', pos='50% 50%',
  en=('Mr Bean Fitness: Mommy Edition','Pregnancy & postpartum fitness','Coach Mr Bean plans safe 5-15 minute workouts for trying to conceive, every week of pregnancy and recovery after birth, and adapts them to how you felt last time. Guided player, breathing and labour prep, contraction timer, week-by-week baby guide, postpartum core and pelvic floor programme, workout builder, weekly schedule, meal plans with recipes and a grocery list, plus a baby bath-time game. Not medical advice.'),
  ja=('ミスター・ビーン・フィットネス：ママ編','妊活・妊娠中・産後のエクササイズ','コーチのミスター・ビーンが、妊活・妊娠の週数ごと・産後の回復に合わせて安全な5〜15分のセッションを作り、前回の感想に合わせて調整します。ガイド付きプレーヤー、呼吸とお産の準備、陣痛タイマー、週ごとの赤ちゃんガイド、産後の体幹・骨盤底プログラム、オリジナルメニュー作成、週間スケジュール、献立・レシピ・買い物リスト、沐浴ゲームつき。医療アドバイスではありません。')),
 dict(id='powerbean', new=True, cat='puz', pos='50% 50%',
  en=('Power Bean Fitness','Foot & calf trainer','Coach Mr Bean guides daily foot, ankle and calf workouts on a split balance board. 10-day injury programs, a guided player, effort and pain feedback that adjusts your level, weekly schedule and streaks, balance tests, progress rings and a physio summary. Not medical advice.'),
  ja=('パワービーン・フィットネス','足とふくらはぎのトレーナー','コーチのミスター・ビーンが、スプリット・バランスボードを使った毎日の足・足首・ふくらはぎトレーニングをガイド。10日間の症状別プログラム、ガイド付きプレーヤー、きつさと痛みでレベルを自動調整、週間スケジュールと連続記録、バランステスト、進捗リング、理学療法士向けサマリー。医療アドバイスではありません。')),
 dict(id='driftwood', new=True, cat='adv', pos='50% 50%',
  en=('Driftwood Days','Cozy island life','Start a new life on a tiny island in real time with Mr Bean, Baby Bean, Pinco, Bronny, Mogu Mogu and grumpy Asmon. Shake trees, fish, catch bugs, dig fossils, craft DIY recipes, fill the museum, grow and cross-breed flowers, pay off your tent and decorate your home.'),
  ja=('ドリフトウッド・デイズ','のんびり島ぐらし','ミスター・ビーン、ベビー・ビーン、ピンコ、ブロニー、モグモグ、ちょっと気むずかしいアズモンと、小さな島でリアルタイムの島ぐらし。木をゆすって、魚つり、虫とり、化石ほり、DIYでクラフト、博物館に寄贈、花の交配、テントのローンを返して家をかざろう。')),
 dict(id='honeytrails', new=True, cat='adv', pos='50% 50%',
  en=('Honey Trails','Walk-and-catch adventure','Walk your real neighborhood or explore with a joystick. Find Pinco, Pooh, Mr Bean and 49 more pals on the map, flick honey jars to befriend them, spin Hive Stops, hatch eggs and beat Asmon at boss parties.'),
  ja=('ハニートレイル','歩いて集めるアドベンチャー','近所を歩いても、スティックで探検してもOK。ピンコ、プー、ミスター・ビーンなど52のなかまをマップで見つけて、ハニージャーを投げてなかよくなろう。ハイブストップ、タマゴ、アズモンとのボスバトルも。')),
 dict(id='pincopop', new=True, cat='puz', pos='50% 50%',
  en=('PincoPop','Short clips','Swipe through an endless feed of short clips starring Pinco, Pooh, Mr Bean and friends: Tokyo and LA holiday events, Sawtelle and LA café picks, a Mr Bean live stream from Yoyogi Park, local scone and lunch reviews, Baby Bean, comedy, parenting, makeup, pregnancy tips and English/Japanese lessons, in styles from ASMR to anime and silent film. Swipe sideways between sections, search and browse everything in Explore, and find your saved and liked clips in your collection.'),
  ja=('ピンコポップ','ショート動画','ピンコ、プー、ミスター・ビーンたちのショート動画を次々スワイプ。東京とLAのホリデーイベント、ソーテルやLAのカフェ紹介、代々木公園からのビーンのライブ配信、近所のスコーン＆ランチ紹介、ベビー・ビーン、お笑い、子育て、メイク、マタニティ、英語・日本語レッスン。ASMRやアニメ風、サイレント映画風など色々なスタイルで。横スワイプでセクション移動、「発見」で検索・一覧、保存・いいねした動画はコレクションで見られます。')),
 dict(id='pincopoohsnap', new=True, cat='adv', pos='50% 50%',
  en=('Pinco Pooh Snap','Photo safari','Ride the Snap Buggy through Venice, Tokyo, Maui and more. Toss money and apples, blow the whistle and catch your friends doing something amazing.'),
  ja=('ピンコ・プー・スナップ','フォト・サファリ','スナップバギーでベニス、東京、マウイへ。お金やりんごを投げ、笛を吹いて、友だちのすごい瞬間を撮影しよう。')),
 dict(id='heavystitch', new=True, cat='act', pos='50% 50%',
  en=('Heavy Stitch','Mech action','Bolt neon parts onto Pinco, Pooh and Mr Bean, drift and slash through ten story missions, pull gacha banners and survive the zombie Dead Zone.'),
  ja=('ヘビー・スティッチ','メック・アクション','ピンコ・プー・ミスター・ビーンにネオンパーツを装着。ドリフトと斬撃で10のミッションを戦い、ガチャを回して、ゾンビのデッドゾーンを生き残れ。')),
 dict(id='blockhaven', new=True, cat='adv', pos='50% 50%',
  en=('Blockhaven','Voxel adventure RPG','Mine, build and quest from Honeyvale to a blocky Santa Monica pier and Venice boardwalk. 16 quests, five bosses.'),
  ja=('ブロックヘイブン','ボクセル・アドベンチャーRPG','ハニーヴェイルから、ブロックでできたサンタモニカの桟橋とベニスの遊歩道へ。16のクエストと5体のボスが待っている。')),
 dict(id='unstitched', cat='adv', pos='50% 50%',
  en=('The Unstitched Kingdom','Story action RPG','A handmade kingdom is coming apart at the seams. Gather a party and mend six stitched-together worlds.'),
  ja=('ほどけた王国','ストーリー・アクションRPG','手づくりの王国がほころび始めた。仲間を集めて、6つの世界を縫い直そう。')),
 dict(id='hordes', cat='act', pos='50% 50%',
  en=('Honey Hordes','Survivor action','Something hungry is marching on Honeyvale. Keep moving, grab the shiny bits and survive the swarm.'),
  ja=('ハニーホード','サバイバー・アクション','おなかをすかせた大群がハニーヴェイルに迫る。動き続けて、キラキラを集めて、生き残れ。')),
 dict(id='kingdom', cat='puz', pos='50% 50%',
  en=('Honeyvale Defense','Tower defense','Build archers, mages and barracks along the road and hold the line against goblins, ghosts and trolls.'),
  ja=('ハニーヴェイル・ディフェンス','タワーディフェンス','道ぞいに弓兵・魔法使い・兵舎を建てて、ゴブリンやおばけ、トロルから村を守ろう。')),
 dict(id='tilemaster', cat='puz', pos='50% 50%',
  en=('Tile Master','Tile-matching puzzle',"Pooh's money-matching puzzle. Tap three of a kind to clear the stack before the tray fills up."),
  ja=('タイルマスター','タイル合わせパズル','プーのお金合わせパズル。トレイがいっぱいになる前に、同じタイルを3つそろえよう。')),
 dict(id='punchout', cat='act', pos='50% 40%',
  en=("Pooh's Punch Out",'Pixel boxing','From broke to champ. Read the tells, dodge, and counter your way up the ladder.'),
  ja=('プーのパンチアウト','ピクセル・ボクシング','ビンボーからチャンピオンへ。クセを読んで、かわして、カウンターで勝ち上がれ。')),
 dict(id='pinco', cat='puz', pos='50% 50%',
  en=('Pinco Pretty Princess','Dress-up & dance party','Style an outfit for the theme, strut the runway, and unlock dance-party movies.'),
  ja=('ピンコ・プリティ・プリンセス','きせかえ&ダンスパーティー','テーマに合わせてコーデして、ランウェイを歩いて、ダンスパーティーのムービーを集めよう。')),
 dict(id='secret', cat='puz', pos='50% 50%', secret=True,
  en=('Secret Project','Password required',"Something is waiting behind the pumpkin. You'll need the password."),
  ja=('シークレット・プロジェクト','パスワードが必要','かぼちゃの向こうで、なにかが待っている。パスワードを知っているなら……')),
 dict(id='beanrpg', cat='adv', pos='50% 50%',
  en=('Mr Bean RPG','Adventure RPG','Explore the town, the park and the dungeon with Mr Bean. Collect, battle and fill your journal.'),
  ja=('ミスター・ビーンRPG','アドベンチャーRPG','ミスター・ビーンと町・公園・ダンジョンを冒険。集めて、戦って、ずかんを埋めよう。')),
 dict(id='venice', cat='act', pos='50% 50%',
  en=('Venice Beach Survivor','Arcade survivor','Hit the boardwalk at sunset and outlast the chaos with a crew of beach locals.'),
  ja=('ベニスビーチ・サバイバー','アーケード・サバイバー','夕暮れのボードウォークで、ビーチの仲間たちとカオスを生きのびろ。')),
 dict(id='space', cat='puz', pos='50% 50%',
  en=('Mr Bean & Pooh: Space','Space maze','Mr Bean and Pooh drift through a maze among the stars. Find the way out.'),
  ja=('ミスター・ビーン&プー:スペース','スペース迷路','ミスター・ビーンとプーが星空の迷路へ。出口を見つけよう。')),
 dict(id='turf', cat='act', pos='50% 50%',
  en=('Turf Splat','Paintball FPS',"Paint the block in your crew's colors. Claim turf, splat rivals, hold the neighborhood."),
  ja=('ターフ・スプラット','ペイントボールFPS','街をチームの色に塗りかえろ。なわばりを広げて、ライバルをスプラット。')),
 dict(id='mossheart', cat='act', pos='50% 50%',
  en=('Mossheart','Forest FPS','Pick a side, forest spirits or the Ironworks, and fight for the sunlit grove.'),
  ja=('モスハート','森のFPS','森の精霊か、鉄工団か。陣営を選んで、光の森をかけて戦え。')),
 dict(id='gladiator', cat='adv', pos='50% 50%',
  en=('Noodlus Maximus','Gladiator RPG','From slave to Champion of Rome. Fight in the arena, gather a party and win your freedom.'),
  ja=('ヌードラス・マキシマス','剣闘士RPG','奴隷からローマの王者へ。闘技場で戦い、仲間を集め、自由を勝ち取れ。')),
]
ROWS = [
 ('all',  'All games',                 'すべてのゲーム', None),
 ('adv',  'Adventures & RPGs',         'アドベンチャー&RPG', 'adv'),
 ('act',  'Action & shooters',         'アクション&シューター', 'act'),
 ('puz',  'Puzzle, strategy & party',  'パズル・ストラテジー・パーティー', 'puz'),
]
UI = {
 'en': dict(play='Play', open_secret='Unlock', newb='New', jump='Jump back in', last='Last played',
            lang='日本語', lang_label='Switch to Japanese', hint='Swipe the rows · tap a tile twice to play',
            pw_title='Secret Project', pw_sub='Enter the password', pw_wrong='Wrong password', pw_open='Open', pw_cancel='Cancel',
            skip='Skip to games', count='20 games',
            tab_home='Home', tab_all='All Games', tabs_label='Pages',
            sort_featured='Featured', sort_az='A–Z', sort_recent='Recent', sort_label='Sort games',
            search='Search games', search_ph='Search games', no_match='No games match that search'),
 'ja': dict(play='あそぶ', open_secret='ひらく', newb='NEW', jump='つづきから', last='さいごにあそんだ',
            lang='English', lang_label='英語に切り替え', hint='横にスワイプ · タイルを2回タップであそぶ',
            pw_title='シークレット・プロジェクト', pw_sub='パスワードを入力', pw_wrong='パスワードがちがいます', pw_open='ひらく', pw_cancel='キャンセル',
            skip='ゲーム一覧へ', count='20タイトル',
            tab_home='ホーム', tab_all='すべてのゲーム', tabs_label='ページ',
            sort_featured='おすすめ', sort_az='名前順', sort_recent='更新順', sort_label='並び替え',
            search='ゲームをさがす', search_ph='ゲームをさがす', no_match='一致するゲームがありません'),
}
E = html.escape

def tile(g, row, first_secret):
    t, genre, _ = g['en']
    sid = ' id="secretTile"' if first_secret else ''
    cls = 'tile' + (' is-secret' if g.get('secret') else '')
    badge = f'<span class="badge" data-i18n="newb">New</span>' if g.get('new') else ''
    return (f'<a class="{cls}"{sid} href="{g["id"]}/" data-game="{g["id"]}" data-row="{row}">'
            f'<img src="picker/tiles/{g["id"]}.webp" alt="" loading="lazy" decoding="async" width="640" height="360">'
            f'<span class="tile-shade"></span>{badge}'
            f'<span class="tile-text"><span class="tile-title" data-t="{g["id"]}">{E(t)}</span>'
            f'<span class="tile-genre" data-g="{g["id"]}">{E(genre)}</span></span></a>')

def build():
    rows_html = []
    secret_done = False
    for rid, en, ja, cat in ROWS:
        items = [g for g in GAMES if cat is None or g['cat'] == cat]
        tiles = []
        for g in items:
            fs = g.get('secret') and not secret_done
            if fs: secret_done = True
            tiles.append(tile(g, rid, fs))
        rows_html.append(
          f'<section class="row" data-rowid="{rid}" aria-labelledby="h-{rid}">'
          f'<h2 class="row-title" id="h-{rid}" data-i18n-row="{rid}">{E(en)}</h2>'
          f'<div class="row-wrap"><button class="row-nav prev" type="button" aria-label="Scroll left" tabindex="-1">‹</button>'
          f'<div class="track" role="list">{"".join(tiles)}</div>'
          f'<button class="row-nav next" type="button" aria-label="Scroll right" tabindex="-1">›</button></div></section>')
    first = GAMES[0]
    metas = {g['id']: git_meta(g['id']) for g in GAMES}
    def game_payload(g):
        rev, updated = metas[g['id']]
        return dict(id=g['id'], new=bool(g.get('new')), secret=bool(g.get('secret')), pos=g['pos'],
                    en=g['en'], ja=g['ja'], rev=rev, updated=updated)
    data = dict(games=[game_payload(g) for g in GAMES],
                rows={rid: dict(en=en, ja=ja) for rid, en, ja, _ in ROWS}, ui=UI)
    page = TEMPLATE
    r0, u0 = metas[first['id']]
    def fmt_en(n, iso):
        months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split()
        y, m, d = iso.split('-')
        word = 'revision' if n == 1 else 'revisions'
        return f"{n} {word} · Last updated {months[int(m)-1]} {int(d)}, {y}"
    rep = {
      '%%ROWS%%': ''.join(rows_html),
      '%%DATA%%': json.dumps(data, ensure_ascii=False, separators=(',', ':')),
      '%%T%%': E(first['en'][0]), '%%G%%': E(first['en'][1]), '%%D%%': E(first['en'][2]),
      '%%ID%%': first['id'],
      '%%META%%': E(fmt_en(r0, u0)),
      '%%VER%%': PICKER_VERSION,
    }
    for k, v in rep.items(): page = page.replace(k, v)
    open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(page)
    print('wrote index.html', len(page), 'bytes')

TEMPLATE = r'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#0b0c0f">
<title>LANZAGAMES</title>
<link rel="icon" href="picker/favicon.svg" type="image/svg+xml">
<link rel="preload" href="picker/fonts/sora-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="picker/fonts/inter-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="picker/picker.css?v=%%VER%%">
<script id="pickerData" type="application/json">%%DATA%%</script>
<script>(function(){try{if(localStorage.getItem('picker_page')==='all')document.documentElement.classList.add('start-all')}catch(e){}})();</script>
</head>
<body>
<a class="skip" href="#rows" data-i18n="skip">Skip to games</a>
<header class="top" id="topBar">
  <a class="brand" href="./" aria-label="LANZAGAMES">
    <svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2.5 27.7 9.25v13.5L16 29.5 4.3 22.75V9.25Z" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><path d="M16 10.2 21 13.1v5.8L16 21.8l-5-2.9v-5.8Z" fill="currentColor"/></svg>
    <span class="brand-word"><span class="brand-name">LANZAGA</span><span class="brand-sub">MES</span></span>
  </a>
  <nav class="tabs" id="tabs" role="tablist" data-i18n-aria="tabs_label" aria-label="Pages">
    <button class="tab" id="tabHome" type="button" role="tab" aria-selected="true" aria-controls="pageHome" data-page="home" data-i18n="tab_home">Home</button>
    <button class="tab" id="tabAll" type="button" role="tab" aria-selected="false" aria-controls="pageAll" data-page="all" data-i18n="tab_all">All Games</button>
  </nav>
  <button class="lang" id="langBtn" type="button" lang="ja" aria-label="Switch to Japanese">日本語</button>
</header>

<div class="pager-view" id="pagerView">
<div class="pager" id="pager">
<div class="page page-home" id="pageHome" role="tabpanel" aria-labelledby="tabHome">
<main>
<section class="hero" id="hero" aria-live="polite">
  <div class="hero-media" aria-hidden="true">
    <img class="hero-poster" id="heroPoster" alt="" style="object-position:50% 50%">
    <video class="hero-video" id="vA" muted playsinline preload="none" disablepictureinpicture></video>
    <video class="hero-video" id="vB" muted playsinline preload="none" disablepictureinpicture></video>
  </div>
  <div class="hero-scrim" aria-hidden="true"></div>
  <div class="hero-body">
    <p class="hero-eyebrow"><span class="badge hero-new" id="heroNew" data-i18n="newb">New</span><span id="heroGenre">%%G%%</span></p>
    <h1 class="hero-title" id="heroTitle">%%T%%</h1>
    <p class="hero-desc" id="heroDesc">%%D%%</p>
    <div class="hero-actions">
      <a class="btn-play" id="heroPlay" href="%%ID%%/" data-game="%%ID%%"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg><span id="heroPlayLabel" data-i18n="play">Play</span></a>
      <p class="hero-meta" id="heroMeta">%%META%%</p>
    </div>
  </div>
  <div class="hero-progress" aria-hidden="true"><span id="heroBar"></span></div>
</section>

<script>
(function(){
  var D=JSON.parse(document.getElementById('pickerData').textContent);
  var ids=D.games.map(function(g){return g.id});
  var q='';
  try{q=new URLSearchParams(location.search).get('start')||''}catch(e){}
  var id=(q&&ids.indexOf(q)>=0)?q:null;
  if(!id){
    var prev=null;
    try{prev=sessionStorage.getItem('picker_start')}catch(e){}
    var pool=ids.filter(function(x){return x!==prev});
    if(!pool.length)pool=ids;
    id=pool[Math.floor(Math.random()*pool.length)];
    try{sessionStorage.setItem('picker_start',id)}catch(e){}
  }
  window.__pickerStart=id;
  var g=null;
  for(var i=0;i<D.games.length;i++)if(D.games[i].id===id)g=D.games[i];
  if(!g)return;
  var lang='en';
  try{lang=localStorage.getItem('picker_lang')||lang}catch(e){}
  if(lang!=='ja')lang='en';
  var t=g[lang]||g.en;
  var poster=document.getElementById('heroPoster');
  if(poster){
    poster.src='picker/posters/'+id+'.webp';
    if(g.pos)poster.style.objectPosition=g.pos;
  }
  document.getElementById('heroTitle').textContent=t[0];
  document.getElementById('heroGenre').textContent=t[1];
  document.getElementById('heroDesc').textContent=t[2];
  var play=document.getElementById('heroPlay');
  play.href=id+'/';play.dataset.game=id;
  var lab=document.getElementById('heroPlayLabel');
  if(lab)lab.textContent=D.ui[lang][g.secret?'open_secret':'play'];
  var newb=document.getElementById('heroNew');
  if(newb)newb.hidden=!g.new;
  var meta=document.getElementById('heroMeta');
  if(meta){
    var n=g.rev||0, p=(g.updated||'').split('-');
    if(p.length===3){
      if(lang==='ja')meta.textContent='改訂'+n+'回 · 最終更新 '+p[0]+'年'+parseInt(p[1],10)+'月'+parseInt(p[2],10)+'日';
      else {
        var MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
        meta.textContent=n+' '+(n===1?'revision':'revisions')+' · Last updated '+MONTHS[parseInt(p[1],10)-1]+' '+parseInt(p[2],10)+', '+p[0];
      }
    }
  }
})();
</script>

<div class="rows" id="rows">
  <section class="row" id="continueRow" hidden aria-labelledby="h-cont">
    <h2 class="row-title" id="h-cont" data-i18n="jump">Jump back in</h2>
    <div class="row-wrap"><div class="track" id="continueTrack" role="list"></div></div>
  </section>
  %%ROWS%%
</div>
<footer class="foot"><span data-i18n="count">17 games</span> · LANZAGAMES</footer>
</main>
</div>

<div class="page page-all" id="pageAll" role="tabpanel" aria-labelledby="tabAll">
  <div class="all-tools">
    <div class="all-chips" id="allChips" role="group" data-i18n-aria="sort_label" aria-label="Sort games">
      <button class="chip on" type="button" data-sort="featured" data-i18n="sort_featured">Featured</button>
      <button class="chip" type="button" data-sort="az" data-i18n="sort_az">A–Z</button>
      <button class="chip" type="button" data-sort="recent" data-i18n="sort_recent">Recent</button>
    </div>
    <label class="all-search">
      <span class="vh" data-i18n="search">Search games</span>
      <input id="allSearch" type="search" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" data-i18n-ph="search_ph" placeholder="Search games">
    </label>
  </div>
  <div class="all-grid" id="allGrid"></div>
  <p class="all-empty" id="allEmpty" hidden data-i18n="no_match">No games match that search</p>
  <footer class="foot"><span data-i18n="count">17 games</span> · LANZAGAMES</footer>
</div>
</div>
</div>

<div id="spGate" class="gate" role="dialog" aria-modal="true" aria-labelledby="spTitle" style="display:none">
  <div class="gate-card">
    <img class="gate-art" src="picker/posters/secret.webp" alt="">
    <div class="gate-body">
      <h2 id="spTitle" data-i18n="pw_title">Secret Project</h2>
      <label for="spPw" data-i18n="pw_sub">Enter the password</label>
      <input id="spPw" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go">
      <div id="spErr" class="gate-err" role="alert"></div>
      <button id="spGo" class="btn-play gate-go" type="button" data-i18n="pw_open">Open</button>
      <button id="spX" class="gate-cancel" type="button" data-i18n="pw_cancel">Cancel</button>
    </div>
  </div>
</div>

<script src="picker/picker.js?v=%%VER%%" defer></script>
</body>
</html>
'''
if __name__ == '__main__':
    build()
