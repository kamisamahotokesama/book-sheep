/**
 * =============================================================================
 * React アプリの起動用エントリーポイント（main.jsx）
 * -----------------------------------------------------------------------------
 * index.html にある <div id="root"></div> を探し出し、
 * そこにアプリ本体（App.jsx）を流し込んで画面に表示する「入り口」の役割を持つ。
 * （バックエンドでいう BackendApplication.java に相当するファイル）
 * =============================================================================
 */

// 開発中に潜在的なバグや古い書き方を自動でチェック・警告してくれるモードを読み込む
import { StrictMode } from 'react'
// HTML要素を React の描画エリア（ルート）として初期化するための関数を読み込む
import { createRoot } from 'react-dom/client'
// サイト全体のベーススタイル（index.css）を読み込む
import './index.css'
// アプリの全画面とルーティングがまとまった本体コンポーネント（App.jsx）を読み込む
import App from './App.jsx'

// index.html 内の id="root" の要素を取得し、その中に <App /> を描画（マウント）する
createRoot(document.getElementById('root')).render(
  // StrictMode で囲むことで、開発時のみコードの問題点を見つけやすくする（本番ビルドでは影響なし）
  <StrictMode>
    <App />
  </StrictMode>,
)