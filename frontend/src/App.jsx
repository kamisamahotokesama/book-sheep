/**
 * =============================================================================
 * Book Sheep フロントエンドのメインファイル（App.jsx）
 * -----------------------------------------------------------------------------
 * React を使ってアプリの全6画面（トップ・条件入力・おすすめ結果・ログイン・
 * 管理者メニュー・書誌情報管理）と、URLに応じた画面切り替え（ルーティング）、
 * バックエンド（Spring Boot）とのAPI通信をまとめて定義している。
 * =============================================================================
 */

// React の基本機能（フック）を読み込む
// - useState  : 画面内のデータ（入力値・検索結果・ログイン状態など）を記憶・更新する
// - useEffect : 画面が表示されたタイミングや値が変わったタイミングで処理（API通信など）を自動実行する
import { useState, useEffect } from 'react';

// ページ遷移（URLに応じた画面の切り替え）を実現する React Router の部品を読み込む
import {
  BrowserRouter, // アプリ全体でURLルーティングを有効にする大枠
  Routes,        // 複数の Route（URLと画面の対応表）をまとめる枠
  Route,         // 「このURLならこの画面を表示する」という1件分のルール
  Link,          // ページ全体を再読み込みせずに別画面へ移動するリンク
  useNavigate,   // ボタンクリックなどの処理の中からプログラムで画面移動させる機能
  useLocation,   // 前の画面から渡されたデータ（state）を受け取る機能
  Navigate       // 条件に応じて別URLへ自動転送（リダイレクト）する部品
} from 'react-router-dom';

// バックエンド（http://localhost:8080）と HTTP 通信（GET / POST / DELETE）を行うためのライブラリ
import axios from 'axios';

// このアプリ専用のデザイン（スタイルシート）を読み込む
import './App.css';

// =============================================================================
// 1. トップページ（URL: /）
// アプリを開いたときに最初に表示される案内画面
// =============================================================================
function TopPage() {
  return (
    <main className="card top-card">
      {/* アプリのキャッチコピーと紹介文エリア */}
      <div className="top-hero">
        <div className="sheep-icon">🐑📖</div>
        <h2 className="top-subtitle">今日の天気と気分にぴったりの1冊を</h2>
        <p className="top-desc">
          「Book Sheep」は、今の天気やあなたの気分に合わせて、<br />
          特別な1冊をご提案する選書アプリです。<br />
          まだ出会ったことのない物語とのひとときをお楽しみください。
        </p>
      </div>

      {/* 各画面へ移動するメインボタンエリア */}
      <div className="top-actions">
        <Link to="/select" className="submit-btn link-btn">
          📖 本を探しにいく（条件入力へ）
        </Link>
        <Link to="/login" className="secondary-btn link-btn">
          🔑 管理者ログインはこちら
        </Link>
      </div>
    </main>
  );
}

// =============================================================================
// 2. 条件入力画面（URL: /select）
// ユーザーが「天気」と「気分」を選んでおすすめ本を検索する画面
// =============================================================================
function SelectPage() {
  // プログラムから結果画面（/result）へ移動するための関数を取得
  const navigate = useNavigate();

  // ユーザーが選択中の天気・気分を保持する state（初期値は未選択の空文字）
  const [weather, setWeather] = useState('');
  const [mood, setMood] = useState('');

  // 画面にボタンとして並べる選択肢の一覧
  const weathers = ['晴れ', '曇り', '雨'];
  const moods = [
    '嬉しい・ありがとう',
    'むかつく・イライラ',
    '悲しい・つらい',
    '楽しい・ハッピー'
  ];

  // 「見つける」ボタン押下時：選んだ天気・気分を state に乗せて結果画面へ移動する
  const handleSearch = () => {
    navigate('/result', { state: { weather, mood } });
  };

  return (
    <main className="card">
      <h2 className="section-title">今日の天気と気分を教えてください</h2>
      <p className="select-hint">
        ※どちらか片方だけでも探せます。何も選ばずに進むと「司書のおすすめ本」をご紹介します。
      </p>

      {/* 天気の選択ボタン群（同じボタンをもう一度押すと選択解除されるトグル動作） */}
      <div className="selector-group">
        <label>今日の天気は？（任意）</label>
        <div className="button-row">
          {weathers.map((w) => (
            <button
              key={w}
              type="button"
              className={weather === w ? 'chip active' : 'chip'}
              onClick={() => setWeather((prev) => (prev === w ? '' : w))}
            >
              {w}
            </button>
          ))}
        </div>
      </div>

      {/* 気分の選択ボタン群（同じボタンをもう一度押すと選択解除されるトグル動作） */}
      <div className="selector-group">
        <label>今の気分は？（任意）</label>
        <div className="button-row">
          {moods.map((m) => (
            <button
              key={m}
              type="button"
              className={mood === m ? 'chip active' : 'chip'}
              onClick={() => setMood((prev) => (prev === m ? '' : m))}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* 未選択か選択済みかに応じてボタンの文言を切り替える */}
      <button type="button" className="submit-btn" onClick={handleSearch}>
        {!weather && !mood ? '📚 司書のおすすめ本を見る' : '📖 運命の1冊を見つける'}
      </button>

      <div className="nav-footer">
        <Link to="/" className="back-link">← トップページへ戻る</Link>
      </div>
    </main>
  );
}

// =============================================================================
// 3. おすすめ本紹介画面（URL: /result）
// バックエンドAPIへ条件を送信し、提案された1冊の詳細を表示する画面
// =============================================================================
function ResultPage() {
  // SelectPage から navigate で渡された天気・気分を取り出す（直接開いた場合は空文字）
  const location = useLocation();
  const weather = location.state?.weather || '';
  const mood = location.state?.mood || '';

  // APIから受け取ったおすすめ書籍データ・読み込み中フラグ・エラーメッセージ
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // 画面表示時（または条件変更時）にバックエンドのおすすめ選書APIを呼び出す
  useEffect(() => {
    const fetchRecommend = async () => {
      setLoading(true);
      setError('');
      try {
        // GET /api/books/recommend?weather=...&mood=... を実行
        const res = await axios.get('http://localhost:8080/api/books/recommend', {
          params: { weather, mood }
        });
        setBook(res.data);
      } catch (err) {
        console.error(err);
        setError('本の取得に失敗しました。バックエンドが起動しているか確認してください。');
      } finally {
        // 成功・失敗に関わらず読み込み中表示を終了する
        setLoading(false);
      }
    };
    fetchRecommend();
  }, [weather, mood]);

  // 選ばれた条件の組み合わせに合わせて、上部のバッジに表示する文言を決める
  const badgeText =
    weather && mood
      ? `${weather} × ${mood} のおすすめ`
      : weather
      ? `天気「${weather}」の日のおすすめ`
      : mood
      ? `気分「${mood}」のときのおすすめ`
      : '📚 司書のおすすめ本';

  return (
    <main className="card">
      {/* 通信中・エラー時のメッセージ表示 */}
      {loading && <p className="loading-msg">ぴったりの本を探しています...</p>}
      {error && <p className="error-msg">{error}</p>}

      {/* 本のデータが取得できたら詳細カードを表示 */}
      {!loading && book && (
        <section className="result-box">
          <span className="badge">{badgeText}</span>
          <h2 className="book-title">『{book.title}』</h2>
          <p className="book-author">
            著者：{book.author}
            {book.publisher ? ` ／ 出版社：${book.publisher}` : ''}
          </p>
          {/* おすすめコメントが登録されている場合のみ表示 */}
          {book.comment && (
            <div className="book-section">
              <span className="book-section-label">💬 おすすめコメント</span>
              <p className="book-desc">{book.comment}</p>
            </div>
          )}
          {/* あらすじが登録されている場合のみ表示 */}
          {book.synopsis && (
            <div className="book-section synopsis-box">
              <span className="book-section-label">📖 あらすじ</span>
              <p className="book-desc">{book.synopsis}</p>
            </div>
          )}
        </section>
      )}

      {/* 再検索・トップページへの戻りリンク */}
      <div className="result-actions">
        <Link to="/select" className="submit-btn link-btn">
          🔄 条件を変えてもう一度探す
        </Link>
        <Link to="/" className="back-link">← トップページへ戻る</Link>
      </div>
    </main>
  );
}

// =============================================================================
// 4. 管理者ログイン画面（URL: /login）
// 管理画面へ入るための簡易認証画面
// =============================================================================
function LoginPage({ onLoginSuccess }) {
  const navigate = useNavigate();

  // 入力フォームのログインID・パスワード・エラー文言を管理する state
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // ログインボタン押下時の照合処理
  const handleLogin = (e) => {
    // フォーム送信によるブラウザのページ再読み込みを防ぐ
    e.preventDefault();
    if (loginId === 'admin' && password === 'sheep1234') {
      setErrorMsg('');
      // 親コンポーネント（App）へログイン成功を通知し、管理者メニューへ移動
      onLoginSuccess();
      navigate('/admin');
    } else {
      setErrorMsg('ログインIDまたはパスワードが正しくありません。');
    }
  };

  return (
    <main className="card">
      <h2 className="section-title">🔑 管理者ログイン</h2>
      <p className="login-hint">※仮アカウント：ID「admin」 / パスワード「sheep1234」</p>
      <form onSubmit={handleLogin} className="book-form">
        <div className="form-row">
          <label>ログインID</label>
          <input type="text" value={loginId} onChange={(e) => setLoginId(e.target.value)} />
        </div>
        <div className="form-row">
          <label>パスワード</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {errorMsg && <p className="error-msg">{errorMsg}</p>}
        <button type="submit" className="submit-btn">ログインする</button>
      </form>
      <div className="nav-footer">
        <Link to="/" className="back-link">← トップページへ戻る</Link>
      </div>
    </main>
  );
}

// =============================================================================
// 5. 管理者メニュー画面（URL: /admin）
// ログイン後に表示される管理機能へのハブ画面
// =============================================================================
function AdminMenuPage({ onLogout }) {
  const navigate = useNavigate();
  return (
    <main className="card">
      <h2 className="section-title">🛠️ 管理者メニュー</h2>
      <p className="admin-lead">Book Sheep の書誌データや設定を管理します。</p>
      <div className="top-actions">
        <Link to="/admin/books" className="submit-btn link-btn">
          📚 書誌情報管理画面へ（登録・一覧・削除）
        </Link>
        <button
          type="button"
          className="secondary-btn"
          onClick={() => {
            // ログイン状態を解除してトップページへ戻る
            onLogout();
            navigate('/');
          }}
        >
          🚪 ログアウトしてトップページへ
        </button>
      </div>
    </main>
  );
}

// =============================================================================
// 6. 書誌情報管理画面（URL: /admin/books）
// 書籍の新規登録・一覧表示・キーワード検索・並び替え・削除を行う管理画面
// =============================================================================
function BookManagePage() {
  // 蔵書一覧・検索キーワード・並び替え条件を管理する state
  const [books, setBooks] = useState([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [sortBy, setSortBy] = useState('id-asc');

  // 新規登録フォームの各入力欄を管理する state
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [publisher, setPublisher] = useState('');
  const [formWeather, setFormWeather] = useState('晴れ');
  const [formMood, setFormMood] = useState('嬉しい・ありがとう');
  const [comment, setComment] = useState('');
  const [synopsis, setSynopsis] = useState('');
  // 登録成功・失敗などの通知メッセージ
  const [message, setMessage] = useState('');

  // フォームのプルダウンおよび並び替えの基準順に使う選択肢一覧
  const weathers = ['晴れ', '曇り', '雨'];
  const moods = ['嬉しい・ありがとう', 'むかつく・イライラ', '悲しい・つらい', '楽しい・ハッピー'];

  // バックエンドから登録済みの全書籍データを取得して一覧を更新する関数
  const fetchAllBooks = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/books');
      setBooks(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // この画面が開かれた最初の1回だけ、自動で蔵書一覧を取得する
  useEffect(() => {
    fetchAllBooks();
  }, []);

  // 新しい本をデータベースへ登録する処理（POST /api/books）
  const handleAddBook = async (e) => {
    e.preventDefault();
    // タイトルと著者名が空（またはスペースだけ）の場合は登録させない
    if (!title.trim() || !author.trim()) {
      setMessage('タイトルと著者名は必須です。');
      return;
    }
    try {
      await axios.post('http://localhost:8080/api/books', {
        title,
        author,
        publisher,
        weather: formWeather,
        mood: formMood,
        comment,
        synopsis,
        imageFileName: ''
      });
      // 登録完了後に入力欄をリセットする
      setTitle('');
      setAuthor('');
      setPublisher('');
      setComment('');
      setSynopsis('');
      setMessage('新しい本を本棚に登録しました！');
      // 最新の一覧を取り直して画面へ反映
      fetchAllBooks();
      // 3秒後に完了メッセージを自動で消す
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error(err);
      setMessage('登録に失敗しました。');
    }
  };

  // 指定されたIDの本をデータベースから削除する処理（DELETE /api/books/{id}）
  const handleDeleteBook = async (id, bookTitle) => {
    // 誤操作防止のため確認ダイアログを表示し、キャンセル時は何もしない
    if (!window.confirm(`『${bookTitle}』を本棚から削除しますか？`)) return;
    try {
      await axios.delete(`http://localhost:8080/api/books/${id}`);
      // 削除後の一覧を取り直して画面へ反映
      fetchAllBooks();
    } catch (err) {
      console.error(err);
    }
  };

  // 検索キーワードに一致する本だけを抽出（タイトル・著者名・出版社を大文字小文字区別せず検索）
  const filteredBooks = books.filter((b) => {
    const kw = searchKeyword.trim().toLowerCase();
    if (!kw) return true;
    return (
      b.title?.toLowerCase().includes(kw) ||
      b.author?.toLowerCase().includes(kw) ||
      b.publisher?.toLowerCase().includes(kw)
    );
  });

  // 天気や気分を配列の定義順（晴れ→曇り→雨など）で並べるための順番取得ヘルパー
  const getOrderIndex = (list, value) => {
    const idx = list.indexOf(value);
    // 想定外の値だった場合は末尾（999番目）に回す
    return idx === -1 ? 999 : idx;
  };

  // 元の配列を壊さないようコピー（[...filteredBooks]）した上で、選択中の条件で並び替える
  const sortedBooks = [...filteredBooks].sort((a, b) => {
    switch (sortBy) {
      case 'id-desc':
        // 新着順（IDが大きい順）
        return (b.id || 0) - (a.id || 0);
      case 'weather': {
        // 天気順（同じ天気の中では気分順に並べる）
        const diff = getOrderIndex(weathers, a.weather) - getOrderIndex(weathers, b.weather);
        if (diff !== 0) return diff;
        return getOrderIndex(moods, a.mood) - getOrderIndex(moods, b.mood);
      }
      case 'mood': {
        // 気分順（同じ気分の中では天気順に並べる）
        const diff = getOrderIndex(moods, a.mood) - getOrderIndex(moods, b.mood);
        if (diff !== 0) return diff;
        return getOrderIndex(weathers, a.weather) - getOrderIndex(weathers, b.weather);
      }
      case 'title':
        // タイトル順（日本語の辞書順で比較）
        return (a.title || '').localeCompare(b.title || '', 'ja');
      case 'author':
        // 著者名順（日本語の辞書順で比較）
        return (a.author || '').localeCompare(b.author || '', 'ja');
      case 'id-asc':
      default:
        // 登録順（IDが小さい順）
        return (a.id || 0) - (b.id || 0);
    }
  });

  return (
    <main className="card">
      <div className="manage-header">
        <h2 className="section-title">📚 書誌情報管理</h2>
        <Link to="/admin" className="back-link">← 管理者画面へ戻る</Link>
      </div>

      {/* 新規書籍の登録フォーム */}
      <form onSubmit={handleAddBook} className="book-form">
        <div className="form-row">
          <label>タイトル *</label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="form-grid">
          <div className="form-row">
            <label>著者名 *</label>
            <input type="text" value={author} onChange={(e) => setAuthor(e.target.value)} />
          </div>
          <div className="form-row">
            <label>出版社</label>
            <input type="text" value={publisher} onChange={(e) => setPublisher(e.target.value)} />
          </div>
        </div>
        <div className="form-grid">
          <div className="form-row">
            <label>合う天気</label>
            <select value={formWeather} onChange={(e) => setFormWeather(e.target.value)}>
              {weathers.map((w) => <option key={w} value={w}>{w}</option>)}
            </select>
          </div>
          <div className="form-row">
            <label>合う気分</label>
            <select value={formMood} onChange={(e) => setFormMood(e.target.value)}>
              {moods.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
        </div>
        <div className="form-row">
          <label>おすすめコメント</label>
          <textarea rows="2" value={comment} onChange={(e) => setComment(e.target.value)} />
        </div>
        <div className="form-row">
          <label>あらすじ</label>
          <textarea rows="3" value={synopsis} onChange={(e) => setSynopsis(e.target.value)} />
        </div>
        <button type="submit" className="submit-btn">本棚に追加する</button>
        {message && <p className="success-msg">{message}</p>}
      </form>

      <hr className="divider" />

      {/* 蔵書一覧の件数表示・キーワード検索・並び替えエリア */}
      <h2 className="section-title">現在の蔵書一覧（{sortedBooks.length} / {books.length} 冊）</h2>
      <div className="form-grid">
        <div className="form-row">
          <label>キーワード検索</label>
          <input
            type="text"
            placeholder="🔍 タイトル・著者名・出版社で検索..."
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
          />
        </div>
        <div className="form-row">
          <label>並び替え</label>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="id-asc">登録順（古い順）</option>
            <option value="id-desc">新着順（新しい順）</option>
            <option value="weather">天気順（晴れ → 曇り → 雨）</option>
            <option value="mood">気分順</option>
            <option value="title">タイトル順（あいうえお順）</option>
            <option value="author">著者名順（あいうえお順）</option>
          </select>
        </div>
      </div>

      {/* 絞り込み・並び替え済みの書籍リストを描画 */}
      <div className="book-list">
        {sortedBooks.map((b) => (
          <div key={b.id} className="book-item">
            <div className="book-item-info">
              <span className="badge small">{b.weather} × {b.mood}</span>
              <h3>
                『{b.title}』{' '}
                <small>/ {b.author}{b.publisher ? `（${b.publisher}）` : ''}</small>
              </h3>
              {b.comment && <p className="item-comment">💬 {b.comment}</p>}
              {b.synopsis && <p className="item-synopsis">📖 {b.synopsis}</p>}
            </div>
            <button
              type="button"
              className="delete-btn"
              onClick={() => handleDeleteBook(b.id, b.title)}
            >
              削除
            </button>
          </div>
        ))}
      </div>

      <div className="nav-footer">
        <Link to="/admin" className="back-link">← 管理者画面へ戻る</Link>
        {' ｜ '}
        <Link to="/" className="back-link">トップページへ</Link>
      </div>
    </main>
  );
}

// =============================================================================
// アプリ全体の大枠コンポーネント（App）
// 全画面共通のヘッダー、管理者のログイン状態管理、URLルーティングを担当する
// =============================================================================
function App() {
  // ブラウザの sessionStorage を参照し、タブを閉じるまでログイン状態を維持する
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => sessionStorage.getItem('bookSheepAdmin') === 'true'
  );

  return (
    <BrowserRouter>
      <div className="container">
        {/* 全ページ共通のヘッダー（ロゴクリックでトップページへ戻る） */}
        <header className="header">
          <h1>
            <Link to="/" className="header-link">🐑 Book Sheep</Link>
          </h1>
          <p>天気や気分などからあなたにピッタリの本をおすすめぇ～するWebアプリ</p>
        </header>

        {/* URLパスに応じて表示する画面コンポーネントを切り替える設定 */}
        <Routes>
          {/* 一般ユーザー向け画面 */}
          <Route path="/" element={<TopPage />} />
          <Route path="/select" element={<SelectPage />} />
          <Route path="/result" element={<ResultPage />} />

          {/* 管理者ログイン画面 */}
          <Route
            path="/login"
            element={
              <LoginPage
                onLoginSuccess={() => {
                  // ログイン成功時に認証フラグを保存する
                  sessionStorage.setItem('bookSheepAdmin', 'true');
                  setIsAuthenticated(true);
                }}
              />
            }
          />

          {/* 管理者メニュー画面（未ログインで直接アクセスされたら /login へ転送） */}
          <Route
            path="/admin"
            element={
              isAuthenticated ? (
                <AdminMenuPage
                  onLogout={() => {
                    // ログアウト時に認証フラグを削除する
                    sessionStorage.removeItem('bookSheepAdmin');
                    setIsAuthenticated(false);
                  }}
                />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          {/* 書誌情報管理画面（未ログインなら /login へ転送） */}
          <Route
            path="/admin/books"
            element={isAuthenticated ? <BookManagePage /> : <Navigate to="/login" replace />}
          />

          {/* 存在しないURLにアクセスされた場合はトップページへ自動転送 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

// 他のファイル（main.jsx）からこの App コンポーネントを読み込めるように公開する
export default App;